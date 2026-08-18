import { Router } from "express";
import { z } from "zod";
import type { createRepositories } from "../db/repositories.js";

const contractSchema = z.object({
  network: z.enum(["testnet", "mainnet"]),
  contractId: z.string().min(20).max(128),
  label: z.string().max(120).optional()
});

export function contractsRouter(repos: ReturnType<typeof createRepositories>) {
  const router = Router();

  router.get("/", (_req, res) => {
    res.json({ contracts: repos.listContracts() });
  });

  router.get("/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Contract id must be an integer" });
    }

    const contract = repos.getContract(id);
    if (!contract) {
      return res.status(404).json({ error: "Contract not found" });
    }

    return res.json({ contract });
  });

  router.post("/", (req, res) => {
    const parsed = contractSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid contract registration", details: parsed.error.flatten() });
    }

    const contract = repos.createContract(parsed.data);
    return res.status(201).json({ contract });
  });

  return router;
}
