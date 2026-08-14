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

    const events = await request(app).get("/events?topic=heartbeat").expect(200);
    expect(events.body.events).toHaveLength(1);
  });
});
