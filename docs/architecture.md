# Architecture

Soroban Event Mirror has four small parts:

1. Registered contracts
2. Event provider
3. Sync service
4. Query API and developer console

```mermaid
flowchart LR
  A["Soroban RPC or mock provider"] --> B["Sync service"]
  C["Registered contracts"] --> B
  B --> D["SQLite event store"]
  D --> E["REST API"]
  E --> F["React console"]
  E --> G["Future webhooks and replay clients"]
```

## Current Flow

The API stores contract registrations in SQLite. `POST /sync/run` creates a persisted sync run, asks the configured provider for events for each registered contract after its latest checkpoint, writes normalized events, and updates the run status. The mock provider emits realistic stream lifecycle events so local development works without RPC credentials.

## Provider Boundary

`apps/api/src/services/sorobanProvider.ts` defines the provider interface. The sync service only depends on `getEvents(contract, fromLedger)`, which keeps real RPC pagination separate from storage and API behavior.

## Near-Term Production Shape

- Replace the mock provider with Soroban RPC `getEvents` pagination.
- Add durable migrations.
- Run sync on an interval or queue worker.
- Add webhook subscriptions with retry and signing.
- Add export and replay endpoints.
