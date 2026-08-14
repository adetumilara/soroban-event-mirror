# Contributing

Thanks for helping build Soroban Event Mirror.

## Development Setup

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Start the API with `npm run dev:api`.
4. Start the web app with `npm run dev:web`.

## Contribution Guidelines

- Keep changes small and reviewable.
- Be clear when code is mock-only or experimental.
- Add tests for behavior that can regress easily.
- Update docs when public APIs, storage shape, or setup steps change.
- Do not commit secrets, RPC credentials, private keys, or generated database files.

## Good First Areas

- Improve event filtering in the UI.
- Add API tests for edge cases.
- Expand the example Soroban contract.
- Document real Soroban RPC provider behavior.
- Improve SQLite migrations and operational notes.
