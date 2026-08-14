import type { MirrorContract, ProviderEvent } from "../types.js";

export interface SorobanEventProvider {
  getEvents(contract: MirrorContract, fromLedger: number): Promise<ProviderEvent[]>;
}

export function createSorobanProvider(): SorobanEventProvider {
  if (process.env.SOROBAN_PROVIDER === "rpc") {
    return new RpcSorobanProvider();
  }
  return new MockSorobanProvider();
}

export class MockSorobanProvider implements SorobanEventProvider {
  async getEvents(contract: MirrorContract, fromLedger: number): Promise<ProviderEvent[]> {
    const nextLedger = Math.max(fromLedger + 1, 921453);
    const now = new Date().toISOString();

    return [
      {
        network: contract.network,
        contractId: contract.contractId,
        ledger: nextLedger,
        ledgerClosedAt: now,
        topic: "mock.sync_heartbeat",
        payload: {
          source: "mock-provider",
          note: "Replace SOROBAN_PROVIDER=mock with rpc after implementing real RPC pagination."
        },
        txHash: `mock-${contract.network}-${contract.contractId.slice(0, 8)}-${nextLedger}`,
        eventIndex: 0
      }
    ];
  }
}

export class RpcSorobanProvider implements SorobanEventProvider {
  async getEvents(contract: MirrorContract, fromLedger: number): Promise<ProviderEvent[]> {
    void contract;
    void fromLedger;
    // TODO: Implement real Soroban RPC pagination with @stellar/stellar-sdk Server.getEvents.
    // Keep this separate from the sync service so tests and local demos can use MockSorobanProvider.
    throw new Error("SOROBAN_PROVIDER=rpc is not implemented yet. Use SOROBAN_PROVIDER=mock for local development.");
  }
}
