import type { AppDatabase } from "./database.js";
import { createRepositories } from "./repositories.js";

const demoContractId = "CDRIPSWAVEDEMO000000000000000000000000000000000000000000000000";

export function seedDemoData(db: AppDatabase) {
  const result = db.db.exec("SELECT COUNT(*) as count FROM contracts");
  const existing = Number(result[0]?.values[0]?.[0] ?? 0);
  if (existing > 0) return;

  const repos = createRepositories(db);
  repos.createContract({
    network: "testnet",
    contractId: demoContractId,
    label: "Drips Wave demo contract"
  });

  repos.insertEvents([
    {
      network: "testnet",
      contractId: demoContractId,
      ledger: 921440,
      ledgerClosedAt: "2026-08-14T09:20:00.000Z",
      topic: "deposit",
      payload: { from: "GB7A...DEMO", amount: "250000000", asset: "XLM" },
      txHash: "a1f3f6f5c70d4f99925280d680000000000000000000000000000000000000001",
      eventIndex: 0,
      source: "mock"
    },
    {
      network: "testnet",
      contractId: demoContractId,
      ledger: 921445,
      ledgerClosedAt: "2026-08-14T09:21:10.000Z",
      topic: "stream_started",
      payload: { streamId: "stream_001", recipient: "GC4D...WAVE", ratePerSecond: "125000" },
      txHash: "b2f3f6f5c70d4f99925280d680000000000000000000000000000000000000002",
      eventIndex: 0,
      source: "mock"
    },
    {
      network: "testnet",
      contractId: demoContractId,
      ledger: 921452,
      ledgerClosedAt: "2026-08-14T09:22:35.000Z",
      topic: "release",
      payload: { streamId: "stream_001", amount: "5000000", recipient: "GC4D...WAVE" },
      txHash: "c3f3f6f5c70d4f99925280d680000000000000000000000000000000000000003",
      eventIndex: 1,
      source: "mock"
    }
  ]);
  repos.upsertCheckpoint({ network: "testnet", contractId: demoContractId, latestLedger: 921452 });
}
