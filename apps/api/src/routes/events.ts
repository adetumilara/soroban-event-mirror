import { Router } from "express";
import { z } from "zod";
import type { createRepositories } from "../db/repositories.js";

const querySchema = z.object({
  network: z.enum(["testnet", "mainnet"]).optional(),
  contractId: z.string().optional(),
  topic: z.string().optional(),
  txHash: z.string().optional(),
  source: z.enum(["mock", "rpc"]).optional(),
  fromLedger: z.coerce.number().int().nonnegative().optional(),
  toLedger: z.coerce.number().int().nonnegative().optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50)
});

export function eventsRouter(repos: ReturnType<typeof createRepositories>) {
  const router = Router();

  router.get("/", (req, res) => {
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid event query", details: parsed.error.flatten() });
    }
    res.json({ events: repos.listEvents(parsed.data) });
  });

  router.get("/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Event id must be an integer" });
    }

    const event = repos.getEvent(id);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    return res.json({ event });
  });

  return router;
}
