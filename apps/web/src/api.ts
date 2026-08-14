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

export interface Stats {
  mirroredContracts: number;
  storedEvents: number;
  latestLedger: number;
  lastSyncTime: string | null;
}

const apiBaseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:8787";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export const api = {
  stats: () => request<{ stats: Stats }>("/stats"),
  contracts: () => request<{ contracts: MirrorContract[] }>("/contracts"),
  events: (query: Record<string, string>) => {
    const params = new URLSearchParams(query);
    return request<{ events: MirrorEvent[] }>(`/events?${params.toString()}`);
  },
  registerContract: (input: { network: Network; contractId: string; label?: string }) =>
    request<{ contract: MirrorContract }>("/contracts", {
      method: "POST",
      body: JSON.stringify(input)
    }),
  runSync: () => request<{ sync: { contractsScanned: number; insertedEvents: number } }>("/sync/run", { method: "POST" })
};
