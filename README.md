# Soroban Event Mirror

Soroban Event Mirror is a lightweight open-source event mirror for Soroban contracts. It preserves contract events beyond RPC retention windows and gives dapp teams a small starting point for searchable APIs, webhooks, and replayable timelines.

## Why This Matters

Soroban RPC event history is intentionally bounded. That is fine for live applications, but production dapps often need durable event history for analytics, audits, customer support, integrations, and replay after downtime. Without an ingestion layer, teams have to rebuild the same event storage pipeline over and over.

This project gives teams a lean reference implementation they can run locally, fork, and extend.

## What Works Today

- React + Vite developer console in `apps/web`
- Node.js + TypeScript API in `apps/api`
- SQLite-backed storage for contracts, normalized events, sync checkpoints, and sync run history
- REST endpoints for health checks, contract registration/detail, event search/detail, manual sync, and sync history
- Mock Soroban event provider with realistic stream lifecycle events so the project runs without network credentials
- React console with contract detail, event filters, event detail drawer, provider status, and sync activity
- Minimal Rust Soroban stream contract in `contracts/event-demo` that emits test events
- Architecture, API, data model, Wave application, and roadmap docs

The RPC integration is deliberately abstracted. The default provider is a mock; production Soroban RPC polling is listed in the roadmap and backlog.

## Local Development

Install dependencies:

```bash
npm install
```

Run the API:

```bash
npm run dev:api
```

Run the web app in another terminal:

```bash
npm run dev:web
```

Default URLs:

- API: `http://localhost:8787`
- Web: `http://localhost:5173`

The API creates `apps/api/data/soroban-event-mirror.db` automatically and seeds a demo contract with sample events.

## API Quick Start

```bash
curl http://localhost:8787/health
curl http://localhost:8787/contracts
curl "http://localhost:8787/events?network=testnet&source=mock"
curl http://localhost:8787/sync/runs
curl -X POST http://localhost:8787/contracts \
  -H "Content-Type: application/json" \
  -d "{\"network\":\"testnet\",\"contractId\":\"CDRIPSWAVEDEMO000000000000000000000000000000000000000000000000\",\"label\":\"Drips Wave Demo\"}"
curl -X POST http://localhost:8787/sync/run
```

## Example Contract

`contracts/event-demo` contains a small Soroban stream lifecycle contract with methods for starting, depositing into, releasing from, and cancelling streams. It is meant to help contributors test event topics, payload normalization, and replay behavior once real RPC ingestion is added.

See [contracts/event-demo/README.md](contracts/event-demo/README.md) for the emitted topics and payloads.

## Project Layout

```text
apps/web              React + Vite frontend
apps/api              Express + TypeScript API service
contracts/event-demo  Example Soroban contract
docs                  Architecture, API, data model, roadmap, Wave notes
.github              Issue and PR templates
```

## Fit For Drips Wave / Stellar Wave

Soroban Event Mirror is small enough for incremental open-source contributions and useful enough to become shared infrastructure. It has natural contributor work across docs, frontend, APIs, storage, Soroban RPC integration, indexing semantics, and deployment.

See [docs/wave-application.md](docs/wave-application.md), [docs/local-demo.md](docs/local-demo.md), [docs/rpc-provider-plan.md](docs/rpc-provider-plan.md), and [docs/roadmap.md](docs/roadmap.md) for the proposed Wave scope.

## Contributing

Contributions are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md), then pick a backlog item from [docs/roadmap.md](docs/roadmap.md).

## License

MIT
