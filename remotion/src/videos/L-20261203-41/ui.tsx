// Shared pieces for the Ariane 5 flight 501 video: the look recipe (instrument-panel: green phosphor on black, amber
// labels, red only for the failure), the clock helpers, the overlays drawn over the 3D (honesty tag, mono captions
// typing on, readout plates, the chapter card, chips, the mission clock and the altitude tape) and the console
// screen the flat beats are drawn on (a CRT in the control room: bezel, scanlines, phosphor glow).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { HonestyTag as Tag3D } from "../../three/index";
import { DisasterLookProvider, HonestyTag as DTag, LookBackground, Texture } from "../../disaster/index";

export const RECIPE = "instrument-panel" as const;
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const RED = "#ff3b30", AMBER = "#ffb000", PHOS = "#39ff9a", INK = "#d9ffe8", DIM = "rgba(217,255,232,0.5)", ICE = "#e8f4ff", BLUE = "#7fc8ff";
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
      background: "rgba(6,10,8,0.84)", padding: "6px 16px", borderRadius: 4, whiteSpace: "nowrap", borderLeft: `6px solid ${AMBER}` }}>
      {s}<span style={{ opacity: Math.floor(t / 8) % 2 ? 1 : 0 }}>▌</span>
    </div>
  );
};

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
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: "rgba(6,10,8,0.88)",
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
      <div style={{ fontFamily: ANTON, fontSize: 54, letterSpacing: 3, color: "#ffffff", background: "rgba(6,10,8,0.8)", padding: "2px 18px", whiteSpace: "nowrap" }}>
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
    <div style={{ position: "absolute", left: x, top: y, opacity: k * (1 - 0.55 * grey), transform: `translateY(${(1 - k) * -24}px)`, background: red ? "rgba(70,10,8,0.92)" : "rgba(6,10,8,0.88)",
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

/** The mission clock: "H0 +" seconds since ignition, tenths shown, with the honesty flag beside it. */
export const MissionClock: React.FC<{ t: number; k: number; secs: number; flag?: string; x?: number; y?: number; red?: boolean }> = ({ t, k, secs, flag, x = 1330, y = 150, red }) => {
  if (k <= 0) return null;
  const s = Math.max(0, secs);
  const whole = Math.floor(s), tenth = Math.floor((s - whole) * 10);
  const txt = `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}.${tenth}`;
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, k * 2), background: "rgba(4,8,6,0.9)", border: `3px solid ${red ? RED : PHOS}`, borderRadius: 8, padding: "8px 22px", minWidth: 380 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: DIM, whiteSpace: "nowrap" }}>MISSION CLOCK · H0 +</div>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 76, color: red ? RED : PHOS, lineHeight: 1.05, textShadow: `0 0 18px ${red ? RED : PHOS}` }}>{txt}</div>
      {flag && <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: AMBER, opacity: Math.floor(t / 10) % 2 ? 1 : 0.55 }}>{flag}</div>}
    </div>
  );
};

/** The altitude tape: a scale scrolling past a pointer box, the value in metres beside it. */
export const AltTape: React.FC<{ k: number; metres: number; x?: number; y?: number; red?: boolean }> = ({ k, metres, x = 1560, y = 430, red }) => {
  if (k <= 0) return null;
  const step = 500, px = 0.16;
  const marks = [] as number[];
  for (let v = Math.floor((metres - 1500) / step) * step; v <= metres + 1500; v += step) if (v >= 0) marks.push(v);
  const c = red ? RED : PHOS;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 300, height: 420, opacity: Math.min(1, k * 2), background: "rgba(4,8,6,0.88)", border: `3px solid ${c}`, borderRadius: 8, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 14, top: 10, fontFamily: MONO, fontWeight: 700, fontSize: 32, letterSpacing: 3, color: DIM }}>ALTITUDE</div>
      <svg width={300} height={420} style={{ position: "absolute", inset: 0 }}>
        {marks.map((v) => {
          const yy = 230 - (v - metres) * px;
          if (yy < 50 || yy > 410) return null;
          return <g key={v}><line x1={14} y1={yy} x2={54} y2={yy} stroke={INK} strokeOpacity={0.6} strokeWidth={3} /></g>;
        })}
        {Array.from({ length: 30 }, (_, i) => {
          const v = Math.floor((metres - 1500) / 100) * 100 + i * 100;
          const yy = 230 - (v - metres) * px;
          return yy > 50 && yy < 410 ? <line key={i} x1={14} y1={yy} x2={32} y2={yy} stroke={INK} strokeOpacity={0.35} strokeWidth={2} /> : null;
        })}
        <path d="M 60 230 L 80 214 L 290 214 L 290 246 L 80 246 Z" fill="rgba(4,8,6,0.95)" stroke={c} strokeWidth={3} />
      </svg>
      <div style={{ position: "absolute", left: 88, top: 206, fontFamily: MONO, fontWeight: 700, fontSize: 40, color: c, whiteSpace: "nowrap", textShadow: `0 0 12px ${c}` }}>
        {Math.round(metres).toLocaleString("en-US")} m
      </div>
    </div>
  );
};

/** A rubber stamp over the frame (HTML), landing with a squash at `at`. */
export const StampHtml: React.FC<{ t: number; at: number; text: string; x: number; y: number; size?: number; color?: string; rot?: number }> = ({ t, at, text, x, y, size = 64, color = RED, rot = -7 }) => {
  if (t < at) return null;
  const k = sm((t - at) / 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${1.8 - 0.8 * k})`, opacity: k, border: `6px solid ${color}`, color,
      fontFamily: ANTON, fontSize: size, padding: "0 20px", letterSpacing: 4, background: "rgba(6,8,8,0.85)", whiteSpace: "nowrap" }}>{text}</div>
  );
};

// ---------------------------------------------------------------- the console screen (flat beats)
/** The control-room console: a CRT in a dark steel bezel, phosphor green on black, scanlines; the camera pushes about (cx, cy). */
export const Screen: React.FC<{ t: number; zoom?: number; cx?: number; cy?: number; children: React.ReactNode; html?: React.ReactNode; tag?: string; title?: string; flicker?: number; red?: number }> = ({ t, zoom = 1, cx = W / 2, cy = H / 2, children, html, tag, title, flicker = 0, red = 0 }) => {
  const f = 1 - 0.04 * Math.abs(Math.sin(t * 0.37)) - flicker * (Math.floor(t / 3) % 2 ? 0.25 : 0);
  return (
    <DisasterLookProvider value={RECIPE}>
      <AbsoluteFill>
        <LookBackground />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          <defs>
            <radialGradient id="ar-crt" cx="50%" cy="48%" r="70%"><stop offset="0" stopColor={red > 0 ? `rgb(${30 + 40 * red},12,10)` : "#0c1a12"} /><stop offset="1" stopColor="#020403" /></radialGradient>
            <pattern id="ar-grid" width={48} height={48} patternUnits="userSpaceOnUse"><path d="M 48 0 L 0 0 0 48" fill="none" stroke={PHOS} strokeOpacity={0.22} strokeWidth={3} /></pattern>
            <linearGradient id="ar-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a3034" /><stop offset="1" stopColor="#14181a" /></linearGradient>
          </defs>
          <g transform={`translate(${W / 2} ${H / 2}) scale(${Math.min(1.3, zoom)}) translate(${-cx} ${-cy})`}>
            {/* the console desk and bezel */}
            <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="#0a0d0e" />
            {Array.from({ length: 12 }, (_, i) => <rect key={`k${i}`} x={-160 + i * 190} y={1010} width={150} height={60} rx={6} fill="#1a1f22" stroke="#2c3438" strokeWidth={3} />)}
            {Array.from({ length: 12 }, (_, i) => <circle key={`l${i}`} cx={-85 + i * 190} cy={1040} r={9} fill={i % 4 === 1 ? AMBER : PHOS} opacity={0.35 + 0.5 * Math.abs(Math.sin(t * 0.08 + i))} />)}
            <rect x={40} y={20} width={1840} height={980} rx={46} fill="url(#ar-steel)" stroke="#3a4246" strokeWidth={6} />
            <rect x={84} y={56} width={1752} height={908} rx={36} fill="url(#ar-crt)" opacity={f} />
            <rect x={84} y={56} width={1752} height={908} rx={36} fill="url(#ar-grid)" />
            <DataBlocks t={t} />
            {children}
            {Array.from({ length: 70 }, (_, i) => <rect key={`s${i}`} x={84} y={56 + i * 13} width={1752} height={4} fill="#000000" opacity={0.18} />)}
            <rect x={84} y={56 + ((t * 7) % 908)} width={1752} height={40} fill={PHOS} opacity={0.035} />
            <rect x={84} y={56} width={1752} height={908} rx={36} fill="none" stroke="#000000" strokeOpacity={0.6} strokeWidth={30} />
          </g>
        </svg>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 80%, rgba(2,4,3,0.55) 90%, rgba(2,4,3,0.75) 100%)" }} />
        {title && <ScreenTitle t={t} text={title} />}
        {html}
        {tag && <FlatTag t={t} tag={tag} at={0} />}
        <Texture t={t} />
      </AbsoluteFill>
    </DisasterLookProvider>
  );
};

/** faint terminal text behind a screen's content: rows of dim blocks that scroll slowly (texture, never words) */
export const DataBlocks: React.FC<{ t: number; x0?: number; y0?: number; w?: number; h?: number; o?: number }> = ({ t, x0 = 110, y0 = 80, w = 1700, h = 860, o = 0.11 }) => {
  const rows = Math.floor(h / 34), off = (t * 0.6) % 34;
  return (
    <g opacity={o}>
      {Array.from({ length: rows }, (_, r) => {
        let x = x0 + ((r * 37) % 60);
        const out: React.ReactNode[] = [];
        for (let i = 0; x < x0 + w - 40 && i < 24; i++) {
          const bw = 24 + ((r * 7919 + i * 104729) % 9) * 22;
          if ((r + i) % 3 !== 0) out.push(<rect key={i} x={x} y={y0 + r * 34 - off} width={bw} height={16} fill={PHOS} />);
          x += bw + 18;
        }
        return <g key={r}>{out}</g>;
      })}
    </g>
  );
};

const ScreenTitle: React.FC<{ t: number; text: string }> = ({ t, text }) => (
  <div style={{ position: "absolute", left: 170, top: 92, fontFamily: MONO, fontWeight: 700, fontSize: 40, letterSpacing: 5, color: AMBER, whiteSpace: "nowrap" }}>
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
      <rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.4} rx={10} fill="rgba(6,8,8,0.8)" stroke={color} strokeWidth={7} />
      <text x={0} y={size * 0.33} textAnchor="middle" fontFamily={ANTON} fontSize={size} letterSpacing={size * 0.06} fill={color}>{text}</text>
    </g>
  );
};

/** The kit's honesty tag, moved right of the channel badge in the top-left corner. */
export const FlatTag: React.FC<React.ComponentProps<typeof DTag>> = (props) => (
  <div style={{ position: "absolute", inset: 0, transform: "translateX(96px)", pointerEvents: "none" }}><DTag {...props} /></div>
);

export default Overlay;
