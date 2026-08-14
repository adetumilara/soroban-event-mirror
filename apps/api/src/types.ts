export type Network = "testnet" | "mainnet";

export interface MirrorContract {
  id: number;
  network: Network;
  contractId: string;
  label: string | null;
  createdAt: string;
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
  fromLedger?: number;
  toLedger?: number;
  limit?: number;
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
}
