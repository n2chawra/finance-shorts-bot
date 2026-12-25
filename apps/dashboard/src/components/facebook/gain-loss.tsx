"use client";

import { useState } from "react";

import { Tooltip, useWidth } from "@/components/studio-charts";
import { fmtDayKey } from "@/lib/format";

/** One bar a day around zero: gains up, losses down. For numbers that can go under zero, where a line chart can't follow. */
export function GainLossBars({ data, height = 220, ariaLabel, detail }: {
  data: { day: string; up: number; down: number }[]; height?: number; ariaLabel: string; detail: (i: number) => React.ReactNode;
}) {
  const [ref, w] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const up = Math.max(...data.map((d) => d.up), 0), down = Math.max(...data.map((d) => d.down), 0);
  const pad = { l: 34, r: 4, t: 10, b: 22 };
  const inner = Math.max(1, w - pad.l - pad.r), band = inner / Math.max(1, data.length);
  const k = (height - pad.t - pad.b) / Math.max(up + down, 1), zero = pad.t + Math.max(up, up + down ? 0 : 1) * k;
  const bw = Math.min(28, Math.max(1.5, band - Math.min(3, band * 0.25)));
  const x = (i: number) => pad.l + band * (i + 0.5);
  const at = (e: React.PointerEvent<SVGSVGElement>) =>
    setHover(Math.min(data.length - 1, Math.max(0, Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - pad.l) / band))));
  const ends = data.length > 2 ? [0, Math.floor(data.length / 2), data.length - 1] : data.map((_, i) => i);
  const h = hover !== null ? data[hover] : undefined;
  return (
    <div ref={ref} className="relative w-full touch-pan-y select-none" style={{ height }}>
      {w > 0 && data.length > 0 && (
        <svg width={w} height={height} role="img" aria-label={ariaLabel} onPointerMove={at} onPointerDown={at} onPointerLeave={() => setHover(null)}>
          {hover !== null && <rect x={pad.l + band * hover} y={pad.t} width={band} height={height - pad.t - pad.b} fill="var(--wash)" />}
          {data.map((d, i) => (
            <g key={d.day} opacity={hover === null || hover === i ? 1 : 0.55}>
              {d.up > 0 && <rect x={x(i) - bw / 2} y={zero - d.up * k} width={bw} height={d.up * k} rx={Math.min(2, bw / 3)} fill="var(--c1)" />}
              {d.down > 0 && <rect x={x(i) - bw / 2} y={zero} width={bw} height={d.down * k} rx={Math.min(2, bw / 3)} fill="var(--critical)" />}
            </g>
          ))}
          <line x1={pad.l} x2={w - pad.r} y1={zero} y2={zero} stroke="var(--axis)" />
          <g fontSize={11} fill="var(--muted)" textAnchor="end" dominantBaseline="middle">
            {up > 0 && <text x={pad.l - 6} y={pad.t + 4}>+{Math.round(up)}</text>}
            {/* left out when it would sit on the label above or below */}
            {(up === 0 || up * k > 18) && (down === 0 || down * k > 12) && <text x={pad.l - 6} y={zero}>0</text>}
            {down > 0 && <text x={pad.l - 6} y={zero + down * k}>−{Math.round(down)}</text>}
          </g>
          {ends.map((i) => (
            <text key={i} x={i === 0 && data.length > 2 ? pad.l : i === data.length - 1 && data.length > 2 ? w - pad.r : x(i)} y={height - 5} fontSize={11} fill="var(--muted)"
              textAnchor={data.length <= 2 ? "middle" : i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"}>{fmtDayKey(data[i]!.day)}</text>
          ))}
        </svg>
      )}
      {hover !== null && h && w > 0 && (
        <Tooltip x={x(hover)} y={zero - h.up * k} width={w}>
          <div className="text-muted">{fmtDayKey(h.day)}</div>
          {detail(hover)}
        </Tooltip>
      )}
    </div>
  );
}
