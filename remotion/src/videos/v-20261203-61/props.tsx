// Shared pieces for "Kis state ke paas do classical dance hain?": the Sangeet Natak Akademi's eight classical dances,
// each made on screen on its state: the state paints in and a small dance stage rises on it (curtains, footlights, a
// hanging sign with the dance's name) with a dancer in that dance's pose. Keralam gets two stages. Device: the
// stage-by-stage fill-up on India's official map (flat/india.tsx). Every figure comes from params.fig.
import React from "react";
import { INK, STROKE, Txt } from "../../flat/kit";
import { IndiaMap, SeaRipples, frameOf, type StateFx } from "../../flat/india";
import { useMap } from "../../flat/map";
import data from "../../flat/data/india.json";

export type Frame = { center: [number, number]; scale: number };
const DEG = 180 / Math.PI;

/** These states framed in the frame's upper part, so the captions keep the bottom. */
export const fit = (names: string[], zoom = 1, pad = 150, lift = 260): Frame => {
  const f = frameOf(names, 1080, 1250, pad);
  const scale = f.scale * zoom;
  return { center: [f.center[0], f.center[1] - (lift / scale) * DEG], scale };
};
export const lerpF = (a: Frame, b: Frame, k: number): Frame => {
  const q = Math.max(0, Math.min(1, k));
  return { center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: Math.exp(Math.log(a.scale) + (Math.log(b.scale) - Math.log(a.scale)) * q) };
};
export const zoomF = (a: Frame, z: number, dLon = 0, dLat = 0): Frame => ({ center: [a.center[0] + dLon, a.center[1] + dLat], scale: a.scale * z });

export const TN = "Tamil Nadu", UP = "Uttar Pradesh", OD = "Odisha", MN = "Manipur", AS = "Assam", AP = "Andhra Pradesh", KL = "Kerala";
/** One strong colour per dance state, no two neighbours alike; Keralam the brightest. */
export const COL: Record<string, string> = {
  [TN]: "#f08a3c", [UP]: "#f5c542", [OD]: "#2fb3a0", [MN]: "#e8608a", [AS]: "#9b6fe0", [AP]: "#5ab0e8", [KL]: "#33d17a",
};
export const SIX = [TN, UP, OD, MN, AS, AP];

export const F = {
  tn: fit([TN], 1.4, 210, 40),
  tnClose: fit([TN], 1.55, 210, 40),
  all: fit(["India"], 1.2, 60, 60),
  allBig: fit(["India"], 1.3, 60, 40),
  south: fit([TN, AP, KL], 1.0, 150, 200),
  north: fit([UP, OD], 1.0, 140, 230),
  east: fit([MN, AS], 1.1, 160, 120),
  ap: fit([AP, TN], 1.0, 150, 230),
  kl: fit([KL], 1.0, 260, 120),
};

/** The map with these states painted (lifted a little); `cur` adds the beat's own effects on top. */
export const MapWith: React.FC<{ f: Frame; done: string[]; cur?: Record<string, StateFx>; t: number; dim?: number; children?: React.ReactNode }> = ({ f, done, cur = {}, t, dim = 0.45, children }) => {
  const states: Record<string, StateFx> = {};
  for (const s of done) states[s] = { fill: COL[s] ?? "#f5c542", lift: 0.25 };
  return (
    <IndiaMap w={1080} h={1920} frame={f} states={{ ...states, ...cur }} dim={dim} sheet="#f1e6cf">
      <SeaRipples t={t} k={0.8} />
      {children}
    </IndiaMap>
  );
};

type Feat = { type: "Feature"; properties: { name: string }; geometry: unknown };
const STATES = (data as unknown as { states: Feat[] }).states;
/** A state's middle on screen. */
export const AtState: React.FC<{ state: string; children: (x: number, y: number) => React.ReactNode }> = ({ state, children }) => {
  const { path } = useMap();
  const s = STATES.find((q) => q.properties.name === state);
  if (!s) return null;
  const [x, y] = path.centroid(s as unknown as Parameters<typeof path.centroid>[0]);
  if (!isFinite(x)) return null;
  return <>{children(x, y)}</>;
};

/** Keep a thing of width w inside the frame (clear of the right-hand buttons). */
export const clampX = (x: number, w: number) => Math.min(Math.max(x, w / 2 + 50), 1080 - 170 - w / 2);

export type DanceKind = "bharat" | "kathak" | "odissi" | "manipuri" | "sattriya" | "kuchipudi" | "kathakali" | "mohini";
const COSTUME: Record<DanceKind, [string, string]> = {
  bharat: ["#e8453c", "#ffd84a"], kathak: ["#ff7aa8", "#ffd84a"], odissi: ["#d9343f", "#ffffff"], manipuri: ["#2e9e5b", "#ffd84a"],
  sattriya: ["#ffffff", "#e8453c"], kuchipudi: ["#7b4fd6", "#ffd84a"], kathakali: ["#e8453c", "#ffffff"], mohini: ["#fffaf0", "#e6b422"],
};

/** A dancer standing at (x, y) (her feet), height about 200·s. `pose` 0..1 moves the arms into the dance's pose, `spin`
 * flares the skirt, `t` keeps her swaying. Kathakali wears a green face, a white ruff and a crown; Manipuri a stiff round
 * skirt; Bharatanatyam a pleated fan between the knees. */
export const Dancer: React.FC<{ x: number; y: number; s?: number; kind: DanceKind; pose?: number; spin?: number; t: number }> = ({ x, y, s = 1, kind, pose = 0, spin = 0, t }) => {
  const [c1, c2] = COSTUME[kind];
  const sway = Math.sin(t / 9 + x) * (4 + 6 * spin);
  const bend = kind === "odissi" ? 10 * pose : 0;
  const armA = -30 - 70 * pose + Math.sin(t / 7) * 6, armB = 200 + 60 * pose - Math.sin(t / 8) * 6;
  const arm = (a: number, len: number) => [Math.cos((a * Math.PI) / 180) * len, Math.sin((a * Math.PI) / 180) * len] as const;
  const [ax, ay] = arm(armA, 62), [bx, by] = arm(armB, 62);
  const skirtW = kind === "manipuri" ? 78 : kind === "kathakali" ? 84 : 46 + 30 * spin;
  const skin = kind === "kathakali" ? "#3cb371" : "#c98a5a";
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway * 0.4 + bend})`}>
      <ellipse cx={0} cy={4} rx={50} ry={10} fill={INK} opacity={0.3} />
      {/* legs, half-sitting */}
      <path d={`M -14 -70 L -30 -30 L -22 0 M 14 -70 L 30 -30 L 22 0`} stroke={skin} strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* skirt */}
      {kind === "manipuri" ? (
        <path d={`M -26 -110 L 26 -110 L ${skirtW} -40 L ${-skirtW} -40 Z`} fill={c1} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      ) : (
        <path d={`M -22 -112 L 22 -112 L ${skirtW} -58 Q 0 ${-48 + 10 * spin} ${-skirtW} -58 Z`} fill={c1} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      )}
      {kind === "bharat" ? <path d="M -16 -66 L 0 -30 L 16 -66 Z" fill={c2} stroke={INK} strokeWidth={4} /> : null}
      <path d={`M ${-skirtW * 0.8} -62 L ${skirtW * 0.8} -62`} stroke={c2} strokeWidth={6} />
      {/* body */}
      <path d="M -20 -168 L 20 -168 L 22 -110 L -22 -110 Z" fill={c1} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-22} y={-122} width={44} height={10} fill={c2} stroke={INK} strokeWidth={3} />
      {/* arms */}
      <path d={`M 18 -160 l ${ax} ${ay}`} stroke={skin} strokeWidth={11} strokeLinecap="round" />
      <path d={`M -18 -160 l ${bx} ${by}`} stroke={skin} strokeWidth={11} strokeLinecap="round" />
      <circle cx={18 + ax} cy={-160 + ay} r={8} fill={skin} stroke={INK} strokeWidth={3} />
      <circle cx={-18 + bx} cy={-160 + by} r={8} fill={skin} stroke={INK} strokeWidth={3} />
      {/* head */}
      {kind === "kathakali" ? (
        <g>
          <ellipse cx={0} cy={-190} rx={34} ry={14} fill="#ffffff" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={-200} r={24} fill={skin} stroke={INK} strokeWidth={5} />
          <path d="M -10 -192 Q 0 -186 10 -192" stroke="#e8453c" strokeWidth={4} fill="none" />
          <circle cx={-9} cy={-205} r={3.5} fill={INK} /><circle cx={9} cy={-205} r={3.5} fill={INK} />
          <path d="M -38 -214 Q 0 -280 38 -214 Z" fill="#e6b422" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      ) : (
        <g>
          <circle cx={0} cy={-192} r={22} fill={skin} stroke={INK} strokeWidth={5} />
          <circle cx={kind === "mohini" ? -20 : 16} cy={-206} r={12} fill={INK} />
          <circle cx={0} cy={-200} r={3} fill="#e8453c" />
          {kind === "manipuri" ? <path d="M -16 -214 L 0 -236 L 16 -214 Z" fill={c2} stroke={INK} strokeWidth={3} /> : null}
          <circle cx={-7} cy={-192} r={2.6} fill={INK} /><circle cx={7} cy={-192} r={2.6} fill={INK} />
        </g>
      )}
    </g>
  );
};

/** A small dance stage standing at (x, y) (the middle of its front edge): a platform with footlights, red curtains and a
 * hanging sign with the dance's `name` above it. `k` raises it, `lights` 0..1 glows the footlights, `flash` brightens the
 * sign, `s` scales the stage (the sign stays readable unless `sign` is false), `kind` picks the dancer. */
export const DanceStage: React.FC<{ x: number; y: number; k: number; name: string; kind: DanceKind; t: number; s?: number; pose?: number; spin?: number; lights?: number; flash?: number; sign?: boolean; signDy?: number; signSize?: number; star?: number }> = ({
  x, y, k, name, kind, t, s = 1, pose = 1, spin = 0, lights = 0.6, flash = 0, sign = true, signDy = 0, signSize = 52, star = 0,
}) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), sq = 1 + 0.12 * Math.sin(q * Math.PI);
  const W = Math.max(250, name.length * signSize * 0.62 + 70), H = signSize * 1.55;
  const sx = clampX(x, W), sy = y - 300 * s - 40 + signDy - (1 - q) * 120;
  return (
    <g opacity={Math.min(1, k * 2)}>
      <g transform={`translate(${x} ${y}) scale(${s * q} ${s * q * sq})`}>
        <ellipse cx={0} cy={12} rx={170} ry={22} fill={INK} opacity={0.32} />
        {/* back wall and curtains */}
        <rect x={-140} y={-280} width={280} height={250} fill="#3a1f3d" stroke={INK} strokeWidth={5} />
        <path d={`M -140 -280 Q -100 -160 ${-130 + Math.sin(t / 13) * 4} -30 L -140 -30 Z`} fill="#c0392b" stroke={INK} strokeWidth={4} />
        <path d={`M 140 -280 Q 100 -160 ${130 + Math.sin(t / 13) * 4} -30 L 140 -30 Z`} fill="#c0392b" stroke={INK} strokeWidth={4} />
        <path d="M -150 -290 L 150 -290 L 150 -262 Q 0 -240 -150 -262 Z" fill="#e74c3c" stroke={INK} strokeWidth={4} />
        {/* spotlight */}
        <path d="M -20 -280 L 20 -280 L 80 -30 L -80 -30 Z" fill="#fff6c8" opacity={0.18 + 0.25 * lights} />
        {/* platform */}
        <rect x={-160} y={-32} width={320} height={40} rx={6} fill="#b5733c" stroke={INK} strokeWidth={5} />
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={-125 + i * 50} cy={-12} r={7} fill={lights > 0.2 ? "#ffe07a" : "#7a6a4a"} stroke={INK} strokeWidth={2} opacity={0.6 + 0.4 * Math.abs(Math.sin(t / 5 + i))} />
        ))}
        <Dancer x={0} y={-34} s={1.05} kind={kind} pose={pose} spin={spin} t={t} />
      </g>
      {sign ? (
        <g transform={`translate(${sx} ${sy}) rotate(${Math.sin(t / 11 + x) * 2})`}>
          <line x1={-W / 3} y1={-H / 2} x2={-W / 4} y2={-H / 2 - 44} stroke={INK} strokeWidth={5} />
          <line x1={W / 3} y1={-H / 2} x2={W / 4} y2={-H / 2 - 44} stroke={INK} strokeWidth={5} />
          <rect x={-W / 2 + 7} y={-H / 2 + 9} width={W} height={H} rx={16} fill={INK} opacity={0.38} />
          <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={16} fill={flash > 0.3 ? "#ffe07a" : "#fff4dc"} stroke={INK} strokeWidth={STROKE} />
          <Txt x={0} y={2} size={signSize} fill={INK} weight={800}>{name}</Txt>
          {star > 0 ? <Star x={W / 2 - 6} y={-H / 2 - 4} r={30 * Math.min(1, star)} /> : null}
        </g>
      ) : null}
    </g>
  );
};

export const Star: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => {
  if (r <= 0) return null;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    return `${x + rr * Math.cos(a)},${y + rr * Math.sin(a)}`;
  }).join(" ");
  return <polygon points={pts} fill="#ffd84a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
};

/** A round badge at (x, y) with a big figure and a word under it; `k` drops it in. */
export const Badge: React.FC<{ x: number; y: number; k: number; value: string; word: string; t: number; glow?: number; fill?: string }> = ({ x, y, k, value, word, t, glow = 0, fill = "#ffc43d" }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), s = 0.5 + 0.5 * q + 0.12 * Math.sin(q * Math.PI);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 9) * 5}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      {glow > 0 ? <circle r={170} fill="#ffd84a" opacity={0.35 * glow} data-probe="skip" /> : null}
      <circle r={140} fill={INK} opacity={0.35} transform="translate(8 10)" />
      <circle r={140} fill={fill} stroke={INK} strokeWidth={STROKE * 1.2} />
      <circle r={118} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="12 9" opacity={0.6} />
      <Txt x={0} y={-18} size={130} fill={INK} weight={900}>{value}</Txt>
      <Txt x={0} y={78} size={46} fill={INK} weight={800}>{word}</Txt>
    </g>
  );
};

/** A map pin with a question mark at (x, y), dropping in with `k`, pulsing with `pulse`. */
export const QPin: React.FC<{ x: number; y: number; k: number; pulse?: number }> = ({ x, y, k, pulse = 0 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -140, s = 1 + 0.2 * pulse;
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${s})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={0} cy={4} rx={20} ry={7} fill={INK} opacity={0.35} />
      <path d="M 0 0 C -12 -30 -46 -52 -46 -88 A 46 46 0 1 1 46 -88 C 46 -52 12 -30 0 0 Z" fill="#ffffff" stroke={INK} strokeWidth={6} />
      <Txt x={0} y={-86} size={64} fill="#e8453c" weight={900}>?</Txt>
    </g>
  );
};

/** A spotlight cone from (x0, 0) above the frame down to (x, y), `k` its brightness. */
export const Spot: React.FC<{ x0: number; x: number; y: number; k: number; w?: number }> = ({ x0, x, y, k, w = 120 }) => {
  if (k <= 0) return null;
  return (
    <g data-probe="skip" opacity={Math.min(1, k)}>
      <path d={`M ${x0 - 18} -40 L ${x0 + 18} -40 L ${x + w} ${y} L ${x - w} ${y} Z`} fill="#fff6c8" opacity={0.32} />
      <ellipse cx={x} cy={y} rx={w} ry={w * 0.3} fill="#fff6c8" opacity={0.45} />
    </g>
  );
};

const props = { COL, SIX };
export default props;
