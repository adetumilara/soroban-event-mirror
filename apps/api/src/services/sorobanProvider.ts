import type { MirrorContract, ProviderEvent } from "../types.js";

export interface SorobanEventProvider {
  mode: "mock" | "rpc";
  getEvents(contract: MirrorContract, fromLedger: number): Promise<ProviderEvent[]>;
}

export function createSorobanProvider(): SorobanEventProvider {
  if (process.env.SOROBAN_PROVIDER === "rpc") {
    return new RpcSorobanProvider();
  }
  return new MockSorobanProvider();
}

export class MockSorobanProvider implements SorobanEventProvider {
  mode = "mock" as const;

  async getEvents(contract: MirrorContract, fromLedger: number): Promise<ProviderEvent[]> {
    const nextLedger = Math.max(fromLedger + 1, 921453);
    const now = new Date().toISOString();
    const scenarios = [
      {
        topic: "deposit",
        payload: { from: "GB7A...DEMO", amount: String(100000000 + nextLedger), asset: "XLM" }
      },
      {
        topic: "stream_started",
        payload: { streamId: `stream_${nextLedger}`, recipient: "GC4D...WAVE", ratePerSecond: "125000" }
      },
      {
        topic: "release",
        payload: { streamId: `stream_${nextLedger - 1}`, amount: "5000000", recipient: "GC4D...WAVE" }
      },
      {
        topic: "stream_cancelled",
        payload: { streamId: `stream_${nextLedger - 2}`, refunded: "2500000", by: "GB7A...DEMO" }
      }
    ];
    const selected = scenarios[nextLedger % scenarios.length];

    return [
      {
        network: contract.network,
        contractId: contract.contractId,
        ledger: nextLedger,
        ledgerClosedAt: now,
        topic: selected.topic,
        payload: { ...selected.payload, source: "mock-provider" },
        txHash: `mock-${contract.network}-${contract.contractId.slice(0, 8)}-${nextLedger}`,
        eventIndex: 0,
        source: "mock"
      }
    ];
  }
}

export class RpcSorobanProvider implements SorobanEventProvider {
  mode = "rpc" as const;

  async getEvents(contract: MirrorContract, fromLedger: number): Promise<ProviderEvent[]> {
    void contract;
    void fromLedger;
    // TODO: Implement real Soroban RPC pagination with @stellar/stellar-sdk Server.getEvents.
    // Keep this separate from the sync service so tests and local demos can use MockSorobanProvider.
    throw new Error("SOROBAN_PROVIDER=rpc is not implemented yet. Use SOROBAN_PROVIDER=mock for local development.");
  }
}
