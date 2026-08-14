# MVP Spec

## Problem

Soroban RPC does not provide permanent event history. Dapps that need long-lived audit trails, timeline replay, webhook delivery, or analytics need their own event mirror.

## MVP Goals

- Register contracts by network and contract ID.
- Mirror events into SQLite.
- Search events by network, contract, topic, and ledger range.
- Show a useful event timeline in a web UI.
- Keep mock ingestion available for local demos.

## Non-Goals

- Full production indexer reliability
- Hosted multi-tenant auth
- Guaranteed finality semantics
- Webhook delivery
- Managed deployments

## Success Criteria

- A contributor can run the API and web app locally.
- A reviewer can register a contract, run sync, and inspect events.
- The code clearly shows where real Soroban RPC integration belongs.
- Docs explain what is real today and what remains planned.
