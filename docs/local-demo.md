# Local Demo Walkthrough

This walkthrough is meant for reviewers and first-time contributors.

## Start Services

```bash
npm install
npm run dev:api
```

In another terminal:

```bash
npm run dev:web
```

Open `http://localhost:5173`.

## Try The API

```bash
curl http://localhost:8787/health
curl http://localhost:8787/stats
curl http://localhost:8787/contracts
curl "http://localhost:8787/events?network=testnet&source=mock"
curl http://localhost:8787/sync/runs
```

## Demo Flow

1. Confirm the provider banner says mock mode.
2. Select the seeded Drips Wave demo contract.
3. Inspect checkpoint, event count, and recent topics.
4. Click an event row to open the event detail drawer.
5. Run sync and watch a new sync history row appear.
6. Filter events by topic, transaction hash, ledger range, or source.

The mock provider is intentionally honest. It proves the app flow while keeping real Soroban RPC ingestion as a contained backend issue.
