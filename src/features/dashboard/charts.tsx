"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const axis = { fontSize: 12, fill: "var(--muted)" };
const tooltip = {
  contentStyle: {
    background: "var(--surface)",
    border: "1px solid var(--line)",
    borderRadius: 8,
    color: "var(--ink)",
  },
  cursor: { fill: "var(--accent-soft)" },
};

export function StatusChart({ data }: { data: { label: string; count: number }[] }) {
  return (
    <div role="img" aria-label={data.map((d) => `${d.label}: ${d.count}`).join(", ")} className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
          <CartesianGrid stroke="var(--line)" vertical={false} />
          <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
          <Tooltip {...tooltip} />
          <Bar dataKey="count" name="Tasks" fill="var(--accent)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WorkloadChart({ data }: { data: { name: string; count: number }[] }) {
  if (!data.length) {
    return <p className="text-sm text-muted">Assign tasks to see who has capacity.</p>;
  }
  return (
    <div role="img" aria-label={data.map((d) => `${d.name}: ${d.count}`).join(", ")} className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 8, top: 8 }}>
          <CartesianGrid stroke="var(--line)" horizontal={false} />
          <XAxis type="number" allowDecimals={false} tick={axis} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="name" width={96} tick={axis} tickLine={false} axisLine={false} />
          <Tooltip {...tooltip} />
          <Bar dataKey="count" name="Open tasks" fill="var(--accent)" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}