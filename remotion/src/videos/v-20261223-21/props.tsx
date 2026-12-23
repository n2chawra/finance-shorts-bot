// Shared bits for v-20261223-21 (Apple's M5 unified memory against a gaming PC's graphics card): the five stages and
// their camera anchors, the word camera, beams, the progress bar, the red "?", the tags. Geometry only: no figures.
//   A  the M5 stage: the package lying flat (memory toward +z), its memory pool in front, the PC's copy pipe on the left
//   B  inside the gaming tower (Unified.tsx PcTower), with the copy pipe from its RAM to the card's slot
//   C  a MacBook logic board with the M5 at its centre (Slab)
//   D  the memory lake: a wide pool, the photo lying in it as a grid of bytes, the M5 on its far shore
//   E  the tank on its stand with one tap, three troughs to the CPU, GPU and Neural Engine (Tap, Pour)
import React, { useLayoutEffect, useRef } from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import {
  AppleSoc, Block, CopyPipe, CoreBeam, cue, fadeTree, glow, GPUCard, mat, punch, MemoryPool, Motes, PC, PcTower, PhotoTile, socCore,
  Stage3D, TECH, UNI, wordCamera, type CamAnchor, type CamKey, type SocBlock, type V3, type WordCam,
} from "../../three/index";

export { TECH };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const q = (x: number, n = 20) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;
export const RED = "#ff3b3b";

// ------------------------------------------------------------------ the word camera

/** params.camera → Camera3D keys (the kit's word camera: moves on its word, lands, parks), glides calmer: each move
 * takes about 2 s (or up to the next move), so the camera never snaps. */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor>): CamKey[] {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const keys = wordCamera(p.beat.events, cams, anchors);
  for (let i = 2; i < keys.length; i += 2) {
    const start = keys[i - 1]!, land = keys[i]!;
    if (land.cut || start.f >= land.f) continue;
    const next = keys[i + 1]?.f;
    land.f = Math.max(land.f, Math.min(start.f + 60, next !== undefined ? next - 4 : start.f + 60));
    if (next === undefined) land.f = Math.max(start.f + 6, Math.min(land.f, p.beat.frames - 3));
  }
  return keys;
}

// ------------------------------------------------------------------ stage A: the M5 and its pool

/** The package's scale on stage A and its turn (memory toward +z, toward the camera). */
export const S = 0.75;
/** Package-local point → world on stage A (rotation-y -90°, scaled). */
export const wA = (p: V3): V3 => [-p[2] * S, p[1] * S, p[0] * S];
export const POOL: V3 = [0, 0, 2.75];
export const POOL_R = 1.0;
/** The liquid's surface height in the pool at level 0.85 (MemoryPool: 0.022 + level × 0.3 r). */
export const surfaceY = (r: number, level = 0.85) => 0.022 + level * 0.3 * r;
export const PHOTO_A: V3 = [POOL[0], surfaceY(POOL_R) + 0.03, POOL[2]];
export const OUTLET: V3 = [0, 0.1, POOL[2] + POOL_R * 1.1];
export const PIPE_X = -1.75;
export const PIPE_FROM: V3 = [PIPE_X, 0.38, -2.0];
export const PIPE_TO: V3 = [PIPE_X, 0.38, 2.35];
export const CARD_A: V3 = [PIPE_X, 0.02, 3.25];
export const GPU_A = wA(UNI.pt.gpu);
export const CPU_A = wA(UNI.pt.cpu);
export const NE_A = wA(UNI.pt.ne);
export const UNI_DIE_FRONT: V3 = [0, 0.3, (UNI.die.x + UNI.die.w / 2) * S];
export const coreA = (b: SocBlock, i: number): V3 => wA(socCore(b, i));

/** Every anchor set pulled back by `k` (the tall frame is narrow: 0.39 × distance across). */
export const far = (a: Record<string, CamAnchor>, k: number): Record<string, CamAnchor> =>
  Object.fromEntries(Object.entries(a).map(([n, v]) => [n, { ...v, d: v.d * k }]));

export const A_M5: Record<string, CamAnchor> = far({
  chip: { look: [-0.35, 0.25, 0.9], dir: [0, 1.3, 1], d: 10 },
  gpu: { look: [0.2, 0.22, 0.4], dir: [0.1, 1.3, 1], d: 8.5 },
  pool: { look: [-0.6, 0.3, 2.5], dir: [0, 1.1, 1], d: 8 },
  outlet: { look: [0, 0.3, 3.55], dir: [0, 0.75, 1], d: 6.4 },
  pipe: { look: [PIPE_X + 0.2, 0.35, 0.6], dir: [0.55, 1.1, 1], d: 9 },
  both: { look: [-0.6, 0.3, 0.7], dir: [0.1, 1.2, 1], d: 6 },
  // the whole stage in one calm shot (the M5, its pool and the PC's pipe), and the same eased in a little
  hook: { look: [-0.55, 0.3, 0.8], dir: [0, 1.35, 1], d: 7.0 },
  hookIn: { look: [-0.55, 0.3, 0.8], dir: [0, 1.35, 1], d: 7.0 },
  photo: { look: [-0.1, 0.3, 2.3], dir: [0, 1.3, 1], d: 5.2 },
}, 1.5);

/** A glowing beam that rises from `a`, arcs over and comes down on `b`, drawn on by `k`. */
export const ArcBeam: React.FC<{ a: V3; b: V3; k: number; color: string; lift?: number; r?: number; opacity?: number }> = ({ a, b, k, color, lift = 0.9, r = 0.03, opacity = 1 }) => {
  if (k <= 0.01) return null;
  const mid: V3 = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + lift, (a[2] + b[2]) / 2];
  const p1: V3 = [a[0] * 0.5 + mid[0] * 0.5, a[1] * 0.25 + mid[1] * 0.75, a[2] * 0.5 + mid[2] * 0.5];
  const p2: V3 = [b[0] * 0.5 + mid[0] * 0.5, b[1] * 0.25 + mid[1] * 0.75, b[2] * 0.5 + mid[2] * 0.5];
  const pts = [a, p1, mid, p2, b];
  const n = pts.length - 1;
  const kk = Math.min(1, k) * n;
  return (
    <group>
      {pts.slice(0, -1).map((p0, i) => {
        const sk = Math.min(1, Math.max(0, kk - i));
        return sk > 0 ? <CoreBeam key={i} from={p0} to={pts[i + 1]!} k={sk} color={color} r={r} opacity={opacity} /> : null;
      })}
      {k >= 0.999 && <mesh position={b} rotation-x={-Math.PI / 2} material={glow(color, q(0.7 * opacity))}><ringGeometry args={[0.06, 0.12, 32]} /></mesh>}
    </group>
  );
};

/** Fades a whole group (fadeTree) by `opacity`. */
export const Fade: React.FC<{ opacity: number; children: React.ReactNode }> = ({ opacity, children }) => {
  const ref = useRef<React.ElementRef<"group">>(null);
  useLayoutEffect(() => fadeTree(ref.current, opacity));
  return <group ref={ref}>{children}</group>;
};

/** The thing a line is about, punched (a quick swell of scale) on its words `hit`, round the point `at`. */
export const Punch: React.FC<{ f: number; hit: number | number[]; at?: V3; amount?: number; children: React.ReactNode }> = ({ f, hit, at = [0, 0, 0], amount = 0.03, children }) => {
  const s = 1 + amount * punch(f, hit);
  return (
    <group position={at} scale={s}>
      <group position={[-at[0], -at[1], -at[2]]}>{children}</group>
    </group>
  );
};

/** Two RAM sticks on a strip of board: where the PC keeps the photo (stage A's far end of the pipe). */
export const RamPair: React.FC<{ lit: number } & React.JSX.IntrinsicElements["group"]> = ({ lit, ...g }) => (
  <group {...g}>
    <Block size={[1.0, 0.06, 0.8]} radius={0.015} preset="pcbDark" color="#13202e" position={[0, 0.03, 0]} />
    {[-0.16, 0.16].map((x, i) => (
      <group key={i} position={[x, 0.06, 0]}>
        <Block size={[0.06, 0.06, 0.7]} radius={0.01} preset="blackPlastic" position={[0, 0.03, 0]} />
        <Block size={[0.05, 0.34, 0.66]} radius={0.01} preset="brushed" color="#6a717d" position={[0, 0.23, 0]} />
        <mesh position={[0, 0.41, 0]} material={glow(i ? TECH.violet : TECH.cyan, q(0.3 + 0.7 * lit))}><boxGeometry args={[0.055, 0.03, 0.62]} /></mesh>
      </group>
    ))}
  </group>
);

/** Where the card's memory chips sit on Hero's GPUBoard (local x, z), so stage A can light them. */
const VRAM_LOCAL: [number, number][] = PC.vram.map((v) => [v[0] - PC.card.x, PC.card.z - v[2]]);

/** The separate graphics card at the pipe's end on stage A: Hero's card with its shroud lifted so its own memory shows. */
export const CardA: React.FC<{ vram: number; lit?: number; f: number }> = ({ vram, lit = 0.25, f }) => (
  <group position={CARD_A} rotation-y={Math.PI / 2} scale={0.5}>
    <GPUCard open={0.55} lit={lit} seed="m5-pc-card" />
    {VRAM_LOCAL.map(([x, z], i) => (
      <mesh key={i} position={[x, 0.05 + 0.03 + 0.028, z]} rotation-x={-Math.PI / 2} material={glow(TECH.pink, q(0.05 + 0.95 * vram * (0.85 + 0.15 * Math.sin(f * 0.3 + i))))}>
        <planeGeometry args={[0.13, 0.09]} />
      </mesh>
    ))}
  </group>
);

export type M5State = {
  f: number; lid?: number; cpu?: number; gpu?: number; ne?: number; coreLit?: (b: SocBlock, i: number) => number; mem?: number; glass?: number;
  poolLit?: number; level?: number; ripple?: number; rippleF?: number; rippleAt?: V3;
  /** the photo in (or above) the pool: its height above the surface, brightness, spin */
  photo?: { up: number; bright?: number; spin?: number; opacity?: number } | null;
  /** the PC side: the copy pipe's file (flow, jam), its photo half in, the card's own memory */
  pipe?: { flow: number; jam: number; opacity?: number; stuck?: number } | null;
  vram?: number; ram?: number;
  beams?: { from: V3; k: number; color: string; lift?: number }[];
  ask?: number;
};

/** Stage A's things in one piece. */
export const M5World: React.FC<M5State> = ({
  f, lid = 1, cpu = 0.2, gpu = 0.2, ne = 0.2, coreLit, mem = 0.4, glass = 0, poolLit = 0.6, level = 0.85, ripple = 0.4, rippleF, rippleAt, photo, pipe, vram = 0, ram = 0.3, beams = [], ask = 0,
}) => (
  <group>
    <group rotation-y={-Math.PI / 2} scale={S}>
      <AppleSoc lid={lid} cpuLit={cpu} gpuLit={gpu} neLit={ne} coreLit={coreLit} memLit={mem} glass={glass} f={f} />
    </group>
    {/* the memory packages' wiring runs on into the pool: the pool is the memory */}
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * UNI.mem.z * S, 0.155, (UNI.mem.x + UNI.mem.w / 2) * S + 0.32]} material={glow(TECH.cyan, q(0.25 + 0.6 * mem))}>
        <boxGeometry args={[0.3, 0.02, 0.62]} />
      </mesh>
    ))}
    <MemoryPool r={POOL_R} level={level} ripple={ripple} rippleAt={rippleAt} rippleF={rippleF} lit={poolLit} f={f} position={POOL} />
    {/* the pool's single outlet, at its front */}
    <group position={OUTLET}>
      <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#b9c0ca")}><cylinderGeometry args={[0.09, 0.11, 0.22, 24]} /></mesh>
      <mesh position={[0, 0, 0.115]} rotation-x={Math.PI / 2} material={glow(ask > 0.02 ? RED : TECH.cyan, q(0.4 + 0.5 * Math.max(ask, poolLit * 0.5)))}><torusGeometry args={[0.09, 0.018, 8, 24]} /></mesh>
    </group>
    {photo && (
      <group position={[PHOTO_A[0], PHOTO_A[1] + photo.up, PHOTO_A[2]]} rotation-y={photo.spin ?? 0}>
        <PhotoTile w={1.05} bright={photo.bright ?? 0} opacity={photo.opacity ?? 1} people />
      </group>
    )}
    {pipe && (
      <group>
        <Fade opacity={pipe.opacity ?? 1}>
          <RamPair lit={ram} position={[PIPE_X, 0, -2.55]} />
          {(pipe.stuck ?? 0) > 0.01 && (
            <group position={[PIPE_X, 0.62, -1.75]} rotation-x={-0.35}>
              <PhotoTile w={0.7} split={0.35 * (pipe.stuck ?? 0)} grid={[6, 4]} upright people />
            </group>
          )}
        </Fade>
        <CopyPipe from={PIPE_FROM} to={PIPE_TO} flow={pipe.flow} jam={pipe.jam} n={9} r={0.2} opacity={pipe.opacity ?? 1} />
        <Fade opacity={pipe.opacity ?? 1}><CardA vram={vram} f={f} /></Fade>
      </group>
    )}
    {beams.map((b, i) => <ArcBeam key={i} a={b.from} b={[PHOTO_A[0] + (i - 1) * 0.12, PHOTO_A[1], PHOTO_A[2] - 0.05]} k={b.k} color={b.color} lift={b.lift ?? 0.9} />)}
  </group>
);

// ------------------------------------------------------------------ stage B: inside the tower

/** The copy pipe inside the tower: from the front of the RAM sticks down across the board to the card's slot. */
export const BUS_FROM: V3 = [0.3, 2.86, -0.5];
export const BUS_TO: V3 = [-0.62, 2.5, -0.5];
export const PHOTO_RAM: V3 = [0.42, 3.62, -0.22];
export const CARD_PHOTO: V3 = [-0.5, 1.72, 0.55];
export const A_PC: Record<string, CamAnchor> = far({
  tower: { look: [0, 2.3, 0], dir: [0.35, 0.2, 1], d: 6.6 },
  card: { look: [-0.45, 2.05, 0.35], dir: [0.25, -0.12, 1], d: 7.6 },
  slot: { look: [PC.slot[0] + 0.1, PC.slot[1] + 0.1, -0.6], dir: [0.3, 0.25, 1], d: 7.2 },
  bus: { look: [-0.3, 2.65, -0.3], dir: [0.25, 0.12, 1], d: 9.2 },
  stream: { look: [-0.4, 2.3, -0.1], dir: [0.3, 0.05, 1], d: 8.4 },
}, 1.3);

/** The progress bar on the card's side plate (faces +z): `k` 0..1 filled, `lit` its glow. */
export const ProgressBar: React.FC<{ k: number; lit?: number }> = ({ k, lit = 1 }) => {
  const L = 2.2, x0 = PC.card.x - 1.25, y = PC.card.y - 0.36, z = PC.card.z + PC.card.w / 2 + 0.06;
  const kk = q(k, 60);
  return (
    <group>
      <mesh position={[x0 + L / 2, y, z]} material={mat("glossy", "#0a0d14")}><boxGeometry args={[L + 0.06, 0.1, 0.02]} /></mesh>
      {kk > 0.005 && <mesh position={[x0 + (L * kk) / 2, y, z + 0.012]} material={glow(TECH.amber, q(0.6 + 0.4 * lit))}><boxGeometry args={[L * kk, 0.06, 0.006]} /></mesh>}
    </group>
  );
};

export type PcState = {
  f: number; panel?: number; ram?: number; vram?: number; gpu?: number; see?: number; slot?: number; bus?: number; cpu?: number; lift?: number;
  pipe?: { flow: number; jam: number; dir?: 1 | -1; opacity?: number } | null;
  bar?: number | null;
};
export const PcWorld: React.FC<PcState> = ({ f, panel = 1, ram = 0.3, vram = 0, gpu = 0.15, see = 0, slot = 0.2, bus = 0, cpu = 0.3, lift = 0, pipe, bar = null }) => (
  <group>
    <PcTower panel={panel} ramLit={ram} vramLit={vram} gpuLit={gpu} cardSee={see} slotLit={slot} busLit={bus} cpuLit={cpu} cardLift={lift} f={f} />
    {pipe && <CopyPipe from={BUS_FROM} to={BUS_TO} flow={pipe.flow} jam={pipe.jam} dir={pipe.dir ?? 1} n={8} r={0.075} opacity={pipe.opacity ?? 1} />}
    {bar !== null && <ProgressBar k={bar} />}
  </group>
);

// ------------------------------------------------------------------ stage D: the memory lake

export const LAKE_R = 3.0;
export const LAKE_Y = surfaceY(LAKE_R);
/** The M5 on the lake's far shore (memory toward the lake), and where its blocks are. */
export const SHORE: V3 = [0, 0, -4.7];
export const wD = (p: V3): V3 => [SHORE[0] - p[2], p[1], SHORE[2] + p[0]];
export const PHOTO_W = 2.6;
export const PHOTO_D: V3 = [0, LAKE_Y + 0.04, 0.2];
export const GRID: [number, number] = [12, 8];
/** World centre of photo tile i on the lake (row-major from the far-left corner). */
export const tileAt = (i: number): V3 => {
  const [n, m] = GRID;
  const c = i % n, r = Math.floor(i / n);
  const w = PHOTO_W, h = PHOTO_W / 1.5;
  return [PHOTO_D[0] - w / 2 + (c + 0.5) * (w / n), PHOTO_D[1] + 0.01, PHOTO_D[2] - h / 2 + (r + 0.5) * (h / m)];
};
export const A_LAKE: Record<string, CamAnchor> = far({
  photo: { look: [0, LAKE_Y, -0.6], dir: [0, 1.25, 1], d: 13 },
  grid: { look: [0.1, LAKE_Y, -0.3], dir: [0, 1.3, 1], d: 10.5 },
  ne: { look: [0, 0.4, -2.2], dir: [0, 0.95, 1], d: 8.2 },
  pool: { look: [0, 0.4, -0.8], dir: [0, 1.0, 1], d: 9.5 },
}, 1.4);

export const LakeWorld: React.FC<{ f: number; cpu?: number; gpu?: number; ne?: number; coreLit?: (b: SocBlock, i: number) => number; lit?: number; children?: React.ReactNode }> = ({ f, cpu = 0.3, gpu = 0.3, ne = 0.2, coreLit, lit = 0.7, children }) => (
  <group>
    <MemoryPool r={LAKE_R} level={0.85} ripple={0.35} lit={lit} f={f} position={[0, 0, 0]} />
    <group position={SHORE} rotation-y={-Math.PI / 2}>
      <AppleSoc lid={1} cpuLit={cpu} gpuLit={gpu} neLit={ne} coreLit={coreLit} memLit={0.7} f={f} />
    </group>
    {children}
  </group>
);

// ------------------------------------------------------------------ stage E: the tank and its one tap

export const TANK_Y = 3.1;
export const TANK_R = 1.25;
/** the tap under the tank's middle, the three troughs' ends (the CPU, the GPU and the Neural Engine blocks on the floor) */
export const TAP_AT: V3 = [0, TANK_Y, 0];
export const DROP = 1.25;
export const TARGETS: V3[] = [[-1.35, 0.3, 0.9], [0, 0.3, 1.5], [1.35, 0.3, 0.9]];
export const A_TAP: Record<string, CamAnchor> = far({
  lake: { look: [0, 1.8, 0.3], dir: [0, 0.5, 1], d: 7.6 },
  tap: { look: [0, TANK_Y - 0.7, 0.2], dir: [0.05, 0.2, 1], d: 7.4 },
  channels: { look: [0, 1.55, 0.6], dir: [0, 0.45, 1], d: 7.0 },
  gauge: { look: [0.35, 2.4, 0.3], dir: [0.05, 0.15, 1], d: 7.2 },
  both: { look: [-0.9, 2.1, 0.3], dir: [0.05, 0.25, 1], d: 6 },
}, 1.5);

/** A tank on four legs (radius `r`, its bottom at `y`): a MemoryPool raised on a stand. */
export const Tank: React.FC<{ f: number; r: number; y: number; level?: number; ripple?: number; lit?: number } & React.JSX.IntrinsicElements["group"]> = ({ f, r, y, level = 0.85, ripple = 0.4, lit = 0.7, ...g }) => (
  <group {...g}>
    <MemoryPool r={r} level={level} ripple={ripple} lit={lit} f={f} position={[0, y + 0.02, 0]} />
    <mesh position={[0, y, 0]} material={mat("brushed", "#8b929e")}><cylinderGeometry args={[r * 1.12, r * 1.12, 0.05, 48]} /></mesh>
    {[0, 1, 2, 3].map((i) => {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      return <mesh key={i} position={[Math.cos(a) * r * 0.95, y / 2, Math.sin(a) * r * 0.95]} material={mat("brushed", "#6f7682")} castShadow><cylinderGeometry args={[0.05, 0.06, y, 12]} /></mesh>;
    })}
  </group>
);

/** One of the three chip blocks at a trough's end: a small lit package. */
export const Drinker: React.FC<{ at: V3; color: string; lit: number }> = ({ at, color, lit }) => (
  <group position={[at[0], 0, at[2]]}>
    <Block size={[0.7, 0.12, 0.6]} radius={0.02} preset="pcbDark" color="#13202e" position={[0, 0.06, 0]} />
    <Block size={[0.46, 0.06, 0.4]} radius={0.01} preset="silicon" position={[0, 0.15, 0]} />
    <mesh position={[0, 0.185, 0]} rotation-x={-Math.PI / 2} material={glow(color, q(0.2 + 0.8 * lit))}><planeGeometry args={[0.4, 0.34]} /></mesh>
  </group>
);

// ------------------------------------------------------------------ overlays and the stage

const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    {text}
  </div>
);
export const RecTag: React.FC = () => <Tag text="3D RECREATION" />;
export const IllTag: React.FC = () => <Tag text="ILLUSTRATION" />;

/** A white flash over the frame for a cut on a word. */
export const CutFlash: React.FC<{ f: number; at: number }> = ({ f, at }) => {
  const k = f >= at && f < at + 8 ? 1 - (f - at) / 8 : 0;
  return k > 0 ? <div style={{ position: "absolute", inset: 0, background: "#e8ecff", opacity: 0.55 * k }} /> : null;
};

/** The dark studio every beat stands in: void backdrop, glossy floor, bloom on the glowing parts, cool and warm lights. */
export const Studio: React.FC<{ f: number; overlay?: React.ReactNode; children: React.ReactNode; dof?: number; motes?: V3; tint?: string; bloom?: number }> = ({
  f, overlay, children, dof = 0.45, motes = [0, 1.5, 0], tint = "#101a33", bloom = 0.7,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: tint, bottom: "#03050a", glow: "rgba(56,225,255,0.06)" }} floor="reflect" bloom={bloom} dof={dof} blur={0.7} light={0.95} threshold={0.9} overlay={overlay}>
      <directionalLight position={[4, 9, 8]} intensity={2.2} color="#eef2ff" castShadow />
      <pointLight position={[-5, 5, 5]} intensity={40} distance={26} color="#5fd2ff" />
      <pointLight position={[5, 3, 5]} intensity={30} distance={24} color="#ffc08a" />
      <hemisphereLight args={["#6b7ca6", "#121316", 0.5]} />
      <Motes f={f} spec={{ c: motes, r0: 6, r1: 14, size: 0.06, n: 900, color: "#7fb8ff" }} />
      {children}
    </Stage3D>
  </Freeze>
);

const PROPS = { POOL, PIPE_X };
export default PROPS;
