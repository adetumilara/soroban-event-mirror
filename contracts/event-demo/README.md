# Event Demo Contract

This contract is a small Soroban stream lifecycle example for testing Soroban Event Mirror.

## Methods

- `start_stream(stream_id, sender, recipient, amount, rate_per_second)`
- `deposit(stream_id, from, amount)`
- `release(stream_id, recipient, amount)`
- `cancel_stream(stream_id, sender)`
- `get_stream(stream_id)`

## Events

`start_stream` emits:

- Topics: `("stream", "started", stream_id)`
- Payload: `(sender, recipient, amount, rate_per_second)`

`deposit` emits:

- Topics: `("deposit", stream_id)`
- Payload: `(from, amount, new_balance)`

`release` emits:

- Topics: `("release", stream_id)`
- Payload: `(recipient, amount, remaining_balance)`

`cancel_stream` emits:

- Topics: `("stream", "cancel", stream_id)`
- Payload: `(sender, refunded)`

The mirror currently uses mock events that match this lifecycle at a normalized topic level. Real RPC ingestion should map Soroban topic arrays into stable searchable topic strings.

## Build Check

```bash
cargo check --lib
```
