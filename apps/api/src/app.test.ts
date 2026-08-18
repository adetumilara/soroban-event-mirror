import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.js";
import { openDatabase } from "./db/database.js";
import { createRepositories } from "./db/repositories.js";
import { migrate } from "./db/schema.js";
import { MockSorobanProvider } from "./services/sorobanProvider.js";
import { createSyncService } from "./services/syncService.js";

async function testApp() {
  const db = await openDatabase(":memory:");
  migrate(db);
  const repos = createRepositories(db);
  return createApp(repos, createSyncService(repos, new MockSorobanProvider()));
}

describe("api", () => {
  it("reports health", async () => {
    const response = await request(await testApp()).get("/health");
    expect(response.status).toBe(200);
    expect(response.body.ok).toBe(true);
  });

  it("registers a contract and syncs mock events", async () => {
    const app = await testApp();
    await request(app)
      .post("/contracts")
      .send({ network: "testnet", contractId: "CDEMO00000000000000000000000000000000000000000000000000000000000" })
      .expect(201);

    const sync = await request(app).post("/sync/run").expect(200);
    expect(sync.body.sync.insertedEvents).toBe(1);

    const runs = await request(app).get("/sync/runs").expect(200);
    expect(runs.body.runs).toHaveLength(1);

    const events = await request(app).get("/events?source=mock").expect(200);
    expect(events.body.events).toHaveLength(1);
  });

  it("returns contract detail with checkpoint and topic counts", async () => {
    const app = await testApp();
    const created = await request(app)
      .post("/contracts")
      .send({ network: "testnet", contractId: "CDETAIL000000000000000000000000000000000000000000000000000000000" })
      .expect(201);

    await request(app).post("/sync/run").expect(200);
    const detail = await request(app).get(`/contracts/${created.body.contract.id}`).expect(200);

    expect(detail.body.contract.eventCount).toBe(1);
    expect(detail.body.contract.checkpoint.latestLedger).toBeGreaterThan(0);
    expect(detail.body.contract.recentTopics).toHaveLength(1);
  });
});
