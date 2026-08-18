import type { createRepositories } from "../db/repositories.js";
import type { SorobanEventProvider } from "./sorobanProvider.js";

type Repositories = ReturnType<typeof createRepositories>;

export function createSyncService(repos: Repositories, provider: SorobanEventProvider) {
  return {
    async runOnce() {
      const syncRunId = repos.createSyncRun(provider.mode);
      const contracts = repos.listContracts();
      let fetchedEvents = 0;
      let insertedEvents = 0;
      const results = [];

      try {
        for (const contract of contracts) {
          const checkpoint = repos.getCheckpoint(contract.network, contract.contractId);
          const fromLedger = checkpoint?.latestLedger ?? 0;
          const events = await provider.getEvents(contract, fromLedger);
          const inserted = repos.insertEvents(events);

          if (events.length > 0) {
            const latestLedger = Math.max(...events.map((event) => event.ledger), fromLedger);
            repos.upsertCheckpoint({ network: contract.network, contractId: contract.contractId, latestLedger });
          }

          fetchedEvents += events.length;
          insertedEvents += inserted;
          results.push({
            contractId: contract.contractId,
            network: contract.network,
            fromLedger,
            fetchedEvents: events.length,
            insertedEvents: inserted
          });
        }

        const run = repos.finishSyncRun({
          id: syncRunId,
          status: "success",
          contractsScanned: contracts.length,
          fetchedEvents,
          insertedEvents
        });

        return {
          run,
          contractsScanned: contracts.length,
          fetchedEvents,
          insertedEvents,
          results
        };
      } catch (error) {
        repos.finishSyncRun({
          id: syncRunId,
          status: "failed",
          contractsScanned: contracts.length,
          fetchedEvents,
          insertedEvents,
          error: error instanceof Error ? error.message : "Unknown sync failure"
        });
        throw error;
      }
    }
  };
}
