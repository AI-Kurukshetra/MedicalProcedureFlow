"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { QualityPoint } from "@/lib/mock-data";

export function ThroughputChart({ data }: { data: QualityPoint[] }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid stroke="rgba(148,163,184,0.2)" vertical={false} />
          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
          <Tooltip />
          <Line type="monotone" dataKey="volume" stroke="#0f4c81" strokeWidth={3} name="Volume" />
          <Line type="monotone" dataKey="quality" stroke="#0f8a5f" strokeWidth={3} name="Quality" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

