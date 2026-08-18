export type Network = "testnet" | "mainnet";

export interface MirrorContract {
  id: number;
  network: Network;
  contractId: string;
  label: string | null;
  createdAt: string;
}

export interface ContractDetail extends MirrorContract {
  eventCount: number;
  latestEventLedger: number | null;
  latestEventAt: string | null;
  checkpoint: SyncCheckpoint | null;
  recentTopics: Array<{ topic: string; count: number }>;
}

export interface MirrorEvent {
  id: number;
  network: Network;
  contractId: string;
  ledger: number;
  ledgerClosedAt: string;
  topic: string;
  payload: unknown;
  txHash: string;
  eventIndex: number;
  source: "mock" | "rpc";
  createdAt: string;
}

export interface SyncCheckpoint {
  id: number;
  network: Network;
  contractId: string;
  latestLedger: number;
  lastSyncedAt: string;
}

export interface EventQuery {
  network?: Network;
  contractId?: string;
  topic?: string;
  txHash?: string;
  source?: "mock" | "rpc";
  fromLedger?: number;
  toLedger?: number;
  fromDate?: string;
  toDate?: string;
  limit?: number;
}

export interface SyncRun {
  id: number;
  provider: "mock" | "rpc";
  status: "running" | "success" | "failed";
  contractsScanned: number;
  fetchedEvents: number;
  insertedEvents: number;
  error: string | null;
  startedAt: string;
  finishedAt: string | null;
}

export interface ProviderEvent {
  network: Network;
  contractId: string;
  ledger: number;
  ledgerClosedAt: string;
  topic: string;
  payload: unknown;
  txHash: string;
  eventIndex: number;
  source: "mock" | "rpc";
}
