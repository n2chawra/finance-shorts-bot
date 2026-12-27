// The tide beats' own pieces for v-20261226-74 (Tide, Float, Ebb), on the Alang world of beachset.tsx. Beach metres
// (x along the shore, land toward -z, sea toward +z, y above chart datum), inside BeachScale.
// - `camRun`: a camera made of keys whose poses may follow a moving thing; each key glides from wherever the camera is
//   (never a jump), with a slow push and a breath of sway.
// - `HighWater`: the spring tide's last half metre over the kit's highest sea, so the gulf reaches the yard walls: a
//   turbid sheet and a foam front along its own edge, with wavelets rushing up between the plots (`rush`).
// - `TideMarks`: the painted tide stakes on the plot lines of the lower plots, rocking as a bow wave passes.
// - `HullWash`: the sea slapping and foaming along the beached hulls at the waterline.
// - `GaugeSign`: the sign that drops open on the tide gauge post over its '?' board: the tidal range from params.fig
//   with a painted down arrow, the sources line under it.
// - `MudSheen`: the mud round the hero ship just left by the sea: a wet shine that dries lighter.
// - `levelAt`: a sea level through keyed frames.
import React, { useMemo } from "react";
import { random } from "remotion";
import { canvasTexture } from "../../three/textures";
import type { V3 } from "../../three/daylight/stage";
import { beachY, edgeZ } from "../../three/daylight/alangbeach";
import { glowTexture } from "../../three/core";
import { HIGH, LOW, S } from "./beachset";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** the spring tide's top: the sea just under the yard walls */
export const SURGE = HIGH + 0.62;
/** the kit's tide (0..1) for a sea level (levels over HIGH are drawn by HighWater) */
export const tideFor = (level: number) => clamp01((level - LOW) / (HIGH - LOW));

/** a sea level through keys [frame, level] (sorted by frame), eased between them */
export function levelAt(f: number, keys: [number, number][]): number {
  const ks = [...keys].sort((a, b) => a[0] - b[0]);
  if (f <= ks[0]![0]) return ks[0]![1];
  for (let i = 1; i < ks.length; i++) {
    const [f1, l1] = ks[i]!, [f0, l0] = ks[i - 1]!;
    if (f <= f1) return lerp(l0, l1, easeIO(clamp01((f - f0) / Math.max(1, f1 - f0))));
  }
  return ks[ks.length - 1]![1];
}

// ---- the camera ---------------------------------------------------------------------------------------------------

/** a pose in beach metres */
export type Pose = { pos: V3; look: V3; fov: number };
export type RunKey = { at: number; glide?: number; pose: Pose | ((f: number) => Pose) };
const mixV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** the framings the tide beats hand on to each other (match cuts): Tide ends and Float opens on TIDE_END, Float ends
 * and Ebb opens on FLOAT_END */
export const TIDE_END: Pose = { pos: [-160, 160, 270], look: [0, 0, -130], fov: 46 };
export const FLOAT_END: Pose = { pos: [-205, 108, 165], look: [0, 4, -110], fov: 44 };
/** a pose drifting at `v` metres a frame (camera and look together), exactly `p` at frame `at` */
export const drift = (p: Pose, v: V3, f: number, at: number): Pose => {
  const d = f - at;
  return { pos: [p.pos[0] + v[0] * d, p.pos[1] + v[1] * d, p.pos[2] + v[2] * d], look: [p.look[0] + v[0] * d * 0.5, p.look[1], p.look[2] + v[2] * d * 0.5], fov: p.fov };
};
/** the drift Tide ends on and Float starts with (one move through the match) */
export const TIDE_DRIFT: V3 = [0.12, -0.1, -0.16];
export const FLOAT_DRIFT: V3 = [0.1, -0.06, -0.08];

/** the camera for frame f (stage units, for AlangWorld): each key glides from the live pose before it; `g` the story
 * frame of f (the sway runs on it, so beats that match cut keep the same sway) */
export function camRun(f: number, keys: RunKey[], end: number, push = 0, g = f): { pos: V3; look: V3; fov: number } {
  const ks = [...keys].sort((a, b) => a.at - b.at);
  const get = (k: RunKey) => (typeof k.pose === "function" ? k.pose(f) : k.pose);
  let cur = get(ks[0]!);
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!;
    if (f < k.at) break;
    const t = easeIO(clamp01((f - k.at) / Math.max(1, k.glide ?? 26)));
    const q = get(k);
    cur = { pos: mixV(cur.pos, q.pos, t), look: mixV(cur.look, q.look, t), fov: lerp(cur.fov, q.fov, t) };
  }
  const d = push * clamp01(f / Math.max(1, end));
  const dist = Math.hypot(cur.look[0] - cur.pos[0], cur.look[1] - cur.pos[1], cur.look[2] - cur.pos[2]);
  const sw = (j: number) => (Math.sin(g * 0.043 + j * 1.7) * 0.6 + Math.sin(g * 0.11 + j) * 0.25) * 0.0035 * dist;
  const pos: V3 = [lerp(cur.pos[0], cur.look[0], d) + sw(1), lerp(cur.pos[1], cur.look[1], d) + sw(2), lerp(cur.pos[2], cur.look[2], d) + sw(3)];
  return { pos: [pos[0] * S, pos[1] * S, pos[2] * S], look: [cur.look[0] * S, cur.look[1] * S, cur.look[2] * S], fov: cur.fov };
}

// ---- textures -----------------------------------------------------------------------------------------------------

/** three's RepeatWrapping (the kit's textures clamp by default) */
const REPEAT = 1000;
/** soft broken foam: white flecks and lace, transparent between */
const foamTex = () => canvasTexture("tide-foam", 512, 128, (g) => {
  g.clearRect(0, 0, 512, 128);
  for (let i = 0; i < 900; i++) {
    const x = random(`tfx${i}`) * 512, y = 64 + (random(`tfy${i}`) - 0.5) * 110 * Math.pow(random(`tfz${i}`), 0.6);
    const r = 1.5 + random(`tfr${i}`) * 7;
    g.fillStyle = `rgba(250,247,238,${0.15 + random(`tfa${i}`) * 0.5})`;
    g.beginPath(); g.ellipse(x, y, r * 1.8, r, 0, 0, Math.PI * 2); g.fill();
  }
  const fade = g.createLinearGradient(0, 0, 0, 128);
  fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(0.3, "rgba(0,0,0,0)"); fade.addColorStop(0.7, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,1)");
  g.globalCompositeOperation = "destination-out"; g.fillStyle = fade; g.fillRect(0, 0, 512, 128);
});
/** small chop for the water's bump (tiled) */
const chopTex = () => {
  const t = canvasTexture("tide-chop", 256, 256, (g) => {
    g.fillStyle = "#808080"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 700; i++) {
      const v = Math.floor(90 + random(`tc${i}`) * 120);
      g.fillStyle = `rgba(${v},${v},${v},0.35)`;
      g.beginPath(); g.ellipse(random(`tcx${i}`) * 256, random(`tcy${i}`) * 256, 3 + random(`tcr${i}`) * 12, 1.5 + random(`tcq${i}`) * 4, random(`tca${i}`) * 0.6, 0, Math.PI * 2); g.fill();
    }
  }, false);
  if (t.wrapS !== REPEAT) { t.wrapS = REPEAT; t.wrapT = REPEAT; t.repeat.set(60, 60); t.needsUpdate = true; }
  return t;
};
/** a soft round mask with blotches, for the sheen's edge */
const sheenMask = () => canvasTexture("tide-sheen-mask", 256, 256, (g) => {
  const r = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.7, "rgba(255,255,255,0.8)"); r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${0.1 + random(`shm${i}`) * 0.3})`; g.beginPath(); g.ellipse(random(`shx${i}`) * 256, random(`shy${i}`) * 256, 2 + random(`shr${i}`) * 9, 1 + random(`shq${i}`) * 4, random(`sha${i}`), 0, Math.PI * 2); g.fill(); }
}, false);

/** a ribbon of quads (positions, uvs and the index as plain arrays, for a bufferGeometry) */
type Ribbon = { pos: Float32Array; uv: Float32Array; idx: Uint32Array };
function quads(list: { c: V3; ang: number; len: number; w: number }[]): Ribbon {
  const pos = new Float32Array(list.length * 12), uv = new Float32Array(list.length * 8), idx = new Uint32Array(list.length * 6);
  list.forEach((q, i) => {
    const ca = Math.cos(q.ang), sa = Math.sin(q.ang);
    // along the quad (x, z): (ca, sa); across: (-sa, ca)
    const ax = (q.len / 2) * ca, az = (q.len / 2) * sa, bx = (-q.w / 2) * sa, bz = (q.w / 2) * ca;
    const pts: [number, number][] = [[-ax - bx, -az - bz], [ax - bx, az - bz], [ax + bx, az + bz], [-ax + bx, -az + bz]];
    pts.forEach(([dx, dz], j) => { pos[i * 12 + j * 3] = q.c[0] + dx; pos[i * 12 + j * 3 + 1] = q.c[1]; pos[i * 12 + j * 3 + 2] = q.c[2] + dz; });
    uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8);
    idx.set([i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2], i * 6);
  });
  return { pos, uv, idx };
}
const RibbonMesh: React.FC<{ r: Ribbon; children: React.ReactNode }> = ({ r, children }) => (
  <mesh frustumCulled={false} key={r.pos.length}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[r.pos, 3]} />
      <bufferAttribute attach="attributes-uv" args={[r.uv, 2]} />
      <bufferAttribute attach="index" args={[r.idx, 1]} />
    </bufferGeometry>
    {children}
  </mesh>
);

// ---- the spring tide over the kit's sea ------------------------------------------------------------------------

const FX: number[] = (() => { const o: number[] = []; for (let x = -430; x <= 430; x += 3.2) o.push(x); return o; })();
const FOAM_O = [0.9, 0.55, 0.38];

/** the sea above HIGH, up to SURGE: a turbid sheet whose edge is the ground's own outline, its foam front and wavelets
 * running in behind it; `rush` 0..1 sends brighter wavelets racing up the plots */
export const HighWater: React.FC<{ level: number; t: number; rush?: number }> = ({ level, t, rush = 0 }) => {
  const k = smooth(HIGH + 0.01, HIGH + 0.22, level);
  const lv = Math.round(level * 50) / 50;
  const edge = useMemo(() => FX.map((x) => edgeZ(x, lv)), [lv]);
  if (k <= 0.001) return null;
  const chop = chopTex();
  chop.offset.set((t * 0.0011) % 1, (t * -0.0017) % 1);
  const rows = FOAM_O.map((_, ri) => {
    const list: { c: V3; ang: number; len: number; w: number }[] = [];
    FX.forEach((x, i) => {
      const z = edge[i]!;
      if (z > 690) return;
      if (ri > 0 && random(`hw${ri}:${i}`) < 0.18 * ri) return;
      const zl = edge[Math.max(0, i - 1)]!, zr = edge[Math.min(edge.length - 1, i + 1)]!;
      const ang = Math.atan2(zr - zl, 6.4);
      if (Math.abs(ang) > 1.15) return;
      // the front breathes in and out; the wavelets run in from behind it, faster on the rush
      const speed = 0.04 + 0.09 * rush;
      const run = ri === 0 ? 0.6 * Math.sin(t * 0.09 + i * 0.7) - 0.8 * rush : -(((t * speed + random(`hwr${ri}${i}`)) % 1) * (6 + 10 * rush)) + 3 * ri;
      const w = (ri === 0 ? 2.2 : 1.2) * (0.6 + random(`hww${ri}${i}`) * 0.8) * (1 + 0.6 * rush * (ri > 0 ? 1 : 0));
      list.push({ c: [x, lv + 0.05 + ri * 0.012, z + run + ri * 1.2], ang, len: (3.4 / Math.cos(ang)) * (1.3 + random(`hwl${ri}${i}`) * 0.6), w });
    });
    return quads(list);
  });
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, lv, 1445]} receiveShadow>
        <planeGeometry args={[3000, 3300]} />
        <meshStandardMaterial color="#7d6646" roughness={0.5} metalness={0.02} envMapIntensity={0.4} transparent opacity={0.86 * k} bumpMap={chop} bumpScale={0.6}
          polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-6} depthWrite={false} />
      </mesh>
      {rows.map((r, i) => (
        <RibbonMesh key={i} r={r}>
          <meshBasicMaterial map={foamTex()} transparent depthWrite={false} color="#f4f0e6" polygonOffset polygonOffsetUnits={-10}
            opacity={FOAM_O[i]! * k * (i > 0 ? 0.7 + 0.5 * rush : 1)} />
        </RibbonMesh>
      ))}
    </group>
  );
};

// ---- tide stakes on the plot lines ------------------------------------------------------------------------------

/** the stakes: on the lines between the plots, down the lower beach */
export const STAKES: V3[] = (() => {
  const o: V3[] = [];
  for (const x of [-135, -45, 45, 135]) for (let z = -130; z <= 170; z += 50) {
    const xx = x + (random(`sk${x}${z}`) - 0.5) * 3, zz = z + (random(`sz${x}${z}`) - 0.5) * 8;
    o.push([xx, beachY(xx, zz), zz]);
  }
  return o;
})();

/** painted tide stakes (red and white a metre each) on the lower plots' lines; `bowZ`/`bowX` the hero's stem: a stake it
 * has just passed rocks in its bow wave; `level` the sea (a foam ring rides where the water meets a stake) */
export const TideMarks: React.FC<{ t: number; level: number; bowZ?: number; bowX?: number }> = ({ t, level, bowZ = -1e9, bowX = 0 }) => (
  <group>
    {STAKES.map((s, i) => {
      const past = s[2] - bowZ;
      const near = Math.abs(s[0] - bowX) < 70 ? 1 : 0;
      const rock = near * (past > 0 ? Math.sin(past * 0.22) * Math.exp(-past / 45) * 0.16 : 0) + 0.012 * Math.sin(t * 0.13 + i);
      const wet = level > s[1] + 0.05 && level < s[1] + 6;
      return (
        <group key={i} position={[s[0], s[1] - 0.6, s[2]]} rotation={[rock, 0, rock * 0.4]}>
          <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.32, 1.2, 0.32]} /><meshStandardMaterial color="#5a4632" roughness={0.9} /></mesh>
          {Array.from({ length: 6 }, (_, k) => (
            <mesh key={k} position={[0, 1.4 + k, 0]} castShadow><boxGeometry args={[0.34, 1, 0.34]} /><meshStandardMaterial color={k % 2 ? "#e6e1d4" : "#b5392c"} roughness={0.72} /></mesh>
          ))}
          {wet && (
            <sprite position={[0, level - (s[1] - 0.6) + 0.1, 0]} scale={[2.6 + 0.5 * Math.sin(t * 0.2 + i), 0.9, 1]}>
              <spriteMaterial map={glowTexture()} color="#f3eee2" transparent depthWrite={false} opacity={0.55} />
            </sprite>
          )}
        </group>
      );
    })}
  </group>
);

// ---- the sea along the beached hulls ----------------------------------------------------------------------------

/** the hulls standing in the water: centre x, the stretch along z, half beam */
export type Hull = { x: number; z0: number; z1: number; half: number };
/** the kit's beached ships on either side of the hero plot (alangbeach.tsx SHIPS, where their hulls stand after the cut) */
export const BEACHED: Hull[] = [
  { x: -180, z0: -122, z1: 64, half: 15 },
  { x: -90, z0: -67, z1: 44, half: 13.5 },
  { x: 90, z0: -52, z1: 22, half: 11 },
  { x: 180, z0: -90, z1: 74, half: 16 },
];

/** foam and slaps along each hull where the sea meets it; `k` 0..1 how hard (the rising tide), `hit` a frame of a
 * bigger slap running along the hulls */
export const HullWash: React.FC<{ t: number; level: number; hulls: Hull[]; k: number; hit?: number }> = ({ t, level, hulls, k, hit }) => {
  if (k < 0.02) return null;
  const slap = hit === undefined ? 0 : smooth(hit - 2, hit + 6, t) * (1 - smooth(hit + 10, hit + 40, t));
  const out: React.ReactNode[] = [];
  hulls.forEach((h, hi) => {
    const n = Math.max(4, Math.floor((h.z1 - h.z0) / 9));
    for (const side of [-1, 1]) for (let j = 0; j < n; j++) {
      const z = h.z0 + ((j + 0.5) / n) * (h.z1 - h.z0);
      const x = h.x + side * (h.half + 0.6);
      if (beachY(x, z) > level - 0.15) continue;
      const u = ((t * 0.03 + random(`hwsh${hi}${side}${j}`)) % 1);
      const s = (2.4 + 3.5 * u) * (1 + 0.8 * slap);
      const o = (0.35 + 0.4 * slap) * k * (0.7 + 0.3 * Math.sin(t * 0.21 + j)) * Math.sin(Math.PI * u);
      out.push(
        <sprite key={`${hi}${side}${j}`} position={[x + side * u * 2, level + 0.4 + (1.6 + 2.5 * slap) * Math.sin(Math.PI * u), z]} scale={[s * 1.6, s * 0.6, 1]}>
          <spriteMaterial map={glowTexture()} color={(j + hi) % 2 ? "#efe9dc" : "#d6c8ae"} transparent depthWrite={false} opacity={o} />
        </sprite>,
      );
    }
  });
  return <group>{out}</group>;
};

// ---- the gauge's sign -------------------------------------------------------------------------------------------

const signTex = (fig: string, src: string) => canvasTexture(`tide-sign-${fig}-${src}`, 1024, 1200, (g) => {
  g.fillStyle = "#f3eee0"; g.fillRect(0, 0, 1024, 1200);
  // hazard border
  g.fillStyle = "#f2c21b"; g.fillRect(0, 0, 1024, 60); g.fillRect(0, 1140, 1024, 60); g.fillRect(0, 0, 60, 1200); g.fillRect(964, 0, 60, 1200);
  g.fillStyle = "#151515";
  for (let i = -2; i < 24; i++) { g.beginPath(); g.moveTo(i * 60, 0); g.lineTo(i * 60 + 30, 0); g.lineTo(i * 60 - 10, 60); g.lineTo(i * 60 - 40, 60); g.fill(); g.beginPath(); g.moveTo(i * 60, 1140); g.lineTo(i * 60 + 30, 1140); g.lineTo(i * 60 - 10, 1200); g.lineTo(i * 60 - 40, 1200); g.fill(); }
  // the high-water line, the down arrow, the low-water line
  g.fillStyle = "#1f5fa8"; g.fillRect(120, 120, 784, 26); g.fillRect(120, 760, 784, 26);
  g.fillStyle = "#b8352a";
  g.fillRect(470, 160, 84, 430);
  g.beginPath(); g.moveTo(380, 580); g.lineTo(644, 580); g.lineTo(512, 745); g.closePath(); g.fill();
  // the figure, big, across the arrow
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "bold 300px Poppins, Arial, sans-serif";
  const tw = g.measureText(fig).width;
  const fs = Math.min(300, Math.floor((300 * 860) / Math.max(1, tw)));
  g.font = `bold ${fs}px Poppins, Arial, sans-serif`;
  g.lineWidth = 26; g.strokeStyle = "#f3eee0"; g.strokeText(fig, 512, 400);
  g.fillStyle = "#141414"; g.fillText(fig, 512, 400);
  // the sources line, painted small along the bottom
  if (src) {
    // one line per source part ("Data: X" / "month"), as big as the board allows
    const lines = src.split(" · ").length > 1 && src.length > 30 ? [src.split(" · ").slice(0, -1).join(" · "), src.split(" · ").slice(-1)[0]!] : [src];
    g.fillStyle = "#2b2b2b";
    lines.forEach((ln, i) => {
      g.font = "700 96px Poppins, Arial, sans-serif";
      const sw = g.measureText(ln).width;
      const ss = Math.min(96, Math.floor((96 * 880) / Math.max(1, sw)));
      g.font = `700 ${ss}px Poppins, Arial, sans-serif`;
      g.fillText(ln, 512, lines.length === 1 ? 960 : 900 + i * 120);
    });
  }
  // salt and rust
  for (let i = 0; i < 220; i++) {
    g.fillStyle = `rgba(${100 + Math.floor(random(`sr${i}`) * 60)},${60 + Math.floor(random(`sr2${i}`) * 30)},30,${0.04 + random(`sr3${i}`) * 0.1})`;
    g.fillRect(random(`sx${i}`) * 1024, random(`sy${i}`) * 1200, 2 + random(`ss${i}`) * 5, 6 + random(`sl${i}`) * 60);
  }
});

/** a steel-framed sign that swings down from its hinge on the gauge post, over the '?' board: `open` 0..1 (a spring
 * past 1 is fine), facing `yaw` (its face's normal is (sin yaw, 0, cos yaw)); hinge at `hinge` (beach metres) */
export const GaugeSign: React.FC<{ hinge: V3; yaw: number; open: number; fig: string; src?: string | null; w?: number; h?: number; glow?: number }> = ({ hinge, yaw, open, fig, src, w = 5.2, h = 6.1, glow = 0 }) => {
  if (open < 0.01) return null;
  const tex = signTex(fig, src ?? "");
  // folded: lying up flat over the hinge (face up); open: hanging down, face out
  const ang = (1 - open) * (Math.PI / 2);
  const steel = <meshStandardMaterial color="#7f8488" roughness={0.5} metalness={0.65} />;
  return (
    <group position={hinge} rotation-y={yaw}>
      <group rotation-x={-ang}>
        <mesh position={[0, 0, 0.05]} castShadow><boxGeometry args={[w + 0.3, 0.22, 0.22]} />{steel}</mesh>
        <mesh position={[0, -h / 2, -0.02]} castShadow><boxGeometry args={[w + 0.24, h + 0.24, 0.12]} />{steel}</mesh>
        <mesh position={[0, -h / 2, 0.05]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial map={tex} roughness={0.65} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.22 + 0.35 * clamp01(glow)} />
        </mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 - 0.3), 0.1, 0.05]}><cylinderGeometry args={[0.12, 0.12, 0.5, 10]} />{steel}</mesh>)}
      </group>
    </group>
  );
};

// ---- the mud the sea has just left ------------------------------------------------------------------------------

/** an overlay on the ground round (x, z): `wet` 0..1 a glassy shine of standing water on the mud, `dry` 0..1 the mud
 * drying lighter; hidden while the sea still covers the middle of it */
export const MudSheen: React.FC<{ level: number; wet: number; dry: number; x0?: number; x1?: number; z0?: number; z1?: number }> = ({ level, wet, dry, x0 = -75, x1 = 75, z0 = -150, z1 = 130 }) => {
  const r = useMemo(() => {
    const step = 2.5, nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step);
    const pos = new Float32Array((nx + 1) * (nz + 1) * 3), uv = new Float32Array((nx + 1) * (nz + 1) * 2), idx = new Uint32Array(nx * nz * 6);
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + i * step, z = z0 + j * step, v = j * (nx + 1) + i;
      pos.set([x, beachY(x, z) + 0.05, z], v * 3); uv.set([i / nx, j / nz], v * 2);
    }
    let n = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.set([a, c, b, b, c, d], n); n += 6; }
    return { pos, uv, idx };
  }, [x0, x1, z0, z1]);
  const show = level < beachY((x0 + x1) / 2, (z0 + z1) / 2) + 6;
  if (!show) return null;
  const mask = sheenMask();
  const geo = (
    <bufferGeometry onUpdate={(g) => g.computeVertexNormals()}>
      <bufferAttribute attach="attributes-position" args={[r.pos, 3]} />
      <bufferAttribute attach="attributes-uv" args={[r.uv, 2]} />
      <bufferAttribute attach="index" args={[r.idx, 1]} />
    </bufferGeometry>
  );
  return (
    <group>
      {wet > 0.01 && (
        <mesh receiveShadow>{geo}
          <meshStandardMaterial color="#3e342a" roughness={0.04} metalness={0.2} transparent depthWrite={false} alphaMap={mask} polygonOffset polygonOffsetUnits={-5} opacity={0.62 * clamp01(wet)} />
        </mesh>
      )}
      {dry > 0.01 && (
        <mesh receiveShadow>{geo}
          <meshStandardMaterial color="#b09c80" roughness={1} transparent depthWrite={false} alphaMap={mask} polygonOffset polygonOffsetUnits={-6} opacity={0.42 * clamp01(dry)} />
        </mesh>
      )}
    </group>
  );
};

export default {};
