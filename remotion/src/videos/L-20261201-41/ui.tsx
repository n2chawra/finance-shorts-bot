// Shared pieces for the Silver Bridge video's beats: the look recipe (chalk-site), the clock helpers, the overlays
// drawn over the 3D (honesty tag, mono captions typing on, readout plates, the chapter card, chips and stamps) and the
// chalkboard the flat beats are drawn on (dark slate, chalk-white lines, yellow labels, red only for the failure).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { HonestyTag as Tag3D } from "../../three/index";
import { DisasterLookProvider, HonestyTag as DTag, LookBackground, Texture } from "../../disaster/index";

export const RECIPE = "chalk-site" as const;
export const MONO = "'Courier Prime', 'Courier New', monospace";
export const ANTON = "Anton, Poppins, sans-serif";
export const RED = "#ff3b30", YEL = "#ffd400", CHALK = "#eceae4", SLATE = "#2b2f31", ICE = "#e8f4ff", BLUE = "#9fd3ff", GREEN = "#7ee08a";
export const W = 1920, H = 1080;

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
export const ramp = (t: number, at: number, len = 12) => sm((t - at) / len);
export const typed = (s: string, t: number, at: number, cps = 1.4) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));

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
      background: "rgba(10,12,14,0.82)", padding: "6px 16px", borderRadius: 4, whiteSpace: "nowrap" }}>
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
    <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: "rgba(12,14,16,0.88)",
      border: `3px solid ${color}`, borderRadius: 8, padding: "10px 24px", maxWidth: 760 }}>
      <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 30, letterSpacing: 3, color: ICE, whiteSpace: "nowrap" }}>{label}</div>
      <div style={{ fontFamily: ANTON, fontSize: size, color, lineHeight: 1.1 }}>{value}</div>
    </div>
  );
};

/** A chapter card: the chapter's name types on, top-left under the tag, a yellow bar beside it. */
export const ChapterCard: React.FC<{ t: number; text: string }> = ({ t, text }) => {
  const o = t < 80 ? 1 : Math.max(0, 1 - (t - 80) / 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 150, top: 100, opacity: o, display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 10, height: 56, background: YEL }} />
      <div style={{ fontFamily: ANTON, fontSize: 54, letterSpacing: 3, color: "#ffffff", background: "rgba(10,12,14,0.78)", padding: "2px 18px" }}>
        {text.slice(0, Math.max(0, Math.floor(t * 1.2)))}
      </div>
    </div>
  );
};

/** A chip that drops in at `at` (cause tags, notes). */
export const Chip: React.FC<{ t: number; at: number; text: string; x: number; y: number; red?: boolean; struck?: number; size?: number }> = ({ t, at, text, x, y, red, struck = 0, size = 38 }) => {
  if (t < at) return null;
  const k = ramp(t, at, 8);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: k, transform: `translateY(${(1 - k) * -24}px)`, background: red ? "rgba(70,10,8,0.92)" : "rgba(12,14,16,0.88)",
      border: `3px solid ${red ? RED : YEL}`, borderRadius: 6, padding: "6px 18px", fontFamily: MONO, fontWeight: 700, fontSize: size, letterSpacing: 3, color: red ? "#ffd6d2" : YEL, whiteSpace: "nowrap" }}>
      {text}
      {struck > 0 && <div style={{ position: "absolute", left: 8, right: 8, top: "50%", height: 6, background: RED, transformOrigin: "left", transform: `scaleX(${struck})` }} />}
    </div>
  );
};

/** A row of cause chips across the top right, each on its word. */
export const CauseTags: React.FC<{ t: number; tags: { at: number; text: string; red?: boolean }[] }> = ({ t, tags }) => (
  <>{tags.map((c, i) => <Chip key={c.text} t={t} at={c.at} text={c.text} x={1180} y={150 + i * 84} red={c.red} />)}</>
);

/** A rubber stamp over the frame (HTML), landing with a squash at `at`. */
export const StampHtml: React.FC<{ t: number; at: number; text: string; x: number; y: number; size?: number; color?: string; rot?: number }> = ({ t, at, text, x, y, size = 64, color = RED, rot = -7 }) => {
  if (t < at) return null;
  const k = sm((t - at) / 6);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg) scale(${1.8 - 0.8 * k})`, opacity: k, border: `6px solid ${color}`, color,
      fontFamily: ANTON, fontSize: size, padding: "0 20px", letterSpacing: 4, background: "rgba(16,18,20,0.85)", whiteSpace: "nowrap" }}>{text}</div>
  );
};

// ---------------------------------------------------------------- the chalkboard (flat beats)
/** The chalkboard on the site hut wall: the look's backdrop, a wooden frame, chalk dust; the camera pushes about (cx, cy). */
export const Board: React.FC<{ t: number; zoom?: number; cx?: number; cy?: number; children: React.ReactNode; html?: React.ReactNode; tag?: string; title?: string; titleY?: number; fixed?: React.ReactNode }> = ({ t, zoom = 1, cx = W / 2, cy = H / 2, children, html, tag, title, titleY = 200, fixed }) => (
  <DisasterLookProvider value={RECIPE}>
    <AbsoluteFill>
      <LookBackground />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="sb-slate" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor="#3a4043" /><stop offset="1" stopColor="#1f2224" /></radialGradient>
          <pattern id="sb-grid" width={40} height={40} patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="#eceae4" strokeOpacity={0.34} strokeWidth={5} /></pattern>
        </defs>
        <g transform={`translate(${W / 2} ${H / 2}) scale(${Math.min(1.3, zoom)}) translate(${-cx} ${-cy})`}>
          <rect x={60} y={30} width={1800} height={1020} rx={10} fill="#6b4a2c" />
          <rect x={84} y={52} width={1752} height={976} fill="url(#sb-slate)" />
          <rect x={84} y={52} width={1752} height={976} fill="url(#sb-grid)" />
          {Array.from({ length: 70 }, (_, i) => {
            const u = ((i * 7919) % 1000) / 1000, v = ((i * 104729) % 1000) / 1000, w = ((i * 1299709) % 1000) / 1000;
            return <ellipse key={`s${i}`} cx={100 + u * 1720} cy={70 + v * 940} rx={50 + 90 * w} ry={30 + 50 * u} fill={i % 3 ? "#ffffff" : "#000000"} opacity={0.05 + 0.07 * v} transform={`rotate(${w * 60 - 30} ${100 + u * 1720} ${70 + v * 940})`} />;
          })}
          <BoardSketch />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${120 + i * 210} ${80 + (i % 3) * 30} q 80 ${30 + i * 4} 170 ${-10}`} stroke="#ffffff" strokeOpacity={0.04} strokeWidth={40} fill="none" />)}
          {children}
        </g>
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 78%, rgba(8,9,10,0.55) 88%, rgba(8,9,10,0.75) 100%)" }} />
      {(title || fixed) && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          {title && <ChalkText x={170} y={titleY} t={t} at={0} text={title} size={50} color={YEL} />}
          {fixed}
        </svg>
      )}
      {html}
      {tag && <FlatTag t={t} tag={tag} at={0} />}
      <Texture t={t} />
    </AbsoluteFill>
  </DisasterLookProvider>
);

/** The half-rubbed-out sketch of the bridge left on every board (towers, chains, deck). */
const BoardSketch: React.FC = () => (
  <g opacity={0.2} stroke="#eceae4" fill="none" strokeWidth={5}>
    <line x1={140} y1={940} x2={1780} y2={940} />
    <line x1={600} y1={1000} x2={600} y2={760} /><line x1={1320} y1={1000} x2={1320} y2={760} />
    <path d="M 140 930 L 600 760 Q 960 1040 1320 760 L 1780 930" />
    {Array.from({ length: 30 }, (_, i) => <line key={i} x1={160 + i * 55} y1={940} x2={160 + i * 55} y2={i < 9 || i > 21 ? 900 : 920} />)}
  </g>
);

/** A chalk line that draws on (k 0→1). */
export const ChalkLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; color?: string; w?: number; dash?: string }> = ({ x1, y1, x2, y2, k, color = CHALK, w = 6, dash }) =>
  k <= 0 ? null : <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * clamp(k)} y2={y1 + (y2 - y1) * clamp(k)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={0.92} />;

/** Chalk text typing on (mono). */
export const ChalkText: React.FC<{ x: number; y: number; t: number; at: number; text: string; size?: number; color?: string; anchor?: "start" | "middle" | "end"; font?: string; cps?: number }> = ({ x, y, t, at, text, size = 44, color = CHALK, anchor = "start", font = MONO, cps = 3 }) => {
  const s = typed(text, t, at, cps);
  if (!s) return null;
  return <text x={x} y={y} fontFamily={font} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={font === MONO ? size * 0.06 : 0}>{s}</text>;
};

/** A chalk arrow. */
export const ChalkArrow: React.FC<{ x: number; y: number; dx: number; dy: number; color?: string; w?: number; k?: number }> = ({ x, y, dx, dy, color = CHALK, w = 10, k = 1 }) => {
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

/** A chalk stamp (SVG). */
export const Stamp: React.FC<{ x: number; y: number; t: number; at: number; text: string; color?: string; size?: number; rot?: number }> = ({ x, y, t, at, text, color = RED, size = 64, rot = -8 }) => {
  if (t < at) return null;
  const k = sm((t - at) / 6);
  const w = text.length * size * 0.58 + size * 0.8;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1.8 - 0.8 * k})`} opacity={k * 0.95}>
      <rect x={-w / 2} y={-size * 0.78} width={w} height={size * 1.4} rx={10} fill="rgba(20,22,24,0.7)" stroke={color} strokeWidth={7} />
      <text x={0} y={size * 0.33} textAnchor="middle" fontFamily={ANTON} fontSize={size} letterSpacing={size * 0.06} fill={color}>{text}</text>
    </g>
  );
};

/** The kit's honesty tag, moved right of the channel badge in the top-left corner. */
export const FlatTag: React.FC<React.ComponentProps<typeof DTag>> = (props) => (
  <div style={{ position: "absolute", inset: 0, transform: "translateX(96px)", pointerEvents: "none" }}><DTag {...props} /></div>
);

export default Overlay;
