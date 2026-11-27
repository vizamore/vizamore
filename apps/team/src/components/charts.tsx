"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// One series per chart, so one hue: sky-600 (4.5:1 on white). Grid and axes stay
// recessive; values and labels use ink tokens, never the series colour. All
// colours are token variables from packages/ui/src/styles/tokens.css.
const SERIES = "var(--color-sky-600)";
const GRID = "var(--color-ink-200)";
const INK_MUTED = "var(--color-ink-600)";
const INK = "var(--color-ink-700)";
const DEEP = "var(--color-deep)";
const HOVER_BAND = "var(--color-sky-50)";
const SURFACE = "var(--color-white)";

function TipBox({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="rounded-md border border-ink-200 bg-white px-3 py-2 shadow-md">
      <p className="text-sm font-semibold text-ink-600">{label}</p>
      <p className="font-data text-lg font-semibold text-deep">
        {value} {unit}
      </p>
    </div>
  );
}

/** Leads per day, last 30 days. */
export function LeadsOverTime({ data }: { data: { day: string; label: string; count: number }[] }) {
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <figure>
      <div className="h-[240px]" role="img" aria-label={`Leads per day over the last 30 days, ${total} in total`}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id="leadFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={SERIES} stopOpacity={0.22} />
                <stop offset="100%" stopColor={SERIES} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={GRID} vertical={false} />
            <XAxis dataKey="label" tick={{ fill: INK_MUTED, fontSize: 12 }} tickLine={false} axisLine={{ stroke: GRID }} interval={6} />
            <YAxis allowDecimals={false} tick={{ fill: INK_MUTED, fontSize: 12 }} tickLine={false} axisLine={false} width={40} />
            <Tooltip
              cursor={{ stroke: DEEP, strokeWidth: 1, strokeDasharray: "3 3" }}
              content={({ active, payload }) =>
                active && payload?.[0] ? <TipBox label={(payload[0].payload as { label: string }).label} value={Number(payload[0].value)} unit="leads" /> : null
              }
            />
            <Area type="monotone" dataKey="count" stroke={SERIES} strokeWidth={2} fill="url(#leadFill)" activeDot={{ r: 5, stroke: SURFACE, strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Leads per day</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.day}>
              <th scope="row">{d.label}</th>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** Horizontal bars for a handful of categories (service mix, pipeline). */
export function CategoryBars({ data, unit = "leads", label }: { data: { name: string; count: number }[]; unit?: string; label: string }) {
  return (
    <figure>
      <div style={{ height: Math.max(160, data.length * 44) }} role="img" aria-label={`${label}: ${data.map((d) => `${d.name} ${d.count}`).join(", ")}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }} barCategoryGap={10}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis type="category" dataKey="name" width={130} tick={{ fill: INK, fontSize: 13, fontWeight: 600 }} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: HOVER_BAND }} content={({ active, payload }) => (active && payload?.[0] ? <TipBox label={String((payload[0].payload as { name: string }).name)} value={Number(payload[0].value)} unit={unit} /> : null)} />
            <Bar dataKey="count" fill={SERIES} radius={[0, 4, 4, 0]} maxBarSize={26}>
              <LabelList dataKey="count" position="right" style={{ fill: DEEP, fontSize: 13, fontFamily: "var(--font-signika)", fontWeight: 600 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.name}>
              <th scope="row">{d.name}</th>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
