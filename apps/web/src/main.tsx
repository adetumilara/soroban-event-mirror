import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Activity, Database, Play, RefreshCcw, Search, Server, Wifi } from "lucide-react";
import { api, type MirrorContract, type MirrorEvent, type Network, type Stats } from "./api";
import "./styles.css";

const initialStats: Stats = {
  mirroredContracts: 0,
  storedEvents: 0,
  latestLedger: 0,
  lastSyncTime: null
};

function App() {
  const [network, setNetwork] = useState<Network>("testnet");
  const [contractId, setContractId] = useState("");
  const [label, setLabel] = useState("");
  const [topic, setTopic] = useState("");
  const [contracts, setContracts] = useState<MirrorContract[]>([]);
  const [events, setEvents] = useState<MirrorEvent[]>([]);
  const [stats, setStats] = useState<Stats>(initialStats);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load(queryNetwork = network, queryTopic = topic) {
    setLoading(true);
    setError(null);
    try {
      const [statsResult, contractsResult, eventsResult] = await Promise.all([
        api.stats(),
        api.contracts(),
        api.events({ network: queryNetwork, ...(queryTopic ? { topic: queryTopic } : {}) })
      ]);
      setStats(statsResult.stats);
      setContracts(contractsResult.contracts);
      setEvents(eventsResult.events);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reach the API");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function registerContract(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    setError(null);
    try {
      await api.registerContract({ network, contractId, label: label || undefined });
      setContractId("");
      setLabel("");
      setMessage("Contract registered. Run sync to mirror the next event batch.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  }

  async function runSync() {
    setMessage(null);
    setError(null);
    try {
      const result = await api.runSync();
      setMessage(`Sync complete: ${result.sync.insertedEvents} new event(s) stored.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sync failed");
    }
  }

  const filteredContracts = useMemo(
    () => contracts.filter((contract) => contract.network === network),
    [contracts, network]
  );

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Soroban Event Mirror</p>
          <h1>Contract event retention console</h1>
        </div>
        <button className="iconButton" onClick={() => load()} aria-label="Refresh data" title="Refresh data">
          <RefreshCcw size={18} />
        </button>
      </header>

      <section className="statsGrid" aria-label="Mirror statistics">
        <StatCard icon={<Server />} label="Mirrored contracts" value={stats.mirroredContracts.toString()} />
        <StatCard icon={<Database />} label="Stored events" value={stats.storedEvents.toString()} />
        <StatCard icon={<Activity />} label="Latest ledger" value={stats.latestLedger.toLocaleString()} />
        <StatCard icon={<Wifi />} label="Last sync" value={stats.lastSyncTime ?? "Not synced"} />
      </section>

      <section className="workspace">
        <div className="panel">
          <div className="panelHeader">
            <h2>Register contract</h2>
          </div>
          <form className="form" onSubmit={registerContract}>
            <label>
              Network
              <select value={network} onChange={(event) => setNetwork(event.target.value as Network)}>
                <option value="testnet">testnet</option>
                <option value="mainnet">mainnet</option>
              </select>
            </label>
            <label>
              Contract ID
              <input
                value={contractId}
                onChange={(event) => setContractId(event.target.value)}
                placeholder="C..."
                required
              />
            </label>
            <label>
              Label
              <input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Payments contract" />
            </label>
            <button type="submit">Register</button>
          </form>

          <div className="registered">
            <h3>Registered on {network}</h3>
            {filteredContracts.length === 0 ? (
              <p className="muted">No contracts registered for this network yet.</p>
            ) : (
              filteredContracts.map((contract) => (
                <div className="contractRow" key={contract.id}>
                  <strong>{contract.label ?? "Unlabeled contract"}</strong>
                  <code>{shorten(contract.contractId)}</code>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="panel timelinePanel">
          <div className="panelHeader timelineHeader">
            <div>
              <h2>Event timeline</h2>
              <p className="muted">Local mirror data from the API. Mock events are labeled with `mock.*` topics.</p>
            </div>
            <button className="syncButton" onClick={runSync}>
              <Play size={16} />
              Run sync
            </button>
          </div>

          <div className="filters">
            <label>
              Topic filter
              <div className="searchInput">
                <Search size={16} />
                <input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="deposit" />
              </div>
            </label>
            <button onClick={() => load(network, topic)}>Search</button>
          </div>

          {message && <div className="notice">{message}</div>}
          {error && <div className="error">{error}</div>}
          {loading ? (
            <div className="state">Loading mirror data...</div>
          ) : events.length === 0 ? (
            <div className="state">No events match this filter yet.</div>
          ) : (
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th>Ledger</th>
                    <th>Topic</th>
                    <th>Contract</th>
                    <th>Payload</th>
                    <th>Closed</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr key={event.id}>
                      <td>{event.ledger.toLocaleString()}</td>
                      <td><span className="topic">{event.topic}</span></td>
                      <td><code>{shorten(event.contractId)}</code></td>
                      <td><code>{JSON.stringify(event.payload)}</code></td>
                      <td>{formatDate(event.ledgerClosedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="statCard">
      <div className="statIcon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function shorten(value: string) {
  return value.length > 18 ? `${value.slice(0, 9)}...${value.slice(-6)}` : value;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

createRoot(document.getElementById("root")!).render(<App />);
