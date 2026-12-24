// Shared bits for v-20261224-22 (Apple's ball mouse counts flashes of light): the places (the desk under a warm lamp,
// the formica desk, the design studio bench, the drafting board, the dark studio), the camera anchors (world units: the
// kit's BallMouse at the origin, its front toward +x, the camera on the +z side), the word camera, the desk that slides
// under a still mouse (so the camera can stay close while the hand "moves" it), pulses, arrows, the two sensors' pulse
// traces, paper sheets, tags. Geometry only: no figures here.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  cue, Detector, punch, EncoderWheel, sensorAt, glow, Label3D, mat, Motes, MOUSE, mousePart, mousePt, sensorOpen, Stage3D, TECH, wordCamera, xray,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const q = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;
/** A value through keyframes [frame, value] (eased between them, held outside). */
export function keys(f: number, ks: [number, number][], e = Easing.inOut(Easing.cubic)): number {
  if (f <= ks[0]![0]) return ks[0]![1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, v1] = ks[i]!, [f0, v0] = ks[i - 1]!;
    if (f <= f1) return v0 + (v1 - v0) * e((f - f0) / Math.max(1, f1 - f0));
  }
  return ks[ks.length - 1]![1];
}

const w = (n: string): V3 => { const p = mousePart(n); return mousePt(p[0], p[1], p[2]); };
export const W = {
  wheelX: w("wheelX"), beamX: w("beamX"), sensorX: w("sensorX"), ball: w("ball"), wheelZ: w("wheelZ"), idler: w("idler"),
  shaftX: w("shaftX"), shaftZ: w("shaftZ"),
};

/** The hook's travel speed (mm a frame): slow enough that each slot's flash reads (about one every three frames). */
export const CREEP = 0.17;

/** On the desk: the mouse at the origin (still: the desk slides under it). */
export const DESK: Record<string, CamAnchor> = {
  /** the slotted wheel and its detector through the see-through shell, from above the near side */
  wheel: { look: [W.beamX[0], W.beamX[1] - 0.06, W.beamX[2]], dir: [0.35, 0.6, 1], d: 4.6 },
  sensor: { look: [W.sensorX[0], W.sensorX[1], W.sensorX[2]], dir: [0.3, 0.45, 1], d: 4.2 },
  ball: { look: [W.ball[0], W.ball[1] + 0.05, W.ball[2] + 0.1], dir: [0.4, 0.85, 0.7], d: 6.2 },
  mouse: { look: [0.1, 0.6, 0], dir: [0.75, 0.6, 1], d: 12 },
  /** the cord running off toward the screen */
  cable: { look: [2.6, 0.4, -0.3], dir: [0.45, 0.6, 1], d: 14 },
  /** the screen behind the mouse */
  screen: { look: [5.5, 4.2, -7], dir: [0.06, 0.12, 1], d: 19 },
  cursor: { look: [5.5, 4.4, -7], dir: [0.06, 0.12, 1], d: 17 },
  /** mouse in front, screen behind */
  desk: { look: [2.6, 2.4, -3.2], dir: [0.22, 0.35, 1], d: 27 },
  aftermath: { look: [0.1, 0.6, 0], dir: [0.75, 0.6, 1], d: 12 },
  /** the hook's opening: the hand on the mouse, 3/4 from the front right, the whole mouse and the hand in frame */
  /** the run, eased in toward the screen (the cursor and its arrows bigger) */
  runIn: { look: [3.4, 2.6, -4.2], dir: [-0.45, 0.4, 1], d: 11 },
  /** a little wider than the hook's opening: the loop pushes from here onto it */
  heroWide: { look: [-0.6, 0.7, 0.1], dir: [0.8, 0.85, 1], d: 12 },
  hero: { look: [-0.45, 0.72, 0.1], dir: [0.8, 0.85, 1], d: 10.2 },
  /** ball, shaft, slotted wheel and detector all together (the chain the line names), from above the near side */
  chain: { look: [0.05, 0.5, 0.42], dir: [0.42, 0.75, 1], d: 7.6 },
  /** from behind the mouse: the mouse and hand big in front, the cord running back to the screen */
  run: { look: [2.2, 1.5, -2.6], dir: [-0.5, 0.5, 1], d: 13.5 },
};
/** The desk's laminate tint: a cool grey formica, so the beige mouse and the hand stand out on it. */
export const DESK_TINT = "#5f6773";
/** Where the screen stands (world) and its scale. */
export const SCREEN_AT: V3 = [5.5, 0, -7];
/** The cord from the mouse's front to the back of the screen (world points; the count beat draws it, pulses ride it). */
export const CORD: V3[] = [[2.62, 0.33, 0], [3.1, 0.12, 0.1], [4.2, 0.07, -0.4], [5.2, 0.07, -2.2], [5.6, 0.07, -4.6], [5.6, 0.3, -6.2]];
/** A point on the screen (0..1 across, 0..1 down) in world units. */
export function onScreen(u: number, v: number, sp: (u: number, v: number) => V3): V3 {
  const p = sp(u, v);
  return [SCREEN_AT[0] + p[0] * MOUSE.S * SCREEN_S, SCREEN_AT[1] + p[1] * MOUSE.S * SCREEN_S, SCREEN_AT[2] + p[2] * MOUSE.S * SCREEN_S];
}
export const SCREEN_S = 0.6;

/** On the design bench: Apple's see-through mouse at -x, the earlier mouse at +x. */
export const APPLE_AT: V3 = [-4.2, 0, 0.4];
export const OLD_AT: V3 = [3.4, 0, -0.2];
export const BENCH: Record<string, CamAnchor> = {
  apple: { look: [APPLE_AT[0] + 0.3, 0.7, APPLE_AT[2] + 0.5], dir: [0.5, 0.55, 1], d: 10 },
  old: { look: [OLD_AT[0] + 0.4, 0.8, OLD_AT[2]], dir: [0.45, 0.5, 1], d: 8.5 },
  tag: { look: [OLD_AT[0] + 3.4, 1.2, OLD_AT[2] + 0.6], dir: [0.3, 0.3, 1], d: 7 },
};
/** The formica desk: the earlier mouse cut open at the origin. */
export const FORM: Record<string, CamAnchor> = {
  crumbs: { look: [-0.2, 0.4, 0.6], dir: [0.55, 0.55, 1], d: 7.5 },
  old: { look: [0.9, 0.7, 0], dir: [0.7, 0.55, 1], d: 12 },
  brushes: { look: [0.96 + 1.8, 1.0, -0.52], dir: [0.35, 0.95, -0.75], d: 7 },
};
/** The drafting board: the spec sheet standing at SHEET_AT, facing +z. */
export const SHEET_AT: V3 = [0, 4.6, -1];
export const SHEET = { w: 6, h: 8 } as const;
export const BOARD: Record<string, CamAnchor> = {
  sheet: { look: [SHEET_AT[0], SHEET_AT[1] - 0.3, SHEET_AT[2]], dir: [0.1, 0.14, 1], d: 17.5 },
  tag: { look: [SHEET_AT[0] + 1.3, SHEET_AT[1] - 1.25, SHEET_AT[2] + 0.4], dir: [0.12, 0.1, 1], d: 15 },
  /** the answer box at the foot of the sheet: the ball rolling under the question */
  box: { look: [SHEET_AT[0], SHEET_AT[1] - 2.4, SHEET_AT[2] + 0.3], dir: [0.15, 0.18, 1], d: 9 },
};
/** The studio bench: the works with the shell lifted off. */
export const WORKS: Record<string, CamAnchor> = {
  mouse: { look: [0, 0.9, 0], dir: [0.7, 0.65, 1], d: 8.5 },
  ball: { look: [W.ball[0], W.ball[1], W.ball[2]], dir: [0.5, 0.75, 1], d: 4.6 },
  shafts: { look: [W.ball[0] + 0.15, W.ball[1], W.ball[2] - 0.15], dir: [0.55, 0.9, 0.8], d: 7.4 },
  /** top-down */
  top: { look: [-0.35, 0.44, 0.05], dir: [0.06, 1, 0.3], d: 7.2 },
  shafty: { look: [-0.2, 0.44, 0.05], dir: [0.1, 1, 0.35], d: 6.6 },
  wheels: { look: [-0.35, 0.5, 0.1], dir: [0.3, 1, 0.55], d: 5.2 },
  detector: { look: [W.beamX[0], W.beamX[1], W.beamX[2]], dir: [0.3, 0.7, 1], d: 4.6 },
};
/** The detector block alone, big, in the dark studio (DET.s world units per mm, its wheel's centre at DET.at). */
export const DET = { s: 0.25, at: [0, 2.2, 0] as V3 };
export const dpt = (x: number, y: number, z = 0): V3 => [DET.at[0] + x * DET.s, DET.at[1] + y * DET.s, DET.at[2] + z * DET.s];
const BY = MOUSE.beamAt * MOUSE.wheelR;
/** the old contact disk beside it in the payoff (world), and its scale (world units per mm) */
export const DISK_AT: V3 = [3.6, 2.4, 0];
export const DISK_S = 0.17;
export const STUDIO: Record<string, CamAnchor> = {
  wheel: { look: dpt(0, 2.4, 0), dir: [0.85, 0.35, 0.75], d: 12 },
  slots: { look: dpt(0, BY, 0.5), dir: [0.22, 0.16, 1], d: 10 },
  sensors: { look: dpt(0, BY - 0.5, 2), dir: [0.2, 0.14, 1], d: 12 },
  sensor: { look: dpt(0, BY - 0.5, 2), dir: [0.2, 0.14, 1], d: 8.5 },
  traces: { look: dpt(0, -0.5, 0), dir: [0.2, 0.15, 1], d: 11 },
  pair: { look: [1.8, 2.3, 0], dir: [0.06, 0.16, 1], d: 19 },
};

/** params.camera → Camera3D keys (the kit's word camera); moves glide up to GLIDE frames, the last lands in the beat. */
export const GLIDE = 34;
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor>): CamKey[] {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ks = wordCamera(p.beat.events, cams, anchors);
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!, prev = ks[i - 1]!;
    if (k.cut || !k.ease || prev.f >= k.f) continue;
    const nextF = ks[i + 1]?.f ?? p.beat.frames;
    k.f = Math.max(k.f, Math.min(prev.f + GLIDE, nextF - 2, p.beat.frames - 3));
  }
  return ks;
}

const WARM_BACK = { top: "#2a2117", bottom: "#0b0907", glow: "rgba(255,196,130,0.12)" };
const STUDIO_BACK = { top: "#121a30", bottom: "#03050a", glow: "rgba(56,225,255,0.06)" };

/** A desk under a warm lamp at night (the formica top is the kit's FormicaDesk, placed by the beat). */
export const DeskStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number; shadow?: number; light?: number; bloom?: number }> = ({ f, overlay, children, dof = 0.45, shadow = 7, light = 0.9, bloom = 0.7 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={WARM_BACK} floor={false} shadowBox={shadow} bloom={bloom} dof={dof} blur={0.7} light={light} keyFrom={[4, 9, 5]} rim="#ffd2a0" overlay={overlay} threshold={0.9}>
      <hemisphereLight args={["#ffe9cc", "#2a2219", 0.5 * light / 0.9]} />
      <pointLight position={[-3, 6, 4]} intensity={18 * light / 0.9} distance={22} color="#ffd8a8" />
      <pointLight position={[5, 3, 6]} intensity={14 * light / 0.9} distance={18} color="#9fd0ff" />
      {children}
    </Stage3D>
  </Freeze>
);

/** The dark studio (reflective floor, cool fill, warm kicker, motes). */
export const StudioStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number; motes?: V3; floor?: boolean }> = ({ f, overlay, children, dof = 0.4, motes = [0, 2, 0], floor = true }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={STUDIO_BACK} floor={floor ? { y: 0, reflect: true, grid: true } : false} shadowBox={8} bloom={0.8} dof={dof} blur={0.7} light={1} threshold={0.88} overlay={overlay}>
      <directionalLight position={[4, 9, 6]} intensity={2.4} color="#eef2ff" castShadow />
      <pointLight position={[-4, 5, 5]} intensity={26} distance={20} color="#5fd2ff" />
      <pointLight position={[5, 3, 4]} intensity={20} distance={18} color="#ffc08a" />
      <hemisphereLight args={["#6b7ca6", "#121316", 0.5]} />
      <Motes f={f} spec={{ c: motes, r0: 2.5, r1: 7, size: 0.03, n: 80, color: "#7fb8ff" }} />
      {children}
    </Stage3D>
  </Freeze>
);

/** A glowing arrow from `at` along `dir` (any 3D direction), `len` long, drawn on by `k`. */
export const Arrow3: React.FC<{ at: V3; dir: V3; len?: number; k: number; color?: string; r?: number }> = ({ at, dir, len = 1, k, color = TECH.amber, r = 0.05 }) => {
  if (k <= 0.02) return null;
  const l = Math.hypot(...dir) || 1;
  const L = len * Math.min(1, k);
  const quat = (() => {
    // rotation taking +y to dir
    const [x, y, z] = [dir[0] / l, dir[1] / l, dir[2] / l];
    const ax = [z, 0, -x], s = Math.hypot(ax[0]!, ax[2]!);
    const ang = Math.acos(Math.max(-1, Math.min(1, y)));
    if (s < 1e-6) return y > 0 ? [0, 0, 0, 1] : [1, 0, 0, 0];
    const h = Math.sin(ang / 2);
    return [(ax[0]! / s) * h, 0, (ax[2]! / s) * h, Math.cos(ang / 2)];
  })() as [number, number, number, number];
  const g = glow(color, 0.95);
  return (
    <group position={at} quaternion={quat}>
      <mesh position={[0, L / 2, 0]} material={g} userData={{ noClip: true }}><cylinderGeometry args={[r, r, L, 10]} /></mesh>
      <mesh position={[0, L + r * 2.2, 0]} material={g} userData={{ noClip: true }}><coneGeometry args={[r * 2.6, r * 5, 14]} /></mesh>
    </group>
  );
};

/** A big question mark over a point (a Label3D with one glyph). */
export const Ask: React.FC<{ at: V3; start: number; end?: number; px?: number; color?: string }> = ({ at, start, end, px = 120, color = TECH.amber }) => (
  <Label3D at={at} offset={[0, 0.05, 0]} text="?" start={start} end={end} px={px} color={color} align="center" />
);

/** A red cross (two glow bars) at `at`, facing +z, `s` across, drawn on by `k`. */
export const Cross: React.FC<{ at: V3; s: number; k: number; color?: string }> = ({ at, s, k, color = "#ff3b30" }) => {
  if (k <= 0.02) return null;
  const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1);
  const g = glow(color, 0.95);
  return (
    <group position={at}>
      <mesh rotation-z={Math.PI / 4} scale={[1, a, 1]} material={g} userData={{ noClip: true }}><boxGeometry args={[s * 0.09, s * 1.3, s * 0.02]} /></mesh>
      {b > 0 && <mesh rotation-z={-Math.PI / 4} scale={[1, b, 1]} material={g} userData={{ noClip: true }}><boxGeometry args={[s * 0.09, s * 1.3, s * 0.02]} /></mesh>}
    </group>
  );
};

/** Glowing pulses running along a list of points (world), one every `every` frames from `from`, `speed` points a frame. */
export const Pulses: React.FC<{ path: V3[]; f: number; from: number; to?: number; every?: number; speed?: number; color?: string; r?: number }> = ({
  path, f, from, to = 1e9, every = 6, speed = 0.9, color = MOUSE.colors.litA, r = 0.09,
}) => {
  if (f < from || path.length < 2) return null;
  const n = path.length - 1;
  const out: React.ReactNode[] = [];
  for (let s = from; s <= Math.min(f, to); s += every) {
    const u = (f - s) * speed;
    if (u > n) continue;
    const i = Math.floor(u), t = u - i;
    const a = path[i]!, b = path[Math.min(n, i + 1)]!;
    out.push(<mesh key={s} position={[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]} material={glow(color, 1)} userData={{ noClip: true }}><sphereGeometry args={[r, 12, 8]} /></mesh>);
  }
  return <>{out}</>;
};

/** The two sensors' signals as two square-wave traces (2D, over the stage): the last `span` frames of each, the newest
 * at the right; `angleAt(t)` the wheel's angle at frame t. `lead` 0/1 rings the trace that flashed first. */
export const Traces: React.FC<{ f: number; angleAt: (t: number) => number; from: number; k: number; y?: number; span?: number; lead?: number; leadK?: number }> = ({
  f, angleAt, from, k, y = 1080, span = 70, lead = 0, leadK = 0,
}) => {
  if (k <= 0.02) return null;
  const x0 = 150, x1 = 880, hRow = 90, gap = 60;
  const rows = ([0, 1] as const).map((wch) => {
    const pts: string[] = [];
    for (let t = Math.max(from, f - span); t <= f; t++) {
      const v = sensorOpen(angleAt(t), wch);
      const x = x1 - ((f - t) / span) * (x1 - x0);
      const yy = y + wch * (hRow + gap) + (v ? 0 : hRow);
      pts.push(`${x.toFixed(1)},${yy}`);
    }
    return pts.join(" ");
  });
  const cols = [MOUSE.colors.litA, MOUSE.colors.litB];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, opacity: k }}>
      <rect x={100} y={y - 50} width={830} height={2 * hRow + gap + 100} rx={28} fill="rgba(8,11,22,0.72)" stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
      {([0, 1] as const).map((wch) => (
        <g key={wch}>
          <polyline points={rows[wch]} fill="none" stroke={cols[wch]} strokeWidth={9} strokeLinejoin="miter" style={{ filter: `drop-shadow(0 0 8px ${cols[wch]})` }} />
          <circle cx={x1 + 20} cy={y + wch * (hRow + gap) + hRow / 2} r={14} fill={cols[wch]} />
          {leadK > 0.02 && lead === wch && <rect x={x0 - 30} y={y + wch * (hRow + gap) - 22} width={x1 - x0 + 90} height={hRow + 44} rx={20} fill="none" stroke={cols[wch]} strokeWidth={6} opacity={leadK} />}
        </g>
      ))}
    </svg>
  );
};

const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    {text}
  </div>
);
export const RecTag: React.FC = () => <Tag text="3D RECREATION" />;
export const IllTag: React.FC = () => <Tag text="ILLUSTRATION" />;

/** A plain bench top (world, surface at y = 0): dark oiled wood. */
export const BenchTop: React.FC<{ size?: [number, number]; color?: string }> = ({ size = [40, 24], color = "#4a3424" }) => (
  <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} material={mat("clay", color, { roughness: 0.6 })} receiveShadow><planeGeometry args={size} /></mesh>
);

/** A see-through ring round a part (an x-ray halo sphere), `k` 0..1. */
export const Ring: React.FC<{ at: V3; r: number; k: number; color?: string }> = ({ at, r, k, color = TECH.amber }) =>
  k > 0.04 ? <mesh position={at} material={xray(color, q(k) * 1.5)} userData={{ noClip: true }}><sphereGeometry args={[r, 24, 16]} /></mesh> : null;

export { BY };

/** A strip of tick marks that fills as flashes come (no numerals): `n` ticks lit of `max`, laid along `dir` from `at`. */
export const TickStrip: React.FC<{ at: V3; n: number; max?: number; step?: number; color?: string; h?: number; k?: number }> = ({ at, n, max = 24, step = 0.07, color = MOUSE.colors.litA, h = 0.16, k = 1 }) => {
  if (k <= 0.02) return null;
  const lit = Math.min(max, Math.floor(n));
  return (
    <group position={at}>
      <mesh position={[(max * step) / 2 - step / 2, 0, -0.01]} material={mat("white", "#0b0f1c", { transparent: true, opacity: 0.7 * k })}><boxGeometry args={[max * step + 0.08, h + 0.1, 0.01]} /></mesh>
      {Array.from({ length: max }, (_, i) => (
        <mesh key={i} position={[i * step, 0, 0]} material={i < lit ? glow(color, i === lit - 1 ? 1 : 0.7) : mat("white", "#2a3146")} userData={{ noClip: true }}>
          <boxGeometry args={[step * 0.45, h, 0.012]} />
        </mesh>
      ))}
    </group>
  );
};

/** The hook's travel (mm) at frame f; the loop ends where the hook starts (HOOK0). */
export const HOOK0 = 40;
export const hookTravel = (f: number) => HOOK0 + CREEP * f;

/** The big detector block in the studio: the wheel on a stub of its shaft, the block round its top edge (mm frame
 * scaled by DET.s at DET.at). */
export const BigDetector: React.FC<{ angle: number; beam?: number; see?: number; hiA?: number; hiB?: number; hiWheel?: number; f?: number; hit?: number | number[]; flare?: number }> = ({ angle, beam = 1, see = 0.8, hiA = 0, hiB = 0, hiWheel = 0, f = 0, hit, flare = 0 }) => (
  <group position={DET.at} scale={DET.s * (1 + 0.02 * punch(f, hit))}>
    <EncoderWheel angle={angle} hi={hiWheel} />
    <mesh rotation-x={Math.PI / 2} position={[0, 0, -4]} material={mat("brushed", "#b9bec6")} castShadow><cylinderGeometry args={[0.9, 0.9, 9, 16]} /></mesh>
    <Detector angle={angle} beam={beam} see={see} hiA={hiA} hiB={hiB} flare={flare} />
    {/* the block's foot and a strip of the board it stands on */}
    <mesh position={[0, -MOUSE.ballR + 4.4, 0]} material={mat("pcb", "#1f5a3a")} receiveShadow castShadow><boxGeometry args={[14, 1.2, 12]} /></mesh>
  </group>
);
/** Where sensor 0 / 1 of the big detector is (world). */
export const bigSensor = (wch: 0 | 1): V3 => { const s = sensorAt(wch); return dpt(s[0], s[1], s[2]); };
/** The wheel's angle through a beat from a speed function (radians a frame), summed from frame 0. */
export function angleFrom(speed: (t: number) => number, a0 = 0): (t: number) => number {
  const memo: number[] = [a0];
  return (t: number) => {
    const n = Math.max(0, Math.floor(t));
    for (let i = memo.length; i <= n; i++) memo[i] = memo[i - 1]! + speed(i - 1);
    return memo[n]!;
  };
}

export default DESK;

/** The screen the mouse drives, as an inset card (2D, top left, under the logo): a beige early Apple screen with a grey
 * desktop and its arrow cursor, a left-right direction arrow under the cursor and a big "?" over it (the open question
 * until the sensors beat). `steps` moves the cursor right one step per flash; `k` fades the card, `ask` the "?". */
export const ScreenInset: React.FC<{ steps: number; k?: number; ask?: number; pulse?: number }> = ({ steps, k = 1, ask = 1, pulse = 0 }) => {
  if (k <= 0.02) return null;
  const x0 = 60, y0 = 240, wv = 420, hv = 330;
  const sx = x0 + 36, sy = y0 + 34, sw = wv - 72, shh = hv - 96;
  const cx = sx + 60 + ((steps * 9) % (sw - 120)), cy = sy + shh * 0.62;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, opacity: k }}>
      <rect x={x0} y={y0} width={wv} height={hv} rx={34} fill="#d9cdb1" stroke="rgba(0,0,0,0.35)" strokeWidth={4} />
      <rect x={sx - 10} y={sy - 10} width={sw + 20} height={shh + 20} rx={14} fill="#141518" />
      <rect x={sx} y={sy} width={sw} height={shh} rx={8} fill="#9a9ca0" />
      <rect x={sx} y={sy} width={sw} height={22} fill="#f4f4f0" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={sx + 16 + i * 62} y={sy + 7} width={40} height={8} fill="#3a3a3a" />)}
      {/* the left-right direction arrow under the cursor */}
      <g stroke="#ffb340" strokeWidth={9} strokeLinecap="round" fill="none" style={{ filter: "drop-shadow(0 0 6px #ffb340)" }}>
        <line x1={sx + 40} y1={cy + 52} x2={sx + sw - 40} y2={cy + 52} />
        <polyline points={`${sx + 66},${cy + 32} ${sx + 40},${cy + 52} ${sx + 66},${cy + 72}`} />
        <polyline points={`${sx + sw - 66},${cy + 32} ${sx + sw - 40},${cy + 52} ${sx + sw - 66},${cy + 72}`} />
      </g>
      {/* the arrow cursor */}
      <path d={`M ${cx} ${cy - 40} l 0 44 l 11 -11 l 9 20 l 8 -4 l -9 -19 l 15 0 z`} fill="#0b0b0c" stroke="#fff" strokeWidth={3} transform={`scale(1)`} style={{ filter: pulse > 0.05 ? `drop-shadow(0 0 ${10 * pulse}px #ffd36b)` : undefined }} />
      {ask > 0.02 && <text x={sx + sw / 2} y={cy - 6} textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight={800} fontSize={120} fill="#ffb340" opacity={ask} style={{ filter: "drop-shadow(0 0 10px rgba(255,179,64,0.8))" }}>?</text>}
    </svg>
  );
};
