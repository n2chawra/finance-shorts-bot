/**
 * The cut-open as an event (owner, 2026-12-29: "the room first, then the wall opens"). A beat opens on the place as
 * people know it; on a spoken word the surface peels off what is behind it (`WallPeel`), slides away (`WallSlide`), or
 * a lens travels over it and shows the part it follows (`XrayLens`). Each gives its open outline as a path
 * (`peelOpen`, `lensOpen`), for the `Grade`'s `holes`: what is opened stays lit while the room stays dark.
 */
import React, { useId } from "react";
import { INK, shade } from "../kit";

export type Rect = { x: number; y: number; w: number; h: number };
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Where a peel's edge is at `k` (0 shut, 1 fully off): the edge leans `lean` px, and runs from the `from` side. */
export function peelEdge(r: Rect, k: number, from: "right" | "left" = "right", lean = 46) {
  const q = clamp01(k), span = r.w + lean * 2 + 40;
  const x = from === "right" ? r.x + r.w + lean + 20 - span * q : r.x - lean - 20 + span * q;
  const sgn = from === "right" ? 1 : -1;
  return { top: x + lean * sgn, bottom: x - lean * sgn, sgn, curl: 26 + 74 * Math.sin(Math.PI * Math.min(1, q * 1.15)) };
}
/** The opened part of a peel as a closed path (a `Grade` hole). */
export function peelOpen(r: Rect, k: number, from: "right" | "left" = "right", lean = 46): string {
  if (k <= 0) return "";
  const e = peelEdge(r, k, from, lean);
  const far = from === "right" ? r.x + r.w : r.x;
  const c = (v: number) => Math.max(r.x, Math.min(r.x + r.w, v));
  return `M${c(e.top)},${r.y} L${far},${r.y} L${far},${r.y + r.h} L${c(e.bottom)},${r.y + r.h} Z`;
}

/**
 * A surface peeling off what is behind it, like a sheet pulled from one side: `front` (the wall as lived) is cut back
 * to the travelling edge, its loose lip curls over (lighter back face, a shadow thrown on what it uncovers), `behind`
 * shows in the opened part. `k` 0 → 1 on the spoken word; ease it over 20-30 frames.
 */
export const WallPeel: React.FC<{ rect: Rect; k: number; from?: "right" | "left"; lean?: number; back?: string; front: React.ReactNode; behind: React.ReactNode }> = ({ rect: r, k, from = "right", lean = 46, back = "#e9e2d2", front, behind }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (k <= 0.001) return <g>{front}</g>;
  const e = peelEdge(r, k, from, lean), s = e.sgn;
  const far = from === "right" ? r.x + r.w + 200 : r.x - 200, near = from === "right" ? r.x - 200 : r.x + r.w + 200;
  const y0 = r.y, y1 = r.y + r.h, cw = e.curl;
  const done = k >= 0.999;
  return (
    <g>
      <defs>
        <clipPath id={`po${id}`}><path d={`M${e.top},${y0} L${far},${y0} L${far},${y1} L${e.bottom},${y1} Z`} /><rect x={r.x} y={y0} width={0} height={0} /></clipPath>
        <clipPath id={`pr${id}`}><rect x={r.x} y={y0} width={r.w} height={r.h} /></clipPath>
        <clipPath id={`pc${id}`}><path d={`M${e.top},${y0 - 400} L${near},${y0 - 400} L${near},${y1 + 400} L${e.bottom},${y1 + 400} Z`} /></clipPath>
        <linearGradient id={`pl${id}`} x1={s > 0 ? 0 : 1} y1="0" x2={s > 0 ? 1 : 0} y2="0">
          <stop offset="0" stopColor={shade(back, -0.32)} /><stop offset="0.35" stopColor={back} /><stop offset="0.75" stopColor={shade(back, 0.4)} /><stop offset="1" stopColor={shade(back, -0.2)} />
        </linearGradient>
        <linearGradient id={`ps${id}`} x1={s > 0 ? 0 : 1} y1="0" x2={s > 0 ? 1 : 0} y2="0"><stop offset="0" stopColor="#05050f" stopOpacity="0.6" /><stop offset="1" stopColor="#05050f" stopOpacity="0" /></linearGradient>
      </defs>
      <g clipPath={`url(#pr${id})`}><g clipPath={`url(#po${id})`}>{behind}</g></g>
      <g clipPath={`url(#pc${id})`}>{front}</g>
      {!done ? (
        <g clipPath={`url(#pr${id})`}>
          {/* the lip's shadow on what it uncovers, then the curled lip itself */}
          <path d={`M${e.top},${y0} L${e.top + s * cw * 2.2},${y0} L${e.bottom + s * cw * 2.2},${y1} L${e.bottom},${y1} Z`} fill={`url(#ps${id})`} />
          <path d={`M${e.top - s * 4},${y0} Q${e.top + s * cw * 1.25},${(y0 + y1) / 2 - 30} ${e.bottom + s * cw * 0.55},${y1} L${e.bottom - s * 4},${y1} Z`} fill={`url(#pl${id})`} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M${e.top + s * cw * 0.3},${y0 + 30} Q${e.top + s * cw * 0.8},${(y0 + y1) / 2} ${e.bottom + s * cw * 0.3},${y1 - 20}`} fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
        </g>
      ) : null}
      <line x1={e.top} y1={y0} x2={e.bottom} y2={y1} stroke={INK} strokeWidth={done ? 0 : 5} />
    </g>
  );
};

/** A panel of the surface sliding off like a pocket door (`dir` "left" | "right" | "up" | "down"), a shadow under its
 * leading edge; `behind` shows where it was. */
export const WallSlide: React.FC<{ rect: Rect; k: number; dir?: "left" | "right" | "up" | "down"; front: React.ReactNode; behind: React.ReactNode }> = ({ rect: r, k, dir = "left", front, behind }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const q = clamp01(k);
  const dx = dir === "left" ? -r.w * q : dir === "right" ? r.w * q : 0, dy = dir === "up" ? -r.h * q : dir === "down" ? r.h * q : 0;
  return (
    <g>
      <defs><clipPath id={`sl${id}`}><rect x={r.x} y={r.y} width={r.w} height={r.h} /></clipPath></defs>
      {q > 0 ? <g clipPath={`url(#sl${id})`}>{behind}</g> : null}
      <g clipPath={`url(#sl${id})`}>
        <g transform={`translate(${dx} ${dy})`}>
          {q > 0 && q < 1 ? <rect x={r.x - 30} y={r.y - 30} width={r.w + 60} height={r.h + 60} fill="#05050f" opacity={0.35} /> : null}
          {front}
        </g>
      </g>
    </g>
  );
};
/** The opened part of a slide as a closed path (a `Grade` hole). */
export function slideOpen(r: Rect, k: number, dir: "left" | "right" | "up" | "down" = "left"): string {
  const q = clamp01(k);
  if (q <= 0) return "";
  const w = dir === "left" || dir === "right" ? r.w * q : r.w, h = dir === "up" || dir === "down" ? r.h * q : r.h;
  const x = dir === "left" ? r.x + r.w - w : r.x, y = dir === "up" ? r.y + r.h - h : r.y;
  return `M${x},${y} h${w} v${h} h${-w} Z`;
}

/** A lens's opening as a closed path (a `Grade` hole). */
export const lensOpen = (x: number, y: number, r: number, ry?: number): string => {
  const b = ry ?? r;
  return `M${x - r},${y} a${r},${b} 0 1,0 ${r * 2},0 a${r},${b} 0 1,0 ${-r * 2},0 Z`;
};

/**
 * A lens that shows what is behind the surface where it is held: `behind` (drawn in the scene's own coordinates, so it
 * lines up with the room) is seen only through the glass at (`x`, `y`), radius `r`; a cool tint, a bright rim with an
 * ink edge, a glint that swings as it moves (`t`), `k` opens it from nothing. Move `x`, `y` along the part it follows.
 */
export const XrayLens: React.FC<{ x: number; y: number; r: number; ry?: number; k?: number; t?: number; tint?: string; children: React.ReactNode }> = ({ x, y, r, ry, k = 1, t = 0, tint = "#8fd8ff", children }) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const q = clamp01(k);
  if (q <= 0.01) return null;
  const R = r * q, B = (ry ?? r) * q;
  return (
    <g>
      <defs>
        <clipPath id={`xl${id}`}><ellipse cx={x} cy={y} rx={R} ry={B} /></clipPath>
        <radialGradient id={`xg${id}`}><stop offset="0.6" stopColor={tint} stopOpacity="0" /><stop offset="1" stopColor={tint} stopOpacity="0.5" /></radialGradient>
      </defs>
      <ellipse cx={x + 10} cy={y + 14} rx={R + 10} ry={B + 10} fill="#05050f" opacity={0.35} />
      <g clipPath={`url(#xl${id})`}>
        {children}
        <ellipse cx={x} cy={y} rx={R} ry={B} fill={`url(#xg${id})`} />
        {/* a slow scan line, so the glass is alive while it is held still */}
        <rect x={x - R} y={y - B + ((t * 3) % (B * 2 + 60)) - 30} width={R * 2} height={14} fill="#ffffff" opacity={0.1} />
      </g>
      <ellipse cx={x} cy={y} rx={R} ry={B} fill="none" stroke={INK} strokeWidth={16} />
      <ellipse cx={x} cy={y} rx={R} ry={B} fill="none" stroke="#dff4ff" strokeWidth={7} />
      <path d={`M${x - R * 0.72},${y - B * 0.45} A${R * 0.86},${B * 0.86} 0 0 1 ${x - R * 0.2 + 10 * Math.sin(t / 20)},${y - B * 0.83}`} fill="none" stroke="#ffffff" strokeWidth={8} strokeLinecap="round" opacity={0.75} />
    </g>
  );
};
