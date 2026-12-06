// Shared pieces for the West Fertilizer video: the look recipe (satellite-atlas: olive-black map greens, warm gold
// labels, haze, red only for the failure), the clock helpers, the overlays drawn over the 3D (honesty tag, mono
// captions typing on, readout plates, the chapter card, chips) and the map table the flat beats are drawn on.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { HonestyTag as Tag3D } from "../../three/index";
import { DisasterLookProvider, HonestyTag as DTag, LookBackground, Texture } from "../../disaster/index";
import { ClockCtx } from "../../flat/life";

export const RECIPE = "satellite-atlas" as const;
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const RED = "#ff3b30", AMBER = "#ffc94a", PHOS = "#ffe7a3", INK = "#f4f1e6", DIM = "rgba(244,241,230,0.55)", ICE = "#f4f1e6", BLUE = "#7fd1ff", SLATE = "#151c17", GRASS = "#7fa865";
export const W = 1920, H = 1080;

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const ramp = (t: number, at: number, len = 12) => sm((t - at) / len);
export const typed = (s: string, t: number, at: number, cps = 1.4) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));
export const num = (s: string) => { const m = /-?[\d,]*\.?\d+/.exec(s); return m ? parseFloat(m[0].replace(/,/g, "")) : 0; };

/** Story frames → the 3D kit's own frames (its tempo-scaled clock), so motion runs on from beat to beat. */
export function kitClock(p: SceneProps, now: number): (story: number) => number {
  const tempo = p.tl.tempo || 1;
  const base = now - p.frame / tempo;
  return (story: number) => base + story / tempo;
}

type Mom = { at: string; what?: string };
/** Every moment's word as a story frame (fallbacks spaced through the beat when an event is missing). */
export function moments(p: SceneProps, at: (name: string, fallback: number) => number, end: number): Record<string, number> {
  const ms = ((p.beat.params as { moments?: Mom[] }).moments ?? []);
  const out: Record<string, number> = {};
  ms.forEach((x, i) => { out[x.at] = at(x.at, Math.round(((i + 1) / (ms.length + 1)) * end)); });
  return out;
}
/** The moments' frames in order (flat beats key their steps by order). */
export function momentList(p: SceneProps, at: (name: string, fallback: number) => number, end: number): number[] {
  const ms = ((p.beat.params as { moments?: Mom[] }).moments ?? []);
  return ms.map((x, i) => at(x.at, Math.round(((i + 1) / (ms.length + 1)) * end)));
}

/** A figure from params.fig by name ("" when missing). */
export const figOf = (p: SceneProps, name?: string): string => (name ? ((p.beat.params as { fig?: Record<string, string> }).fig ?? {})[name] ?? "" : "");

/** A mono caption typing on (over the 3D: dark chip, light text). */
export const MonoCaption: React.FC<{ t: number; at: number; text: string; top?: number; left?: number; size?: number; color?: string }> = ({ t, at, text, top = 104, left = 150, size = 34, color = "#ffffff" }) => {
  const s = typed(text, t, at, 1.6);
  if (!s) return null;
  return (
    <div style={{ position: "absolute", left, top, fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: size * 0.1, color,
      background: "rgba(12,18,14,0.84)", padding: "6px 16px", borderRadius: 4, whiteSpace: "nowrap", borderLeft: `6px solid ${AMBER}` }}>
      {s}<span style={{ opacity: Math.floor(t / 8) % 2 ? 1 : 0 }}>▌</span>
    </div>
  );
};

/** satellite-atlas's grain: a slow, seeded mottle over the whole frame (no images) */
export const Grain: React.FC<{ o?: number; seed?: number }> = ({ o = 0.32, seed = 7 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }} data-probe="skip">
    <filter id={`wf-grain-${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={2} seed={seed} /><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.2 1.35" /></filter>
    <rect x={0} y={0} width={W} height={H} filter={`url(#wf-grain-${seed})`} opacity={o} />
  </svg>
);

/** The overlay over every 3D beat: the honesty tag (reconstruction, or the beat's own), then the beat's chips. */
export const Overlay: React.FC<{ children?: React.ReactNode; text?: string }> = ({ children, text }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Tag3D kind="reconstruction" text={text} at={-20} top={40} left={150} size={32} />
    {children}
  </AbsoluteFill>
);

/** A readout plate: a mono label and a big value. */
export const Readout: React.FC<{ x: number; y: number; label: string; value: string; k: number; color?: string; size?: number }> = ({ x, y, label, value, k, color = RED, size = 84 }) => {
  if (k <= 0) return null;
  const o = Math.min(1, k * 2);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: "rgba(12,18,14,0.88)",
      border: `3px solid ${color}`, borderRadius: 8, padding: "10px 24px", maxWidth: 700 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: ICE, whiteSpace: "nowrap" }}>{label}</div>
      <div style={{ fontFamily: ANTON, fontSize: size, color, lineHeight: 1.1, whiteSpace: "nowrap" }}>{value}</div>
    </div>
  );
};

/** A chapter card: the chapter's name types on, top-left under the tag, an amber bar beside it. */
export const ChapterCard: React.FC<{ t: number; text: string; top?: number }> = ({ t, text, top = 100 }) => {
  const o = t < 80 ? 1 : Math.max(0, 1 - (t - 80) / 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 150, top, opacity: o, display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 10, height: 56, background: AMBER }} />
      <div style={{ fontFamily: ANTON, fontSize: 54, letterSpacing: 3, color: "#ffffff", background: "rgba(12,18,14,0.8)", padding: "2px 18px", whiteSpace: "nowrap" }}>
        {text.slice(0, Math.max(0, Math.floor(t * 1.2)))}
      </div>
    </div>
  );
};

/** A chip that drops in at `at` (cause tags, notes). */
export const Chip: React.FC<{ t: number; at: number; text: string; x: number; y: number; red?: boolean; grey?: number; size?: number }> = ({ t, at, text, x, y, red, grey = 0, size = 36 }) => {
  if (t < at) return null;
  const k = ramp(t, at, 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: k * (1 - 0.55 * grey), transform: `translateY(${(1 - k) * -24}px)`, background: red ? "rgba(70,10,8,0.92)" : "rgba(12,18,14,0.88)",
      border: `3px solid ${red ? RED : grey > 0.5 ? DIM : AMBER}`, borderRadius: 6, padding: "6px 18px", fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: 3,
      color: red ? "#ffd6d2" : grey > 0.5 ? DIM : AMBER, whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

/** A column of chips on the right, each on its word. */
export const ChipColumn: React.FC<{ t: number; chips: { at: number; text: string; red?: boolean }[]; x?: number; y?: number }> = ({ t, chips, x = 1180, y = 150 }) => (
  <>{chips.map((c, i) => <Chip key={c.text + i} t={t} at={c.at} text={c.text} x={x} y={y + i * 84} red={c.red} />)}</>
);

/** A rubber stamp over the frame (HTML), landing with a squash at `at`. */
export const StampHtml: React.FC<{ t: number; at: number; text: string; x: number; y: number; size?: number; color?: string; rot?: number }> = ({ t, at, text, x, y, size = 64, color = RED, rot = -7 }) => {
  if (t < at) return null;
  const k = sm((t - at) / 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${1.8 - 0.8 * k})`, opacity: k, border: `6px solid ${color}`, color,
      fontFamily: ANTON, fontSize: size, padding: "0 20px", letterSpacing: 4, background: "rgba(12,18,14,0.85)", whiteSpace: "nowrap" }}>{text}</div>
  );
};

// ---------------------------------------------------------------- the map table (flat beats)
/** The map table: an olive-black survey sheet with contour lines and a faint grid under a warm lamp; the camera
 * pushes about (cx, cy). `paper` lays a pale case-file sheet on it. */
export const Screen: React.FC<{ t: number; zoom?: number; cx?: number; cy?: number; children: React.ReactNode; html?: React.ReactNode; tag?: string; title?: string; flicker?: number; red?: number; paper?: boolean }> = ({ t, zoom = 1, cx = W / 2, cy = H / 2, children, html, tag, title, red = 0, paper }) => (
  <DisasterLookProvider value={RECIPE}>
    <AbsoluteFill>
      <LookBackground />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="wf-slate" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stopColor={red > 0 ? `rgb(${70 + 40 * red},44,36)` : "#34432f"} /><stop offset="1" stopColor="#0d130f" /></radialGradient>
          <pattern id="wf-grid" width={80} height={80} patternUnits="userSpaceOnUse"><path d="M 80 0 L 0 0 0 80" fill="none" stroke={paper ? "#6b5a3a" : "#ffe7a3"} strokeOpacity={paper ? 0.16 : 0.08} strokeWidth={2} /></pattern>
          <linearGradient id="wf-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#efe6cf" /><stop offset="1" stopColor="#dccfae" /></linearGradient>
        </defs>
        <g transform={`translate(${W / 2} ${H / 2}) scale(${Math.min(1.3, zoom)}) translate(${-cx} ${-cy})`}>
          <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#wf-slate)" />
          {/* contour lines of the survey sheet */}
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M -300 ${120 + i * 130} C 300 ${60 + i * 130 + 40 * Math.sin(i)}, 900 ${200 + i * 120}, ${W + 300} ${100 + i * 135}`} fill="none" stroke="#9fbf86" strokeOpacity={0.1} strokeWidth={3} />
          ))}
          <Patchwork />
          {paper && <rect x={60} y={40} width={1800} height={1000} rx={8} fill="url(#wf-paper)" stroke="#f4f1e6" strokeOpacity={0.5} strokeWidth={4} />}
          <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#wf-grid)" />
          <ClockCtx.Provider value={{ t, fps: 30 }}>{children}</ClockCtx.Provider>
        </g>
        {/* the lamp's warm pool drifting slightly */}
        <ellipse cx={960 + 60 * Math.sin(t / 90)} cy={420} rx={900} ry={520} fill="#ffd27a" opacity={0.05} />
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 80%, rgba(8,12,9,0.5) 90%, rgba(8,12,9,0.7) 100%)" }} />
      {title && <ScreenTitle t={t} text={title} />}
      {html}
      {tag && <FlatTag t={t} tag={tag} at={0} />}
      <Grain o={0.22} seed={11} />
      <Texture t={t} />
    </AbsoluteFill>
  </DisasterLookProvider>
);

const ScreenTitle: React.FC<{ t: number; text: string }> = ({ t, text }) => (
  <div style={{ position: "absolute", left: 150, top: 96, fontFamily: MONO, fontWeight: 700, fontSize: 38, letterSpacing: 5, color: AMBER, whiteSpace: "nowrap", background: "rgba(12,18,14,0.8)", padding: "4px 14px" }}>
    {typed(text, t, 0, 2)}
  </div>
);

/** Phosphor text typing on (SVG, mono). */
export const PText: React.FC<{ x: number; y: number; t: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end"; font?: string; cps?: number; glow?: boolean }> = ({ x, y, t, at, text, size = 44, color = PHOS, anchor = "start", font = MONO, cps = 3, glow = true }) => {
  const s = typed(text, t, at, cps);
  if (!s) return null;
  return <text x={x} y={y} fontFamily={font} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={font === MONO ? size * 0.06 : 0}
    style={glow ? { filter: `drop-shadow(0 0 6px ${color})` } : undefined}>{s}</text>;
};

/** A phosphor line that draws on (k 0→1). */
export const PLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; color?: string; w?: number; dash?: string }> = ({ x1, y1, x2, y2, k, color = PHOS, w = 6, dash }) =>
  k <= 0 ? null : <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * clamp(k)} y2={y1 + (y2 - y1) * clamp(k)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={0.95} />;

/** An arrow. */
export const PArrow: React.FC<{ x: number; y: number; dx: number; dy: number; color?: string; w?: number; k?: number }> = ({ x, y, dx, dy, color = PHOS, w = 10, k = 1 }) => {
  if (k <= 0.01) return null;
  const ex = x + dx * k, ey = y + dy * k;
  const a = Math.atan2(dy, dx), h = w * 2.8;
  return (
    <g opacity={0.95}>
      <line x1={x} y1={y} x2={ex - Math.cos(a) * h * 0.6} y2={ey - Math.sin(a) * h * 0.6} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M ${ex} ${ey} L ${ex - Math.cos(a - 0.45) * h} ${ey - Math.sin(a - 0.45) * h} L ${ex - Math.cos(a + 0.45) * h} ${ey - Math.sin(a + 0.45) * h} Z`} fill={color} />
    </g>
  );
};

/** A stamp (SVG). */
export const Stamp: React.FC<{ x: number; y: number; t: number; at: number; text: string; color?: string; size?: number; rot?: number }> = ({ x, y, t, at, text, color = RED, size = 64, rot = -8 }) => {
  if (t < at) return null;
  const k = sm((t - at) / 6);
  const w = text.length * size * 0.58 + size * 0.8;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1.8 - 0.8 * k})`} opacity={k * 0.95}>
      <rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.4} rx={10} fill="rgba(12,18,14,0.85)" stroke={color} strokeWidth={7} />
      <text x={0} y={size * 0.33} textAnchor="middle" fontFamily={ANTON} fontSize={size} letterSpacing={size * 0.06} fill={color}>{text}</text>
    </g>
  );
};

/** The kit's honesty tag, moved right of the channel badge in the top-left corner. */
export const FlatTag: React.FC<React.ComponentProps<typeof DTag>> = (props) => (
  <div style={{ position: "absolute", inset: 0, transform: "translateX(96px)", pointerEvents: "none" }}><DTag {...props} /></div>
);

export default Overlay;

/** a seeded random number in [0, 1) (deterministic: same seed and index, same value) */
export function hrnd(seed: string, i: number): number {
  let h = 2166136261 ^ i;
  for (let k = 0; k < seed.length; k++) h = Math.imul(h ^ seed.charCodeAt(k), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** the satellite-atlas table's ground: a patchwork of fields in olive tones with field roads (map texture, no figures) */
export const Patchwork: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: 26 * 15 }, (_, i) => {
      const cx = i % 26, cy = Math.floor(i / 26);
      const v = hrnd("pw", i);
      const c = v < 0.33 ? "#3d4c33" : v < 0.66 ? "#2c3826" : "#4a5638";
      return <rect key={i} x={-300 + cx * 96} y={-300 + cy * 112} width={94} height={110} fill={c} opacity={0.55 + 0.35 * hrnd("po", i)} />;
    })}
    {Array.from({ length: 9 }, (_, i) => <line key={`r${i}`} x1={-300} y1={-100 + i * 224} x2={2300} y2={-60 + i * 224} stroke="#6b6a55" strokeOpacity={0.45} strokeWidth={6} />)}
    {Array.from({ length: 8 }, (_, i) => <line key={`c${i}`} x1={-100 + i * 384} y1={-300} x2={-140 + i * 384} y2={1400} stroke="#6b6a55" strokeOpacity={0.45} strokeWidth={6} />)}
  </g>
);
