import type { AppDatabase } from "./database.js";
import type { EventQuery, MirrorContract, MirrorEvent, Network, ProviderEvent, SyncCheckpoint } from "../types.js";

const contractSelect = `
  id,
  network,
  contract_id as contractId,
  label,
  created_at as createdAt
`;

const eventSelect = `
  id,
  network,
  contract_id as contractId,
  ledger,
  ledger_closed_at as ledgerClosedAt,
  topic,
  payload_json as payloadJson,
  tx_hash as txHash,
  event_index as eventIndex,
  created_at as createdAt
`;

export function createRepositories(db: AppDatabase) {
  return {
    createContract(input: { network: Network; contractId: string; label?: string | null }) {
      db.prepare(`
        INSERT INTO contracts (network, contract_id, label)
        VALUES (@network, @contractId, @label)
        ON CONFLICT(network, contract_id) DO UPDATE SET label = excluded.label
      `).run({ ...input, label: input.label ?? null });

      db.prepare(`
        INSERT OR IGNORE INTO sync_checkpoints (network, contract_id, latest_ledger)
        VALUES (@network, @contractId, 0)
      `).run(input);

      return db.prepare(`SELECT ${contractSelect} FROM contracts WHERE network = ? AND contract_id = ?`)
        .get(input.network, input.contractId) as MirrorContract;
    },

    listContracts() {
      return db.prepare(`SELECT ${contractSelect} FROM contracts ORDER BY created_at DESC`)
        .all() as MirrorContract[];
    },

    listEvents(query: EventQuery) {
      const clauses: string[] = [];
      const params: Record<string, unknown> = { limit: query.limit ?? 50 };

      if (query.network) {
        clauses.push("network = @network");
        params.network = query.network;
      }
      if (query.contractId) {
        clauses.push("contract_id = @contractId");
        params.contractId = query.contractId;
      }
      if (query.topic) {
        clauses.push("topic LIKE @topic");
        params.topic = `%${query.topic}%`;
      }
      if (query.fromLedger !== undefined) {
        clauses.push("ledger >= @fromLedger");
        params.fromLedger = query.fromLedger;
      }
      if (query.toLedger !== undefined) {
        clauses.push("ledger <= @toLedger");
        params.toLedger = query.toLedger;
      }

      const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
      const rows = db.prepare(`
        SELECT ${eventSelect}
        FROM events
        ${where}
        ORDER BY ledger DESC, event_index DESC
        LIMIT @limit
      `).all(params) as Array<Omit<MirrorEvent, "payload"> & { payloadJson: string }>;

      return rows.map(parseEvent);
    },

    getEvent(id: number) {
      const row = db.prepare(`SELECT ${eventSelect} FROM events WHERE id = ?`)
        .get(id) as (Omit<MirrorEvent, "payload"> & { payloadJson: string }) | undefined;
      return row ? parseEvent(row) : null;
    },

    insertEvents(events: ProviderEvent[]) {
      const insert = db.prepare(`
        INSERT OR IGNORE INTO events (
          network, contract_id, ledger, ledger_closed_at, topic, payload_json, tx_hash, event_index
        ) VALUES (
          @network, @contractId, @ledger, @ledgerClosedAt, @topic, @payloadJson, @txHash, @eventIndex
        )
      `);

      const run = db.transaction((items: ProviderEvent[]) => {
        let inserted = 0;
        for (const event of items) {
          const result = insert.run({ ...event, payloadJson: JSON.stringify(event.payload) });
          inserted += result.changes;
        }
        return inserted;
      });

      return run(events);
    },

    getCheckpoint(network: Network, contractId: string) {
      return db.prepare(`
        SELECT id, network, contract_id as contractId, latest_ledger as latestLedger, last_synced_at as lastSyncedAt
        FROM sync_checkpoints
        WHERE network = ? AND contract_id = ?
      `).get(network, contractId) as SyncCheckpoint | undefined;
    },

    upsertCheckpoint(input: { network: Network; contractId: string; latestLedger: number }) {
      db.prepare(`
        INSERT INTO sync_checkpoints (network, contract_id, latest_ledger, last_synced_at)
        VALUES (@network, @contractId, @latestLedger, datetime('now'))
        ON CONFLICT(network, contract_id)
        DO UPDATE SET latest_ledger = excluded.latest_ledger, last_synced_at = datetime('now')
      `).run(input);
    },

    stats() {
      const contracts = db.prepare("SELECT COUNT(*) as count FROM contracts").get() as { count: number };
      const events = db.prepare("SELECT COUNT(*) as count FROM events").get() as { count: number };
      const checkpoint = db.prepare(`
        SELECT MAX(latest_ledger) as latestLedger, MAX(last_synced_at) as lastSyncTime
        FROM sync_checkpoints
      `).get() as { latestLedger: number | null; lastSyncTime: string | null };

      return {
        mirroredContracts: contracts.count,
        storedEvents: events.count,
        latestLedger: checkpoint.latestLedger ?? 0,
        lastSyncTime: checkpoint.lastSyncTime
      };
    }
  };
}

function parseEvent(row: Omit<MirrorEvent, "payload"> & { payloadJson: string }): MirrorEvent {
  const { payloadJson, ...event } = row;
  return { ...event, payload: JSON.parse(payloadJson) };
}
