// Shared bits for v-20261223-22 (SawStop: the blade stops when skin touches it, and its own spin drags it under the
// table): the woodshop and the dark studio, the camera anchors (metres, the saw from the kit's TableSaw at the origin,
// the operator at +x, the camera on the -z side so the fence stands behind the blade), the word camera, the hot dog's
// path, spin arrows, the signal arc, a ghost hand, a stopwatch, sawdust, arrows, the question mark and the tags.
// Geometry only: no figures here.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  bladeCentre, brushedAluminium, chrome, cue, glow, Label3D, mat, Motes, plastic, rnd, SAW, Stage3D, steel, TECH, Workshop, wordCamera, xray,
  type CamAnchor, type CamKey, type V3, type WordCam,
} from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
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

/** the table surface and the hot dog's line: it lies across the blade (along z) and slides in along -x */
export const TOP = SAW.top;
/** the hot dog's x when it touches the front teeth (raised blade), and where it starts */
export const TOUCH_X = 0.124, START_X = 0.36;
export const HOTDOG_Y = TOP;

/** Anchors on the saw in the woodshop (the camera on the -z side, a little in front). */
export const SHOP: Record<string, CamAnchor> = {
  blade: { look: [0.03, 0.89, 0], dir: [0.5, 0.35, -1], d: 1.3 },
  slot: { look: [0.01, 0.868, 0], dir: [0.4, 0.55, -1], d: 1.25 },
  teeth: { look: [0.1, 0.885, 0], dir: [0.6, 0.2, -1], d: 1.0 },
  contact: { look: [0.12, 0.882, 0], dir: [0.45, 0.25, -1], d: 0.9 },
  front: { look: [0.16, 0.78, -0.02], dir: [1, 0.3, -0.75], d: 1.45 },
  meter: { look: [...SAW.gauge] as V3, dir: [1, 0.15, -0.3], d: 0.6 },
  box: { look: [-0.13, 0.79, 0], dir: [0.35, 0.35, -1], d: 1.05 },
  table: { look: [0.0, 0.9, 0.06], dir: [0.45, 0.45, -1], d: 1.35 },
  /** the board or hot dog meeting the blade, the blade big */
  cut: { look: [0.07, 0.89, 0], dir: [0.5, 0.35, -1], d: 0.95 },
  watch: { look: [-0.05, 0.97, 0.2], dir: [0.3, 0.25, -1], d: 0.8 },
  saw: { look: [0.05, 0.6, 0.05], dir: [0.6, 0.35, -1], d: 1.5 },
  /** the table top after the stop: the spent cartridge, the nicked hot dog and the chewed blade on the wing */
  aftermath: { look: [0.12, SAW.top + 0.02, 0.2], dir: [0.5, 0.75, -1], d: 1.05 },
};

/** Anchors in the side-on cutaway (the camera on +z, the cabinet seen through). */
export const SIDE: Record<string, CamAnchor> = {
  /** the whole mechanism side-on: blade, arm, pivot and brake in one calm frame */
  mech: { look: [-0.03, 0.72, 0], dir: [0.12, 0.08, 1], d: 1.2 },
  /** the brake from a little below, so the x-ray table top stays out of the frame's middle */
  brakeLow: { look: [-0.12, 0.76, 0], dir: [0.15, -0.12, 1], d: 0.95 },
  /** from the motor side (-z): the arm and the spring-held bracket under it are in front of the blade */
  latchB: { look: [0.05, 0.74, -0.04], dir: [-0.15, 0.1, -1], d: 0.95 },
  slotB: { look: [0.0, 0.8, 0], dir: [-0.12, -0.04, -1], d: 1.05 },
  cabinetB: { look: [0.0, 0.66, 0], dir: [-0.14, 0.14, -1], d: 1.2 },
  cabinet: { look: [0, 0.6, 0], dir: [0.12, 0.14, 1], d: 1.05 },
  brake: { look: [-0.13, 0.77, 0], dir: [0.12, 0.1, 1], d: 1.0 },
  arm: { look: [0.04, 0.75, 0], dir: [0.08, 0.12, 1], d: 1.25 },
  slot: { look: [0.0, 0.8, 0], dir: [0.1, -0.08, 1], d: 1.1 },
};

/** The cartridge big in the studio: scale and where it stands (the blade's centre CART_DIST × S along +x). */
export const CS = { s: 6, at: [-0.5, 1.0, 0] as V3 };
/** a point in the cartridge's own frame (metres, as BrakeCartridge) → the studio */
export const cpt = (x: number, y: number, z = 0): V3 => [CS.at[0] + x * CS.s, CS.at[1] + y * CS.s, CS.at[2] + z * CS.s];
export const CART: Record<string, CamAnchor> = {
  box: { look: cpt(0.05, 0, 0), dir: [0.12, 0.25, 1], d: 1.9 },
  spring: { look: cpt(-0.018, 0.008, 0.005), dir: [0.12, 0.22, 1], d: 1.5 },
  wire: { look: cpt(-0.012, 0.024, 0.004), dir: [0.12, 0.3, 1], d: 1.4 },
  block: { look: cpt(0.03, 0.005, 0), dir: [0.2, 0.25, 1], d: 1.5 },
  teeth: { look: cpt(0.055, 0.0, 0), dir: [0.3, 0.2, 1], d: 1.15 },
};

/** params.camera → Camera3D keys: the kit's word camera (moves on the word, lands within 0.8 s, parks). The last move
 * lands inside the beat. */
/** Frames a framing change glides over (1.3 s). */
export const GLIDE = 40;
/** The animator's camera per beat (the same as script.json's params.camera; read here too so the beat follows it before
 * the timeline is rebuilt). */
export const CAMS: Record<string, WordCam[]> = {"itself": [{"sec": 0, "size": "close", "on": "blade"}, {"at": "under", "size": "medium", "on": "slot"}], "stop": [{"sec": 0, "size": "medium", "on": "blade"}, {"at": "milliseconds", "size": "close", "on": "watch"}, {"at": "teeth", "size": "medium", "on": "blade"}], "loop": [{"sec": 0, "size": "medium", "on": "aftermath"}, {"at": "fit", "size": "medium", "on": "box"}, {"at": "next", "size": "close", "on": "blade"}], "wood": [{"sec": 0, "size": "medium", "on": "cut"}, {"at": "drops", "size": "medium", "on": "front"}, {"at": "box", "size": "medium", "on": "box"}], "spin": [{"sec": 0, "size": "medium", "on": "mech"}, {"at": "stuck", "size": "medium", "on": "brakeLow"}, {"at": "axle", "size": "medium", "on": "mech"}], "payoff": [{"sec": 0, "size": "close", "on": "latchB"}, {"at": "drops", "size": "medium", "on": "slotB"}, {"at": "table", "size": "medium", "on": "cabinetB"}], "fire": [{"sec": 0, "size": "medium", "on": "wire"}, {"at": "fires", "size": "medium", "on": "block"}, {"at": "teeth", "size": "close", "on": "teeth"}], "signal": [{"sec": 0, "size": "medium", "on": "cut"}, {"at": "hot", "size": "close", "on": "contact"}], "spring": [{"sec": 0, "size": "medium", "on": "box"}, {"at": "spring", "size": "close", "on": "spring"}, {"at": "thin", "size": "close", "on": "wire"}]};

export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor>): CamKey[] {
  const cams = (CAMS[p.beat.id] ?? (p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ks = wordCamera(p.beat.events, cams, anchors);
  // each glide takes a little longer than the kit's 0.8 s (up to GLIDE frames, never past the next word), so a big
  // change of framing eases across instead of jumping (owner: "jerk screen moves")
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!, prev = ks[i - 1]!;
    if (k.cut || !k.ease || prev.f >= k.f) continue;
    const nextF = ks[i + 1]?.f ?? p.beat.frames;
    k.f = Math.max(k.f, Math.min(prev.f + GLIDE, nextF - 2, p.beat.frames - 3));
  }
  const last = ks[ks.length - 1];
  if (last && last.f > p.beat.frames - 3 && ks.length > 1) last.f = Math.max(ks[ks.length - 2]!.f + 6, p.beat.frames - 3);
  return ks;
}

const SHOP_BACK = { top: "#2b241c", bottom: "#0c0a08", glow: "rgba(255,190,120,0.10)" };
const STUDIO_BACK = { top: "#121a30", bottom: "#03050a", glow: "rgba(56,225,255,0.06)" };

/** The woodshop round the saw (the kit's Workshop turned so its pegboard wall stands behind the saw from our side). */
export const ShopStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number }> = ({ f, overlay, children, dof = 0.5 }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={SHOP_BACK} floor={false} shadowBox={2.4} bloom={0.6} dof={dof} blur={0.8} light={0.85} keyFrom={[2.5, 5, -3]} rim="#ffd2a0" overlay={overlay}>
      <hemisphereLight args={["#ffe9cc", "#2a2219", 0.45]} />
      <pointLight position={[0.6, 1.6, -1.2]} intensity={2.2} distance={4} color="#ffd8a8" />
      <Workshop f={f} rotation-y={Math.PI} />
      {children}
    </Stage3D>
  </Freeze>
);

/** The dark studio (reflective floor, cool fill, warm kicker, motes). */
export const StudioStage: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number; motes?: V3 }> = ({ f, overlay, children, dof = 0.45, motes = [0, 1, 0] }) => (
  <Freeze frame={f}>
    <Stage3D backdrop={STUDIO_BACK} floor={{ y: 0, reflect: true, grid: true }} shadowBox={1.8} bloom={0.75} dof={dof} blur={0.7} light={1} threshold={0.9} overlay={overlay}>
      <directionalLight position={[2, 4, 3]} intensity={2.2} color="#eef2ff" castShadow />
      <pointLight position={[-1.5, 2, 2]} intensity={6} distance={8} color="#5fd2ff" />
      <pointLight position={[2, 1.2, 1.5]} intensity={5} distance={7} color="#ffc08a" />
      <hemisphereLight args={["#6b7ca6", "#121316", 0.5]} />
      <Motes f={f} spec={{ c: motes, r0: 1.2, r1: 3.2, size: 0.012, n: 90, color: "#7fb8ff" }} />
      {children}
    </Stage3D>
  </Freeze>
);

/** Spin arrows: three glowing arcs with heads racing round a centre in the x-y plane (clockwise seen from +z, the blade's
 * way). `k` brings them in, `speed` turns per frame, `bright` 0..1, `side` puts them on the +z or -z face. */
export const SpinArrows: React.FC<{ c: V3; r: number; f: number; k: number; speed?: number; bright?: number; side?: 1 | -1; color?: string }> = ({
  c, r, f, k, speed = 0.06, bright = 0.7, side = -1, color = TECH.cyan,
}) => {
  if (k <= 0.02) return null;
  const arc = 1.3 * k;
  const g = glow(color, q(0.45 + 0.55 * bright));
  return (
    <group position={[c[0], c[1], c[2] + side * 0.012]} rotation-z={-f * speed}>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation-z={(i * Math.PI * 2) / 3}>
          <mesh material={g} userData={{ noClip: true }}><torusGeometry args={[r, r * 0.035, 8, 40, arc]} /></mesh>
          {/* the head at the arc's leading (clockwise) end, i.e. its start */}
          <mesh position={[r, 0, 0]} rotation-z={Math.PI} material={g} userData={{ noClip: true }}><coneGeometry args={[r * 0.1, r * 0.22, 12]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** The signal sweeping round the blade's rim: an arc growing from the top over `k` 0..1 (then the Blade's own ring). */
export const SignalArc: React.FC<{ c: V3; k: number; side?: 1 | -1 }> = ({ c, k, side = -1 }) => {
  if (k <= 0.02 || k >= 0.999) return null;
  return (
    <mesh position={[c[0], c[1], c[2] + side * 0.003]} rotation-y={side < 0 ? Math.PI : 0} rotation-z={Math.PI / 2 - Math.PI * 2 * k} material={glow("#3d9bff", 1)} userData={{ noClip: true }}>
      <ringGeometry args={[0.114, 0.133, 96, 1, 0, Math.PI * 2 * k]} />
    </mesh>
  );
};

/** A ghost hand (a see-through outline, never a real one), palm down, fingers toward -x; `k` fades it, `flex` curls the
 * fingers. About life size. */
export const GhostHand: React.FC<{ at: V3; k: number; flex?: number; rot?: number }> = ({ at, k, flex = 0, rot = 0 }) => {
  if (k <= 0.02) return null;
  const m = xray("#bfe8ff", q(0.4 + 0.6 * k));
  const fingers: [number, number][] = [[-0.03, 0.075], [-0.01, 0.083], [0.01, 0.078], [0.029, 0.064]];
  return (
    <group position={at} rotation-y={rot}>
      <mesh material={m} scale={[1, 0.32, 1]} userData={{ noClip: true }}><sphereGeometry args={[0.05, 20, 14]} /></mesh>
      {fingers.map(([z, len], i) => (
        <group key={i} position={[-0.04, 0, z]} rotation-z={0.5 * flex * (1 + 0.2 * i)}>
          <mesh position={[-len / 2, 0, 0]} rotation-z={Math.PI / 2} material={m} userData={{ noClip: true }}><capsuleGeometry args={[0.0085, len - 0.017, 6, 12]} /></mesh>
        </group>
      ))}
      <group position={[0.0, 0, -0.045]} rotation-y={0.7}>
        <mesh position={[-0.03, 0, 0]} rotation-z={Math.PI / 2} material={m} userData={{ noClip: true }}><capsuleGeometry args={[0.0095, 0.04, 6, 12]} /></mesh>
      </group>
      <mesh position={[0.07, 0, 0]} rotation-z={Math.PI / 2} material={m} userData={{ noClip: true }}><capsuleGeometry args={[0.03, 0.05, 6, 12]} /></mesh>
    </group>
  );
};

/** A stopwatch standing upright facing -z (its face toward our camera): chrome case, crown, white face with ticks, a red
 * hand at `hand` turns. */
export const Stopwatch: React.FC<{ at: V3; hand: number; pop?: number }> = ({ at, hand, pop = 1 }) => {
  if (pop <= 0.02) return null;
  return (
    <group position={at} scale={0.6 + 0.4 * pop}>
      <mesh rotation-x={Math.PI / 2} material={chrome("#d9dde3")} castShadow><cylinderGeometry args={[0.04, 0.04, 0.016, 48]} /></mesh>
      <mesh position={[0, 0, -0.0082]} rotation-y={Math.PI} material={mat("white", "#f3f1ea", { roughness: 0.5 })}><circleGeometry args={[0.035, 48]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <mesh key={i} position={[0.03 * Math.sin(a), 0.03 * Math.cos(a), -0.0086]} rotation-z={-a} material={mat("glossy", "#15161a")}><boxGeometry args={[0.0018, 0.007, 0.0004]} /></mesh>;
      })}
      <group position={[0, 0, -0.0092]} rotation-z={hand}>
        <mesh position={[0, 0.013, 0]} material={mat("white", "#d23a2a")}><boxGeometry args={[0.0016, 0.03, 0.0006]} /></mesh>
      </group>
      <mesh position={[0, 0.047, 0]} material={chrome()} castShadow><cylinderGeometry args={[0.006, 0.006, 0.012, 16]} /></mesh>
      <mesh position={[0, 0.056, 0]} material={chrome()}><cylinderGeometry args={[0.009, 0.009, 0.006, 16]} /></mesh>
      <mesh position={[0, -0.034, 0.002]} material={steel()}><boxGeometry args={[0.03, 0.012, 0.01]} /></mesh>
    </group>
  );
};

/** Sawdust spraying from a point (`at`) toward -x and up while `k` > 0; `fall` settles it slowly instead. */
export const Sawdust: React.FC<{ at: V3; f: number; k: number; n?: number; fall?: boolean; seed?: string }> = ({ at, f, k, n = 26, fall = false, seed = "dust" }) => {
  if (k <= 0.02) return null;
  const m = mat("clay", "#e2c48f", { roughness: 0.9 });
  return (
    <group position={at}>
      {Array.from({ length: n }, (_, i) => {
        const t = (f / (fall ? 40 : 9) + rnd(seed, i)) % 1;
        const a = fall ? 0 : 0.6 + rnd(seed, i + 50) * 1.2;
        const sp = fall ? 0 : 0.12 + 0.12 * rnd(seed, i + 90);
        const x = fall ? (rnd(seed, i + 7) - 0.5) * 0.08 : -Math.cos(a) * sp * t;
        const y = fall ? 0.06 * (1 - t) : Math.sin(a) * sp * t - 0.25 * t * t;
        const z = (rnd(seed, i + 130) - 0.5) * (fall ? 0.06 : 0.08) * (fall ? 1 : t);
        return <mesh key={i} position={[x, y, z]} rotation={[t * 6, i, t * 3]} material={m}><boxGeometry args={[0.0028, 0.0016, 0.002]} /></mesh>;
      })}
    </group>
  );
};

/** A glowing arrow from `at` along `dir` (x-y), `len` long, drawn on by `k`. */
export const Arrow: React.FC<{ at: V3; dir: [number, number]; len?: number; k: number; color?: string; r?: number }> = ({ at, dir, len = 0.1, k, color = TECH.amber, r = 0.006 }) => {
  if (k <= 0.02) return null;
  const a = Math.atan2(dir[1], dir[0]) - Math.PI / 2;
  const L = len * Math.min(1, k);
  return (
    <group position={at} rotation-z={a}>
      <mesh position={[0, L / 2, 0]} material={glow(color, 0.9)} userData={{ noClip: true }}><cylinderGeometry args={[r, r, L, 10]} /></mesh>
      <mesh position={[0, L + r * 2, 0]} material={glow(color, 0.95)} userData={{ noClip: true }}><coneGeometry args={[r * 2.6, r * 5, 14]} /></mesh>
    </group>
  );
};

/** A big question mark over a point, writing on at `start` (a Label3D with one glyph). */
export const Ask: React.FC<{ at: V3; start: number; end?: number; px?: number; color?: string }> = ({ at, start, end, px = 120, color = TECH.amber }) => (
  <Label3D at={at} offset={[0, 0.05, 0]} text="?" start={start} end={end} px={px} color={color} align="center" />
);

/** The signal on the blade, strong enough to read on a phone: a bright blue band round the rim on the camera's face,
 * `k` 0..1 its strength (it dims as skin soaks it up), pulsing softly. */
export const SignalRing: React.FC<{ c: V3; k: number; f: number; side?: 1 | -1 }> = ({ c, k, f, side = -1 }) => {
  if (k <= 0.02) return null;
  const b = q(k * (0.85 + 0.15 * Math.sin(f * 0.5)), 20);
  return (
    <mesh position={[c[0], c[1], c[2] + side * 0.004]} rotation-y={side < 0 ? Math.PI : 0} material={glow("#3d9bff", b)} userData={{ noClip: true }}>
      <ringGeometry args={[0.108, 0.131, 96]} />
    </mesh>
  );
};

/** The tabletop line glowing along the slot (where the blade must go under). */
export const TableLine: React.FC<{ k: number; z?: number }> = ({ k, z = 0.012 }) =>
  k > 0.02 ? <mesh position={[0, TOP + 0.001, z]} material={glow(TECH.cyan, q(0.3 + 0.7 * k))} userData={{ noClip: true }}><boxGeometry args={[0.42, 0.003, 0.003]} /></mesh> : null;

/** A steel rule across the blade (in front of it, -z side), drawn on by `k`. */
export const Rule: React.FC<{ k: number; y: number }> = ({ k, y }) => {
  if (k <= 0.02) return null;
  const w = 0.27 * k;
  return (
    <group position={[0, y, -0.03]}>
      <mesh material={brushedAluminium("#d5d9df")} castShadow><boxGeometry args={[w, 0.022, 0.002]} /></mesh>
      {Array.from({ length: Math.floor(27 * k) }, (_, i) => (
        <mesh key={i} position={[-w / 2 + i * 0.01 + 0.005, 0.007, -0.0012]} material={mat("glossy", "#15161a")}><boxGeometry args={[0.0008, i % 5 === 0 ? 0.008 : 0.004, 0.0004]} /></mesh>
      ))}
      {[-1, 1].map((s) => <mesh key={s} position={[s * w / 2, 0, -0.002]} material={glow(TECH.amber, 0.9)}><boxGeometry args={[0.002, 0.05, 0.002]} /></mesh>)}
    </group>
  );
};

/** The crossed-out motor (2D, over the stage): a motor pictogram under the table with a red cross drawn over it. */
export const MotorCross: React.FC<{ f: number; at: number; out: number; scale?: number; y?: number }> = ({ f, at, out, scale = 1, y = 1170 }) => {
  const k = k01(f, at, 8, Easing.out(Easing.back(1.6))), x = k01(f, at + 6, 10), o = 1 - k01(f, out, 10);
  if (k <= 0.01 || o <= 0.01) return null;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, opacity: o }}>
      <g transform={`translate(540, ${y}) scale(${scale * (0.7 + 0.3 * k)})`}>
        <rect x={-150} y={-90} width={300} height={180} rx={30} fill="rgba(8,11,22,0.72)" stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
        <rect x={-95} y={-50} width={150} height={100} rx={18} fill="#7d8796" />
        {[-70, -45, -20, 5, 30].map((xx) => <rect key={xx} x={xx} y={-58} width={10} height={116} rx={4} fill="#5d6572" />)}
        <rect x={55} y={-12} width={60} height={24} rx={8} fill="#b9c0ca" />
        <rect x={-110} y={42} width={30} height={22} rx={5} fill="#5d6572" />
        <line x1={-120 + 0} y1={-75} x2={-120 + 240 * x} y2={-75 + 150 * x} stroke="#ff3b30" strokeWidth={16} strokeLinecap="round" />
        {x > 0.5 && <line x1={120} y1={-75} x2={120 - 240 * (x - 0.5) * 2} y2={-75 + 150 * (x - 0.5) * 2} stroke="#ff3b30" strokeWidth={16} strokeLinecap="round" />}
      </g>
    </svg>
  );
};

const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    {text}
  </div>
);
export const RecTag: React.FC = () => <Tag text="3D RECREATION" />;
export const IllTag: React.FC<{ slow?: boolean }> = ({ slow }) => <Tag text={slow ? "SLOW MOTION" : "ILLUSTRATION"} />;

/** A white flash over the frame (a rewind or a hit on a word). */
export const Flash: React.FC<{ f: number; at: number; w?: number; color?: string }> = ({ f, at, w = 8, color = "#eef2ff" }) => {
  const k = f >= at && f < at + w ? 1 - (f - at) / w : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: color, opacity: 0.6 * k }} /> : null;
};

/** The blade's centre now (for arrows and the '?') */
export const centre = (drop: number): V3 => bladeCentre(drop);
export { plastic };

export default SHOP;
