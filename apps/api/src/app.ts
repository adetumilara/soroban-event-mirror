import cors from "cors";
import express from "express";
import type { createRepositories } from "./db/repositories.js";
import { contractsRouter } from "./routes/contracts.js";
import { eventsRouter } from "./routes/events.js";
import type { createSyncService } from "./services/syncService.js";

export function createApp(
  repos: ReturnType<typeof createRepositories>,
  syncService: ReturnType<typeof createSyncService>
) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({
      ok: true,
      service: "soroban-event-mirror-api",
      provider: process.env.SOROBAN_PROVIDER === "rpc" ? "rpc" : "mock"
    });
  });

  app.get("/stats", (_req, res) => {
    res.json({ stats: repos.stats() });
  });

  app.use("/contracts", contractsRouter(repos));
  app.use("/events", eventsRouter(repos));

  app.post("/sync/run", async (_req, res, next) => {
    try {
      const result = await syncService.runOnce();
      res.json({ sync: result });
    } catch (error) {
      next(error);
    }
  });

  app.get("/sync/runs", (req, res) => {
    const limit = Number(req.query.limit ?? 10);
    res.json({ runs: repos.listSyncRuns(Number.isInteger(limit) ? limit : 10) });
  });

  app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    res.status(500).json({ error: error.message });
  });

  return app;
}
