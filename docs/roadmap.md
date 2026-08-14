# Roadmap And Contributor Backlog

## 100 Points

### Add Contract ID Copy Buttons

Context: The UI shows shortened contract IDs, but developers often need to copy the full value.

Requirements:

- Add copy buttons beside contract IDs and event rows.
- Use browser clipboard APIs.
- Show a short copied state.

Acceptance criteria:

- Full contract ID copies from registered contract rows.
- Full contract ID copies from event timeline rows.
- UI remains usable on mobile.

Suggested files/modules:

- `apps/web/src/main.tsx`
- `apps/web/src/styles.css`

Validation steps:

- Run `npm run dev:web`.
- Copy from both areas.
- Confirm pasted value is the full ID.

### Add More API Error Tests

Context: The API validates input with Zod, but tests only cover the happy path.

Requirements:

- Test invalid networks.
- Test missing contract IDs.
- Test invalid event IDs.

Acceptance criteria:

- Tests assert `400` responses and useful error bodies.

Suggested files/modules:

- `apps/api/src/app.test.ts`

Validation steps:

- Run `npm run test --workspace apps/api`.

## 150 Points

### Improve Event Filtering

Context: The API supports ledger filters, but the UI only exposes topic search.

Requirements:

- Add contract selector, from ledger, and to ledger controls.
- Preserve the selected network.
- Avoid sending empty query values.

Acceptance criteria:

- Users can filter by contract and ledger range.
- Empty states remain clear.

Suggested files/modules:

- `apps/web/src/main.tsx`
- `apps/web/src/api.ts`

Validation steps:

- Run the API and web app.
- Search by topic and ledger range against seed data.

### Add SQLite Migration Versioning

Context: The current schema setup is simple `CREATE TABLE IF NOT EXISTS`.

Requirements:

- Add a migrations table.
- Track applied migration names.
- Keep the existing schema as migration `001_initial`.

Acceptance criteria:

- Existing fresh DB setup still works.
- Re-running startup does not reapply migrations.

Suggested files/modules:

- `apps/api/src/db/schema.ts`
- `apps/api/src/db/database.ts`

Validation steps:

- Delete local DB.
- Start API twice.
- Confirm both starts succeed.

## 200 Points

### Implement Real Soroban RPC Event Provider

Context: Local development uses a mock provider. Production mirroring needs real Soroban RPC event ingestion.

Requirements:

- Implement `RpcSorobanProvider`.
- Support testnet and mainnet RPC URLs from environment variables.
- Page through events after the checkpoint ledger.
- Normalize topics, payloads, transaction hash, event index, and ledger timestamps.
- Return clear errors for unsupported RPC responses.

Acceptance criteria:

- `SOROBAN_PROVIDER=rpc` can mirror events from a real contract.
- Mock provider remains available for tests and local demos.
- API tests do not depend on external RPC.

Suggested files/modules:

- `apps/api/src/services/sorobanProvider.ts`
- `apps/api/src/services/syncService.ts`
- `docs/architecture.md`
- `docs/api-design.md`

Validation steps:

- Register a known testnet contract.
- Run `POST /sync/run`.
- Query events and compare with RPC output.

### Add Webhook Delivery MVP

Context: Dapps commonly need event notifications, not only polling APIs.

Requirements:

- Add webhook subscription storage.
- Deliver newly inserted events after sync.
- Include retry state and signed payloads.
- Document local testing with a webhook receiver.

Acceptance criteria:

- A registered webhook receives event payloads after sync.
- Failed deliveries are persisted for retry.
- Payload includes event ID, network, contract ID, topic, payload, and ledger.

Suggested files/modules:

- `apps/api/src/db/schema.ts`
- `apps/api/src/services/syncService.ts`
- `apps/api/src/routes`
- `docs/api-design.md`

Validation steps:

- Run a local receiver.
- Register webhook.
- Run sync.
- Confirm delivery and signature.
