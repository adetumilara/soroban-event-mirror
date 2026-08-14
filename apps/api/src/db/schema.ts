import type { AppDatabase } from "./database.js";

export function migrate(db: AppDatabase) {
  db.db.exec(`
    CREATE TABLE IF NOT EXISTS contracts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      network TEXT NOT NULL CHECK (network IN ('testnet', 'mainnet')),
      contract_id TEXT NOT NULL,
      label TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(network, contract_id)
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      network TEXT NOT NULL CHECK (network IN ('testnet', 'mainnet')),
      contract_id TEXT NOT NULL,
      ledger INTEGER NOT NULL,
      ledger_closed_at TEXT NOT NULL,
      topic TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      tx_hash TEXT NOT NULL,
      event_index INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(network, tx_hash, event_index)
    );

    CREATE INDEX IF NOT EXISTS idx_events_contract_ledger
      ON events(network, contract_id, ledger DESC);

    CREATE INDEX IF NOT EXISTS idx_events_topic
      ON events(topic);

    CREATE TABLE IF NOT EXISTS sync_checkpoints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      network TEXT NOT NULL CHECK (network IN ('testnet', 'mainnet')),
      contract_id TEXT NOT NULL,
      latest_ledger INTEGER NOT NULL DEFAULT 0,
      last_synced_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(network, contract_id)
    );
  `);
  db.persist();
}
