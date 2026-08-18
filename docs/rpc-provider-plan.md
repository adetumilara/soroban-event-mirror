# Soroban RPC Provider Plan

The current provider abstraction is in `apps/api/src/services/sorobanProvider.ts`.

## Goals

- Keep tests and local demos on the mock provider.
- Add production ingestion behind `SOROBAN_PROVIDER=rpc`.
- Normalize all RPC events before storage.
- Preserve checkpoints per contract and network.

## Implementation Steps

1. Create network-specific RPC clients from `SOROBAN_TESTNET_RPC_URL` and `SOROBAN_MAINNET_RPC_URL`.
2. Request contract events starting after the stored checkpoint ledger.
3. Page until the provider returns no cursor or the configured batch limit is reached.
4. Normalize contract ID, ledger, close time, topic, payload, transaction hash, event index, and source.
5. Return `ProviderEvent[]` to the sync service.
6. Keep duplicate protection in SQLite through `(network, tx_hash, event_index)`.

## Open Design Questions

- Whether checkpoints should advance only after finality confidence.
- Whether the mirror should support multiple RPC endpoints per network.
- How to represent complex Soroban values in JSON without losing type information.
- Whether replay APIs should use ledger cursors, event IDs, or both.
