// components/TrendsChart.jsx
import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";

export default function TrendsChart({ data = [] }) {
  // Convert incoming records into chart-friendly format
  const chartData = useMemo(() => {
    return data.map((r) => ({
      time: new Date(r.ts).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
      kw: r.kw,
      pf: r.pf,
      temp: r.temp,
      alarm: r.alarm,
    }));
  }, [data]);

  return (
    <div className="w-full h-[350px] mb-6">
      <h2 className="text-lg font-semibold mb-3">Device Trends</h2>

      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

          <XAxis dataKey="time" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />

          <Tooltip />
          <Legend />

          {/* --- kW --- */}
          <Line
            type="monotone"
            dataKey="kw"
            name="kW"
            stroke="#4f46e5"
            strokeWidth={2}
            dot={false}
          />

          {/* --- PF --- */}
          <Line
            type="monotone"
            dataKey="pf"
            name="Power Factor"
            stroke="#10b981"
            strokeWidth={2}
            dot={false}
          />

          {/* --- Temp (optional) --- */}
          <Line
            type="monotone"
            dataKey="temp"
            name="Temperature"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={false}
          />

          {/* --- Alarm state (0/1) --- */}
          <Line
            type="monotone"
            dataKey="alarm"
            name="Alarm"
            stroke="#ef4444"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
