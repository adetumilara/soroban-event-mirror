# Wave Application Notes

## Project Summary

Soroban Event Mirror is a practical open-source starter for preserving Soroban contract events beyond RPC retention windows. It gives developers a local mirror, searchable API, and UI they can extend into webhooks, replay, analytics, and production indexing.

## Why It Fits Drips Wave / Stellar Wave

- It solves a real developer infrastructure gap.
- It is scoped for meaningful incremental contributions.
- It touches Soroban contracts, RPC, data storage, APIs, frontend, docs, and operations.
- It can remain open-source infrastructure rather than a closed hosted product.

## Current State

This repository includes a working local demo with mock event ingestion. The mock provider is intentional: it makes the project runnable while contributors build the real RPC provider behind a clean abstraction.

## Contributor Surface

- 100 point tasks: docs, small UI states, API validation, examples
- 150 point tasks: event filters, checkpoint behavior, contract tests, migration improvements
- 200 point tasks: real RPC provider, webhook delivery, replay exports, deploy guides

## Impact

The project can reduce repeated effort for Soroban dapp teams that need durable event history and integration-friendly APIs.
