# API Design

Base URL for local development: `http://localhost:8787`

## `GET /health`

Returns service health.

Includes the active provider mode, currently `mock` or `rpc`.

## `GET /stats`

Returns aggregate counts for the frontend.

## `POST /contracts`

Registers or updates a mirrored contract.

```json
{
  "network": "testnet",
  "contractId": "C...",
  "label": "Payments contract"
}
```

## `GET /contracts`

Lists registered contracts.

## `GET /contracts/:id`

Returns a contract detail object with event count, latest event ledger, checkpoint, and recent topic counts.

## `GET /events`

Query parameters:

- `network`: `testnet` or `mainnet`
- `contractId`: exact contract ID
- `topic`: partial topic match
- `txHash`: partial transaction hash match
- `source`: `mock` or `rpc`
- `fromLedger`: inclusive lower ledger
- `toLedger`: inclusive upper ledger
- `fromDate`: inclusive ISO ledger close timestamp
- `toDate`: inclusive ISO ledger close timestamp
- `limit`: 1 to 200

## `GET /events/:id`

Returns one normalized event.

## `POST /sync/run`

Runs a single sync pass over registered contracts. In the current MVP this uses the configured provider. The default provider is mock-only.

## `GET /sync/runs`

Returns recent persisted sync runs with status, provider, contracts scanned, fetched events, inserted events, and timing.
