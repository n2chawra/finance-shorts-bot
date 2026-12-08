// Shared plates and helpers for the Columbia foam-test Short (look recipe investigators-desk: cream paper plates,
// dark ink, the red only for the failure). Everything a viewer must read sits above the captions band
// (y < 1340) and left of the right-hand buttons (x < 920). Every figure comes from the beat's params.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { DisasterLookProvider, HonestyTag, Texture } from "../../disaster/index";

export const RECIPE = "investigators-desk" as const;
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const RED = "#d42a1f", AMBER = "#ff9f1c", INK = "#1f1b16", PAPER = "rgba(241,234,217,0.95)", BLUE = "#2c5aa0", CREAM = "#f1ead9";
export const W = 1080, H = 1920;

export const k01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const c = k01(x); return c * c * (3 - 2 * c); };
export const ramp = (t: number, at: number, len = 12) => sm((t - at) / len);
/** A 0..1..0 bump over 14 frames from `hit`. */
export const punch = (t: number, hit?: number) => (hit === undefined || t < hit || t > hit + 14 ? 0 : Math.sin(((t - hit) / 14) * Math.PI));
export const typed = (s: string, t: number, at: number, cps = 1.8) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));

type Mom = { at: string };
/** Every moment's word as a story frame (fallbacks spaced through the beat when an event is missing). */
export function moments(p: SceneProps, at: (name: string, fallback: number) => number, end: number): Record<string, number> {
  const ms = ((p.beat.params as { moments?: Mom[] }).moments ?? []);
  const out: Record<string, number> = {};
  ms.forEach((x, i) => { out[x.at] = at(x.at, Math.round(((i + 1) / (ms.length + 1)) * end)); });
  return out;
}

/** A figure from params.fig by name ("" when missing). */
export const figOf = (p: SceneProps, name: string): string => ((p.beat.params as { fig?: Record<string, string> }).fig ?? {})[name] ?? "";

/** A mono chip typing on (cream plate, dark ink). */
export const Chip: React.FC<{ t: number; at: number; text: string; top: number; left?: number; size?: number; color?: string; border?: string; hit?: number }> = ({ t, at, text, top, left = 60, size = 46, color = INK, border = INK, hit }) => {
  const s = typed(text, t, at, 1.8);
  if (!s) return null;
  return (
    <div style={{ position: "absolute", left, top, fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: size * 0.05, color,
      background: PAPER, border: `4px solid ${border}`, padding: "6px 18px", borderRadius: 4, whiteSpace: "nowrap", boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
      transform: `scale(${1 + 0.12 * punch(t, hit)})`, transformOrigin: "left center" }}>
      {s}<span style={{ opacity: Math.floor(t / 8) % 2 ? 1 : 0 }}>▌</span>
    </div>
  );
};

/** A readout plate: a mono label and a big value. */
export const Readout: React.FC<{ x: number; y: number; label: string; value: string; k: number; color?: string; size?: number; t?: number; hit?: number }> = ({ x, y, label, value, k, color = RED, size = 100, t = 0, hit }) => {
  if (k <= 0) return null;
  const o = Math.min(1, k * 2);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 20}px) scale(${1 + 0.1 * punch(t, hit)})`, transformOrigin: "left center", background: PAPER,
      border: `5px solid ${color}`, borderRadius: 4, padding: "8px 26px", whiteSpace: "nowrap", boxShadow: "0 8px 22px rgba(0,0,0,0.4)" }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 44, letterSpacing: 3, color: INK }}>{label}</div>
      <div style={{ fontFamily: ANTON, fontSize: size, color, lineHeight: 1.1 }}>{value}</div>
    </div>
  );
};

/** A rubber stamp landing with a squash at `at`. */
export const Stamp: React.FC<{ t: number; at: number; text: string; x: number; y: number; size?: number; color?: string; rot?: number }> = ({ t, at, text, x, y, size = 80, color = RED, rot = -7 }) => {
  if (t < at) return null;
  const k = sm((t - at) / 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${1.8 - 0.8 * k})`, opacity: k, border: `8px solid ${color}`, color,
      fontFamily: ANTON, fontSize: size, padding: "0 22px", letterSpacing: 4, background: "rgba(241,234,217,0.9)", whiteSpace: "nowrap" }}>{text}</div>
  );
};

/** The HTML layer over a 3D beat: a white flash, the honesty tag, the paper texture and the plates. */
export const Over: React.FC<{ t: number; flash?: number; tag?: string; children?: React.ReactNode }> = ({ t, flash = 0, tag = "reconstruction", children }) => (
  <DisasterLookProvider value={RECIPE}>
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `rgba(255,250,240,${0.7 * flash})` }} />
      <HonestyTag t={t} tag={tag} at={0} />
      {children}
    </AbsoluteFill>
  </DisasterLookProvider>
);

/** The investigator's desk sheet for flat beats: graph paper, the camera (zoom ≤ 1.3 about cx, cy), paper texture and the tag. */
export const Desk: React.FC<{ t: number; zoom?: number; cx?: number; cy?: number; children: React.ReactNode; html?: React.ReactNode; tag?: string }> = ({ t, zoom = 1, cx = W / 2, cy = H / 2, children, html, tag = "principle" }) => (
  <DisasterLookProvider value={RECIPE}>
    <AbsoluteFill style={{ background: "linear-gradient(#c9a96e, #9c7c47)" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="cf-grid" width={60} height={60} patternUnits="userSpaceOnUse"><rect x={0} y={0} width={60} height={2} fill="rgba(44,90,160,0.22)" /><rect x={0} y={0} width={2} height={60} fill="rgba(44,90,160,0.22)" /></pattern>
        </defs>
        <g transform={`translate(${W / 2} ${H / 2}) scale(${Math.min(1.3, zoom)}) translate(${-cx} ${-cy})`}>
          <rect x={-120} y={-120} width={W + 240} height={H + 240} fill={CREAM} />
          <rect x={-120} y={-120} width={W + 240} height={H + 240} fill="url(#cf-grid)" />
          {children}
        </g>
      </svg>
      {html}
      <Texture t={t} />
      <HonestyTag t={t} tag={tag} at={0} />
    </AbsoluteFill>
  </DisasterLookProvider>
);

/** Mono text that types on in SVG. */
export const TypeText: React.FC<{ x: number; y: number; t: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end"; cps?: number }> = ({ x, y, t, at, text, size = 48, color = INK, anchor = "start", cps = 1.8 }) => {
  const s = typed(text, t, at, cps);
  if (!s) return null;
  return <text x={x} y={y} fontFamily={MONO} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={size * 0.05} stroke={CREAM} strokeWidth={8} paintOrder="stroke">{s}</text>;
};

/** An arrow that draws on (k 0→1). */
export const ArrowSvg: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, k, color = INK, w = 12 }) => {
  if (k <= 0) return null;
  const kk = k01(k);
  const ex = x1 + (x2 - x1) * kk, ey = y1 + (y2 - y1) * kk;
  const a = Math.atan2(ey - y1, ex - x1), hl = w * 3.2;
  return (
    <g>
      <line x1={x1} y1={y1} x2={ex - Math.cos(a) * hl * 0.6} y2={ey - Math.sin(a) * hl * 0.6} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${ex} ${ey} L ${ex - Math.cos(a - 0.45) * hl} ${ey - Math.sin(a - 0.45) * hl} L ${ex - Math.cos(a + 0.45) * hl} ${ey - Math.sin(a + 0.45) * hl} Z`} fill={color} />
    </g>
  );
};
export default Chip;

/** A slow orbit round each key's look point so the camera never holds still. */
export function orbit<K extends { f: number; pos: [number, number, number]; look: [number, number, number] }>(keys: K[], rate = 0.003, dir = 1): K[] {
  return keys.map((k) => {
    const a = dir * rate * k.f;
    const dx = k.pos[0] - k.look[0], dz = k.pos[2] - k.look[2];
    const c = Math.cos(a), s = Math.sin(a);
    return { ...k, pos: [k.look[0] + dx * c - dz * s, k.pos[1] + 0.003 * k.f, k.look[2] + dx * s + dz * c] as [number, number, number] };
  });
}
