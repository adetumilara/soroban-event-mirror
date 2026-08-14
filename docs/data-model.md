# Data Model

## `contracts`

| Column | Purpose |
| --- | --- |
| `id` | Local primary key |
| `network` | `testnet` or `mainnet` |
| `contract_id` | Soroban contract address |
| `label` | Optional human label |
| `created_at` | Registration timestamp |

Unique key: `(network, contract_id)`

## `events`

| Column | Purpose |
| --- | --- |
| `id` | Local primary key |
| `network` | Source network |
| `contract_id` | Source contract |
| `ledger` | Ledger sequence |
| `ledger_closed_at` | Ledger close timestamp |
| `topic` | Normalized topic string |
| `payload_json` | JSON payload |
| `tx_hash` | Source transaction hash |
| `event_index` | Event index within transaction |
| `created_at` | Mirror insertion timestamp |

Unique key: `(network, tx_hash, event_index)`

## `sync_checkpoints`

| Column | Purpose |
| --- | --- |
| `id` | Local primary key |
| `network` | Source network |
| `contract_id` | Source contract |
| `latest_ledger` | Latest mirrored ledger |
| `last_synced_at` | Last sync timestamp |

Checkpoints are per contract and network.
