# API Design

Base URL for local development: `http://localhost:8787`

## `GET /health`

Returns service health.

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

## `GET /events`

Query parameters:

- `network`: `testnet` or `mainnet`
- `contractId`: exact contract ID
- `topic`: partial topic match
- `fromLedger`: inclusive lower ledger
- `toLedger`: inclusive upper ledger
- `limit`: 1 to 200

## `GET /events/:id`

Returns one normalized event.

## `POST /sync/run`

Runs a single sync pass over registered contracts. In the current MVP this uses the configured provider. The default provider is mock-only.
