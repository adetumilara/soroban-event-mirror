import { createApp } from "./app.js";
import { openDatabase } from "./db/database.js";
import { createRepositories } from "./db/repositories.js";
import { seedDemoData } from "./db/seed.js";
import { migrate } from "./db/schema.js";
import { createSorobanProvider } from "./services/sorobanProvider.js";
import { createSyncService } from "./services/syncService.js";

const db = await openDatabase();
migrate(db);
seedDemoData(db);

const repos = createRepositories(db);
const provider = createSorobanProvider();
const syncService = createSyncService(repos, provider);
const app = createApp(repos, syncService);

const port = Number(process.env.PORT ?? 8787);
app.listen(port, () => {
  console.log(`Soroban Event Mirror API listening on http://localhost:${port}`);
});
