import type { AppDatabase } from "./database.js";
import type { EventQuery, MirrorContract, MirrorEvent, Network, ProviderEvent, SyncCheckpoint } from "../types.js";

type DbParam = string | number | null;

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
      db.db.run(`
        INSERT INTO contracts (network, contract_id, label)
        VALUES (?, ?, ?)
        ON CONFLICT(network, contract_id) DO UPDATE SET label = excluded.label
      `, [input.network, input.contractId, input.label ?? null]);

      db.db.run(`
        INSERT OR IGNORE INTO sync_checkpoints (network, contract_id, latest_ledger)
        VALUES (?, ?, 0)
      `, [input.network, input.contractId]);
      db.persist();

      return first<MirrorContract>(db, `SELECT ${contractSelect} FROM contracts WHERE network = ? AND contract_id = ?`, [
        input.network,
        input.contractId
      ])!;
    },

    listContracts() {
      return all<MirrorContract>(db, `SELECT ${contractSelect} FROM contracts ORDER BY created_at DESC`);
    },

    listEvents(query: EventQuery) {
      const clauses: string[] = [];
      const params: DbParam[] = [];

      if (query.network) {
        clauses.push("network = ?");
        params.push(query.network);
      }
      if (query.contractId) {
        clauses.push("contract_id = ?");
        params.push(query.contractId);
      }
      if (query.topic) {
        clauses.push("topic LIKE ?");
        params.push(`%${query.topic}%`);
      }
      if (query.fromLedger !== undefined) {
        clauses.push("ledger >= ?");
        params.push(query.fromLedger);
      }
      if (query.toLedger !== undefined) {
        clauses.push("ledger <= ?");
        params.push(query.toLedger);
      }
      params.push(query.limit ?? 50);

      const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
      const rows = all<Omit<MirrorEvent, "payload"> & { payloadJson: string }>(db, `
        SELECT ${eventSelect}
        FROM events
        ${where}
        ORDER BY ledger DESC, event_index DESC
        LIMIT ?
      `, params);

      return rows.map(parseEvent);
    },

    getEvent(id: number) {
      const row = first<Omit<MirrorEvent, "payload"> & { payloadJson: string }>(
        db,
        `SELECT ${eventSelect} FROM events WHERE id = ?`,
        [id]
      );
      return row ? parseEvent(row) : null;
    },

    insertEvents(events: ProviderEvent[]) {
      let inserted = 0;
      db.db.run("BEGIN");
      try {
        for (const event of events) {
          db.db.run(`
            INSERT OR IGNORE INTO events (
              network, contract_id, ledger, ledger_closed_at, topic, payload_json, tx_hash, event_index
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            event.network,
            event.contractId,
            event.ledger,
            event.ledgerClosedAt,
            event.topic,
            JSON.stringify(event.payload),
            event.txHash,
            event.eventIndex
          ]);
          inserted += db.db.getRowsModified();
        }
        db.db.run("COMMIT");
        db.persist();
        return inserted;
      } catch (error) {
        db.db.run("ROLLBACK");
        throw error;
      }
    },

    getCheckpoint(network: Network, contractId: string) {
      return first<SyncCheckpoint>(db, `
        SELECT id, network, contract_id as contractId, latest_ledger as latestLedger, last_synced_at as lastSyncedAt
        FROM sync_checkpoints
        WHERE network = ? AND contract_id = ?
      `, [network, contractId]);
    },

    upsertCheckpoint(input: { network: Network; contractId: string; latestLedger: number }) {
      db.db.run(`
        INSERT INTO sync_checkpoints (network, contract_id, latest_ledger, last_synced_at)
        VALUES (?, ?, ?, datetime('now'))
        ON CONFLICT(network, contract_id)
        DO UPDATE SET latest_ledger = excluded.latest_ledger, last_synced_at = datetime('now')
      `, [input.network, input.contractId, input.latestLedger]);
      db.persist();
    },

    stats() {
      const contracts = first<{ count: number }>(db, "SELECT COUNT(*) as count FROM contracts")!;
      const events = first<{ count: number }>(db, "SELECT COUNT(*) as count FROM events")!;
      const checkpoint = first<{ latestLedger: number | null; lastSyncTime: string | null }>(db, `
        SELECT MAX(latest_ledger) as latestLedger, MAX(last_synced_at) as lastSyncTime
        FROM sync_checkpoints
      `)!;

      return {
        mirroredContracts: contracts.count,
        storedEvents: events.count,
        latestLedger: checkpoint.latestLedger ?? 0,
        lastSyncTime: checkpoint.lastSyncTime
      };
    }
  };
}

function all<T>(database: AppDatabase, sql: string, params: DbParam[] = []): T[] {
  const statement = database.db.prepare(sql);
  statement.bind(params);
  const rows: T[] = [];
  while (statement.step()) {
    rows.push(statement.getAsObject() as T);
  }
  statement.free();
  return rows;
}

function first<T>(database: AppDatabase, sql: string, params: DbParam[] = []): T | undefined {
  return all<T>(database, sql, params)[0];
}

function parseEvent(row: Omit<MirrorEvent, "payload"> & { payloadJson: string }): MirrorEvent {
  const { payloadJson, ...event } = row;
  return { ...event, payload: JSON.parse(payloadJson) };
}
