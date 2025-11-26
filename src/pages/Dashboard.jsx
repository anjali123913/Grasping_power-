// // pages/Dashboard.jsx
// import { useDeviceStream } from "../hooks/useDeviceStream";
// import { KPICard } from "../components/KPICard";
// import { DeviceChart } from "../components/DeviceChart";
// import { InsightCard } from "../components/InsightCard";
// import { StreamStatus } from "../components/StreamStatus";

// export default function Dashboard() {
// const { connected, records } = useDeviceStream();

// const last = records[records.length - 1] || {};

// const insights = [
// { title: "Trend Insight", desc: "Signal stable with minor fluctuations." },
// { title: "Device Health", desc: "No anomalies detected in the last minute." },
// { title: "Usage Pattern", desc: "Consistent reading interval observed." },
// ];

// return (
// <div className="p-6 max-w-6xl mx-auto space-y-6">
// <StreamStatus connected={connected} />

// {/* KPIs */}
// <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
// <KPICard label="Latest Value" value={last.value || "-"} />
// <KPICard label="Min (60s)" value={Math.min(...records.map((r) => r.value)) || "-"} />
// <KPICard label="Max (60s)" value={Math.max(...records.map((r) => r.value)) || "-"} />
// <KPICard label="Stream Count" value={records.length} />
// </div>

// {/* Chart */}
// <DeviceChart
// label="Device Sensor Trend (Last 60s)"
// data={records.map((r) => ({ time: r.ts, value: r.value }))}
// />

// {/* Insights */}
// <h2 className="font-bold text-xl mt-6">Insights</h2>
// <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
// {insights.map((i) => (
// <InsightCard key={i.title} title={i.title} desc={i.desc} />
// ))}
// </div>
// </div>
// );
// }



import React, { useState, useEffect, useMemo } from "react";
import { KPICard } from "../components/KPICard";
import { StreamStatus } from "../components/StreamStatus";
import ReplayControls from "../components/ReplayControls";
import RecordsTable from "../components/RecordsTable";

import { useDeviceStream } from "../hooks/useDeviceStream";
import { useReplay } from "../hooks/useReplay";
import TrendsChart from "../components/TrendsChart";

// Load JSONL file
async function loadJsonl(path) {
  const res = await fetch(path);
  const text = await res.text();
  return text.trim().split("\n").map(line => JSON.parse(line));
}

export default function Dashboard() {
  const [mode, setMode] = useState("replay");
  const [replayRecords, setReplayRecords] = useState([]);

  // Live Mode
  const { connected, records: liveData } = useDeviceStream(
    mode === "live" ? "http://localhost:8080/stream" : null
  );

  // Replay Mode
  const { isPlaying, playIdx, setIsPlaying, setPlayIdx } = useReplay(replayRecords);

  useEffect(() => {
    if (mode === "replay") {
      loadJsonl("/public/device_stream_20min.jsonl").then(setReplayRecords);
    }
  }, [mode]);

  const displayRecords =
    mode === "live" ? liveData : replayRecords.slice(0, playIdx + 1);

  // KPIs
  const kpis = useMemo(() => {
    const kw = displayRecords.map(r => r.kw).filter(Number.isFinite);
    const avgKw = kw.length ? (kw.reduce((a, b) => a + b) / kw.length).toFixed(3) : "-";

    const energy = displayRecords.length
      ? (
          Math.max(...displayRecords.map(r => r.kwh_total)) -
          Math.min(...displayRecords.map(r => r.kwh_total))
        ).toFixed(3)
      : "-";

    const pf = displayRecords
      .filter(r => r.state !== "OFF")
      .map(r => r.pf)
      .filter(Number.isFinite);

    const pfAvg = pf.length ? (pf.reduce((a, b) => a + b) / pf.length).toFixed(3) : "-";

    return { avgKw, energy, pf: pfAvg };
  }, [displayRecords]);

  return (
    <div className="min-h-screen p-6 max-w-6xl mx-auto">
      <header className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">LimelightIT — Dashboard</h1>

        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          className="border p-1 rounded"
        >
          <option value="replay">Replay</option>
          <option value="live">Live</option>
        </select>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel */}
        <section className="bg-white rounded-2xl shadow-sm p-4">
          <StreamStatus connected={connected} />

          <div className="grid grid-cols-2 gap-3">
            <KPICard label="Avg kW" value={`${kpis.avgKw} kW`} />
            <KPICard label="Energy (kWh)" value={kpis.energy} />
            <KPICard label="PF (avg)" value={kpis.pf} />
            <KPICard label="Samples" value={displayRecords.length} />
          </div>

          <ReplayControls
            isPlaying={isPlaying}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onReset={() => {
              setPlayIdx(0);
              setIsPlaying(false);
            }}
          />
        </section>

        {/* Right Panel */}
        <section className="col-span-2 bg-white rounded-2xl shadow-sm p-4">
        <TrendsChart data={displayRecords} />
          <RecordsTable records={displayRecords} />
        </section>
      </main>
    </div>
  );
}
