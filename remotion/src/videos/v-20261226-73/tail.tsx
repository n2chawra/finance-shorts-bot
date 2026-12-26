// The machine's back half for v-20261226-73's Pipe and Rings beats: Thane creek cut open at z = 0 with the Mixshield in
// its bore (cut open toward the camera, the chambers full of slurry), the discharge line shown sliced along its length
// so the brown slurry and the crushed rock can be seen streaming in it (from the suction intake at the chamber's floor,
// back through the erector's centre, a hose at the tail, then the tunnel's own pipe back toward the Thane shore), the
// key segment the erector carries, the segment feeder, dust puffs and clods. Machine pieces are given in the
// Mixshield's own metres (cutterhead face x = 0, axis y = 6.8); `mw` puts them in creek metres, `su` in stage units.
//
// The machine stands half a metre short of the creek's face (creekFace) so its newest ring meets the tunnel's own
// rings exactly; `adv` is how far it has pushed forward off that ring (metres).
import React, { useMemo } from "react";
import { Freeze, random } from "remotion";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { CREEK, CreekScale, creekFace, ThaneCreek } from "../../three/daylight/thanecreek";
import { Mixshield, MIXSHIELD, type MixshieldProps } from "../../three/daylight/mixshield";
import { concreteMap, waterStreaks } from "../../three/daylight/materials";
import { CamNow } from "../../three/daylight/jamnagar";
import { BevelGeometry } from "../../three/Bevel";
import { cameraPose, type CamKey } from "../../three/Camera3D";
import { SHOT_SIZE, wordCamera, type CamAnchor, type ShotSize, type WordCam } from "../../three/Director";

export const MS = MIXSHIELD;
export const A = MS.axis;
export const S = CREEK.S;
const PI = Math.PI;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const sm = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => { const x = clamp01(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
/** 0 before `at`, eased to 1 over `len` frames */
export const k01 = (f: number, at: number, len: number) => ease((f - at) / Math.max(1, len));
/** a hump 0 → 1 → 0 over `len` frames from `at` */
export const bump = (f: number, at: number, len: number) => (f < at || f > at + len ? 0 : Math.sin(((f - at) / len) * PI));
const rnd = (s: string, i: number) => random(`tail73:${s}:${i}`);

// ---- where things are ---------------------------------------------------------------------------------------------

/** the machine's origin (its cutterhead face) in creek metres: half a metre short of the bored face */
const FACE0 = creekFace().at;
export const OX = FACE0[0] - 0.5;
export const OY = FACE0[1] - A;
/** machine metres → creek metres, the machine pushed `adv` metres forward */
export const mw = (p: V3, adv = 0): V3 => [OX + adv + p[0], OY + p[1], p[2]];
/** machine metres → stage units */
export const su = (p: V3, adv = 0): V3 => { const w = mw(p, adv); return [w[0] * S, w[1] * S, w[2] * S]; };
/** a point on a circle round the machine's axis (the model's lathe angle: pi/2 the invert, 3pi/2 the crown, 0 toward +z) */
export const polar = (x: number, r: number, phi: number): V3 => [x, A - r * Math.sin(phi), r * Math.cos(phi)];

/** the newest ring's state the two beats share: six segments placed, the key still on the erector at the invert */
export const RINGS_OPEN = 2 + 6.02 / 7;
export const KEY = MS.keyAngle;
/** the erector's reach while the key still rests on the feeder, and the feeder deck's top then */
export const REACH0 = 0.18;
const gripR = (reach: number) => 4.92 + (MS.ringRi - 0.06 - 4.92) * clamp01(reach);
export const DECK_TOP0 = A - (gripR(REACH0) + 0.56);

/** the cutterhead's turn: steady, a little faster while the machine pushes */
export const spinAt = (f: number, extra = 0) => 1.0 + f * 0.03 + extra;

// ---- the camera ---------------------------------------------------------------------------------------------------

/** an anchor that puts the camera exactly at `from` (machine metres) when framed at `size` */
export function anchorAt(look: V3, from: V3, size: ShotSize, adv = 0): CamAnchor {
  const l = su(look, adv), p = su(from, adv);
  const dir: V3 = [p[0] - l[0], p[1] - l[1], p[2] - l[2]];
  return { look: l, dir, d: Math.hypot(dir[0], dir[1], dir[2]) / SHOT_SIZE[size] };
}
export type Pose = { pos: V3; look: V3; fov: number };
export const FOV = 40;
/** Pipe's last framing (and Rings' first): the chamber's medium panned back along the sliced discharge line, the slurry
 * and the crushed rock racing through it toward the tail and the tunnel */
export const PIPE_END_FROM: V3 = [-20.3, 8.4, 15.2];
export const PIPE_END_LOOK: V3 = [-7.2, 3.4, -0.2];
export const PIPE_END: Pose = { pos: su(PIPE_END_FROM), look: su(PIPE_END_LOOK), fov: FOV };

/** params.camera (sizes on words) with an anchor name per entry, in order */
export function camsFrom(params: unknown, names: string[], fallback: WordCam[]): WordCam[] {
  const list = (params as { camera?: WordCam[] } | undefined)?.camera;
  const src = Array.isArray(list) && list.length ? list : fallback;
  return src.map((c, i) => ({ ...c, on: names[Math.min(i, names.length - 1)] }));
}

/** the parked word camera's pose at frame f; `lead`: open on that pose and glide to the first framing by `leadLen` */
export function poseAt(f: number, events: Record<string, number>, cams: WordCam[], anchors: Record<string, CamAnchor>, lead?: Pose, leadLen = 22): Pose {
  let keys: CamKey[] = wordCamera(events, cams, anchors, 30, FOV);
  if (lead && keys.length) {
    keys = keys.map((k, i) => (i === 0 ? { ...k, f: Math.max(k.f, leadLen) } : k));
    keys.unshift({ f: 0, pos: lead.pos, look: lead.look, fov: lead.fov });
  }
  return cameraPose(keys, f);
}

/** a short jolt of the camera (stage units) on an impact */
export function shaken(pose: Pose, f: number, at: number, amt = 0.012, len = 10): Pose {
  const k = bump(f, at, len) * Math.cos((f - at) * 1.9);
  return { ...pose, pos: [pose.pos[0] + k * amt, pose.pos[1] + k * amt * 0.7, pose.pos[2]] };
}

// ---- the stage ----------------------------------------------------------------------------------------------------

/** morning sun from the front-right (the same light as the creek beats), so the cut section takes it */
const TAIL_SUN: V3 = [24, 17, 19];

/** the stage, the camera, the creek cut open (surface pieces off: the camera stays under ground); children in creek metres */
export const TailWorld: React.FC<{ f: number; pose: Pose; focus?: V3 | null; bokeh?: number; children?: React.ReactNode }> = ({ f, pose, focus = null, bokeh = 2.2, children }) => {
  const dist = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
  return (
    <Freeze frame={f}>
      <DayStage sun={TAIL_SUN} fog={{ near: dist + 4, far: dist + 30 }} fogColor="#433b32" shadowBox={Math.max(1.6, Math.min(8, dist * 0.8))} shadowAt={pose.look}
        quality="fast" softShadows={0} focus={focus} bokeh={bokeh}>
        <CamNow pose={pose} />
        <CreekScale>
          <ThaneCreek t={f + 40} boats={false} city={false} birds={false} lights={1} />
          {children}
        </CreekScale>
      </DayStage>
    </Freeze>
  );
};

/** the Mixshield in its bore, cut open, full of slurry, no gantries (the creek's own tunnel runs on behind it);
 * children in machine metres move with it */
export const TailMachine: React.FC<MixshieldProps & { adv?: number; children?: React.ReactNode }> = ({ adv = 0, children, ...rest }) => (
  <group position={mw([0, 0, 0], adv)}>
    <Mixshield cut={1} slurry={1} gantries={0} trough={false} holding={0} {...rest} />
    {children}
  </group>
);

/** warm work lights thrown into the cut (creek metres); `at` machine metres */
export const WorkLamp: React.FC<{ at: V3; adv?: number; k?: number; reach?: number }> = ({ at, adv = 0, k = 1, reach = 18 }) => (
  <pointLight position={mw(at, adv)} intensity={0.55 * k} distance={reach * S} decay={2} color="#ffe2b8" />
);

// ---- geometry builders (plain arrays; no three import) -----------------------------------------------------------

type P2 = [number, number];
type Samp = { p: P2[]; s: number[]; n: P2[]; len: number };
const sub2 = (a: P2, b: P2): P2 => [a[0] - b[0], a[1] - b[1]];
const len2 = (a: P2) => Math.hypot(a[0], a[1]);
const nrm2 = (a: P2): P2 => { const l = len2(a) || 1; return [a[0] / l, a[1] / l]; };

/** a path through `pts` with its corners rounded (radius rc), sampled about every `step` metres */
function samplePath(pts: P2[], rc: number, step = 0.35): Samp {
  const raw: P2[] = [pts[0]!];
  const lineTo = (a: P2, b: P2) => {
    const L = len2(sub2(b, a));
    const k = Math.max(1, Math.ceil(L / step));
    for (let i = 1; i <= k; i++) raw.push([lerp(a[0], b[0], i / k), lerp(a[1], b[1], i / k)]);
  };
  let cur = pts[0]!;
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1]!, b = pts[i]!, c = pts[i + 1]!;
    const d1 = nrm2(sub2(b, a)), d2 = nrm2(sub2(c, b));
    const r = Math.min(rc, len2(sub2(b, a)) / 2, len2(sub2(c, b)) / 2);
    const p1: P2 = [b[0] - d1[0] * r, b[1] - d1[1] * r], p2: P2 = [b[0] + d2[0] * r, b[1] + d2[1] * r];
    lineTo(cur, p1);
    for (let j = 1; j <= 8; j++) {
      const t = j / 8, u = 1 - t;
      raw.push([u * u * p1[0] + 2 * u * t * b[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * b[1] + t * t * p2[1]]);
    }
    cur = p2;
  }
  lineTo(cur, pts[pts.length - 1]!);
  const s: number[] = [0];
  for (let i = 1; i < raw.length; i++) s.push(s[i - 1]! + len2(sub2(raw[i]!, raw[i - 1]!)));
  const n: P2[] = raw.map((_, i) => {
    const a = raw[Math.max(0, i - 1)]!, b = raw[Math.min(raw.length - 1, i + 1)]!;
    const t = nrm2(sub2(b, a));
    return [-t[1], t[0]];
  });
  return { p: raw, s, n, len: s[s.length - 1]! };
}
/** the point and normal at distance d along a sampled path */
function along(sp: Samp, d: number): { p: P2; n: P2 } {
  const x = Math.min(sp.len, Math.max(0, d));
  let lo = 0, hi = sp.s.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (sp.s[mid]! <= x) lo = mid; else hi = mid; }
  const t = (x - sp.s[lo]!) / Math.max(1e-6, sp.s[hi]! - sp.s[lo]!);
  const a = sp.p[lo]!, b = sp.p[hi]!;
  return { p: [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], n: sp.n[lo]! };
}
type Arrays = { pos: Float32Array; nor: Float32Array; uv: Float32Array };
/** a flat band facing +z along the path between normal offsets a and b, for samples [0, k1) */
function ribbon(sp: Samp, a: number, b: number, k1: number, vScale: number): Arrays {
  const k = Math.max(0, Math.min(sp.p.length - 1, k1));
  const pos = new Float32Array(k * 18), nor = new Float32Array(k * 18), uv = new Float32Array(k * 12);
  for (let i = 0; i < k; i++) {
    const p0 = sp.p[i]!, p1 = sp.p[i + 1]!, n0 = sp.n[i]!, n1 = sp.n[i + 1]!;
    const A0 = [p0[0] + n0[0] * a, p0[1] + n0[1] * a], B0 = [p0[0] + n0[0] * b, p0[1] + n0[1] * b];
    const A1 = [p1[0] + n1[0] * a, p1[1] + n1[1] * a], B1 = [p1[0] + n1[0] * b, p1[1] + n1[1] * b];
    const v0 = sp.s[i]! / vScale, v1 = sp.s[i + 1]! / vScale;
    // two triangles, wound to face +z whichever way the path turns
    let tri = [[A0, 0, v0], [A1, 0, v1], [B1, 1, v1], [A0, 0, v0], [B1, 1, v1], [B0, 1, v0]] as [number[], number, number][];
    const cz = (A1[0]! - A0[0]!) * (B1[1]! - A0[1]!) - (A1[1]! - A0[1]!) * (B1[0]! - A0[0]!);
    if (cz < 0) tri = [tri[0]!, tri[2]!, tri[1]!, tri[3]!, tri[5]!, tri[4]!];
    tri.forEach(([q, u, v], j) => {
      pos[i * 18 + j * 3] = q[0]!; pos[i * 18 + j * 3 + 1] = q[1]!; pos[i * 18 + j * 3 + 2] = 0;
      nor[i * 18 + j * 3 + 2] = 1;
      uv[i * 12 + j * 2] = u; uv[i * 12 + j * 2 + 1] = v;
    });
  }
  return { pos, nor, uv };
}
const Geo: React.FC<{ g: Arrays }> = ({ g }) => (
  <bufferGeometry>
    <bufferAttribute attach="attributes-position" args={[g.pos, 3]} />
    <bufferAttribute attach="attributes-normal" args={[g.nor, 3]} />
    <bufferAttribute attach="attributes-uv" args={[g.uv, 2]} />
  </bufferGeometry>
);

/** a quad's two triangles into the lists, wound so their front faces along `n` */
function quad(out: { p: number[]; n: number[]; uv: number[] }, a: V3, b: V3, c: V3, d: V3, n: V3, uvs: [P2, P2, P2, P2]) {
  const u: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v: V3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const cr: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const flip = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0;
  const tris: [V3, P2][] = flip
    ? [[a, uvs[0]], [c, uvs[2]], [b, uvs[1]], [a, uvs[0]], [d, uvs[3]], [c, uvs[2]]]
    : [[a, uvs[0]], [b, uvs[1]], [c, uvs[2]], [a, uvs[0]], [c, uvs[2]], [d, uvs[3]]];
  for (const [q, t] of tris) { out.p.push(...q); out.n.push(...n); out.uv.push(...t); }
}
const toArrays = (o: { p: number[]; n: number[]; uv: number[] }): Arrays => ({ pos: new Float32Array(o.p), nor: new Float32Array(o.n), uv: new Float32Array(o.uv) });

/** a ring segment's solid (radii ri..ro, lathe angles a0..a1, x0..x1), round the machine's axis at y = 0 */
function sectorArrays(ri: number, ro: number, a0: number, a1: number, x0: number, x1: number, segs = 10): Arrays {
  const o = { p: [] as number[], n: [] as number[], uv: [] as number[] };
  const pt = (x: number, r: number, f: number): V3 => [x, -r * Math.sin(f), r * Math.cos(f)];
  const rad = (f: number): V3 => [0, -Math.sin(f), Math.cos(f)];
  for (let j = 0; j < segs; j++) {
    const f0 = lerp(a0, a1, j / segs), f1 = lerp(a0, a1, (j + 1) / segs), fm = (f0 + f1) / 2;
    const u0 = (f0 * ro) / 2, u1 = (f1 * ro) / 2;
    quad(o, pt(x0, ro, f0), pt(x1, ro, f0), pt(x1, ro, f1), pt(x0, ro, f1), rad(fm), [[x0 / 2, u0], [x1 / 2, u0], [x1 / 2, u1], [x0 / 2, u1]]);
    const ni = rad(fm).map((c) => -c) as V3;
    quad(o, pt(x0, ri, f0), pt(x1, ri, f0), pt(x1, ri, f1), pt(x0, ri, f1), ni, [[x0 / 2, u0], [x1 / 2, u0], [x1 / 2, u1], [x0 / 2, u1]]);
    for (const [x, nx] of [[x0, -1], [x1, 1]] as [number, number][]) {
      quad(o, pt(x, ri, f0), pt(x, ro, f0), pt(x, ro, f1), pt(x, ri, f1), [nx, 0, 0], [[ri / 2, u0], [ro / 2, u0], [ro / 2, u1], [ri / 2, u1]]);
    }
  }
  for (const [f, sgn] of [[a0, 1], [a1, -1]] as [number, number][]) {
    const n: V3 = [0, sgn * Math.cos(f), sgn * Math.sin(f)];
    quad(o, pt(x0, ri, f), pt(x1, ri, f), pt(x1, ro, f), pt(x0, ro, f), n, [[0, 0], [1, 0], [1, 0.25], [0, 0.25]]);
  }
  return toArrays(o);
}

/** a round tube through `pts` (Catmull-Rom), radius r */
function tubeArrays(pts: V3[], r: number, n = 40, radial = 12): Arrays {
  const cr = (t: number): V3 => {
    const m = pts.length - 1, x = Math.min(m - 1e-6, Math.max(0, t * m)), i = Math.floor(x), u = x - i;
    const p0 = pts[Math.max(0, i - 1)]!, p1 = pts[i]!, p2 = pts[Math.min(m, i + 1)]!, p3 = pts[Math.min(m, i + 2)]!;
    const c = (a: number, b: number, cc: number, d: number) => 0.5 * (2 * b + (-a + cc) * u + (2 * a - 5 * b + 4 * cc - d) * u * u + (-a + 3 * b - 3 * cc + d) * u * u * u);
    return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1]), c(p0[2], p1[2], p2[2], p3[2])];
  };
  const P = Array.from({ length: n + 1 }, (_, i) => cr(i / n));
  const T = P.map((_, i) => {
    const a = P[Math.max(0, i - 1)]!, b = P[Math.min(n, i + 1)]!;
    const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...d) || 1;
    return [d[0] / l, d[1] / l, d[2] / l] as V3;
  });
  const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  let N = unit(cross(T[0]!, Math.abs(T[0]![1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
  const frames: [V3, V3][] = [];
  for (let i = 0; i <= n; i++) {
    const t = T[i]!; const dot = N[0] * t[0] + N[1] * t[1] + N[2] * t[2];
    N = unit([N[0] - t[0] * dot, N[1] - t[1] * dot, N[2] - t[2] * dot]);
    frames.push([N, cross(t, N)]);
  }
  const o = { p: [] as number[], n: [] as number[], uv: [] as number[] };
  const ringPt = (i: number, j: number): [V3, V3] => {
    const th = (j / radial) * PI * 2, [Nn, B] = frames[i]!, c = Math.cos(th), s = Math.sin(th);
    const d: V3 = [Nn[0] * c + B[0] * s, Nn[1] * c + B[1] * s, Nn[2] * c + B[2] * s];
    return [[P[i]![0] + d[0] * r, P[i]![1] + d[1] * r, P[i]![2] + d[2] * r], d];
  };
  for (let i = 0; i < n; i++) for (let j = 0; j < radial; j++) {
    const [a, na] = ringPt(i, j), [b] = ringPt(i + 1, j), [c] = ringPt(i + 1, j + 1), [d] = ringPt(i, j + 1);
    const [, nc] = ringPt(i + 1, j + 1);
    const nm: V3 = unit([na[0] + nc[0], na[1] + nc[1], na[2] + nc[2]]);
    quad(o, a, b, c, d, nm, [[i / n, j / radial], [(i + 1) / n, j / radial], [(i + 1) / n, (j + 1) / radial], [i / n, (j + 1) / radial]]);
  }
  return toArrays(o);
}

// ---- the sliced discharge line ------------------------------------------------------------------------------------

/** the discharge line inside the machine (machine metres, x and y; it runs in the plane z = 0): the suction intake at
 * the chamber's floor, back under the bulkhead, up, and back through the erector's open centre (the model's own path) */
export const DIS_PATH: P2[] = [[-2.62, A - 5.95], [-7.8, A - 5.95], [-7.8, A - 0.65], [-12.4, A - 0.65]];
export const DIS_R = 0.28;
export const DIS_Z = DIS_R + 0.035;
export const DIS_LEN = samplePath(DIS_PATH, DIS_R * 2.2).len;
/** the run hidden inside the stub and the tail hose between the machine's line and the tunnel's pipe (metres) */
export const HIDE = 7;
/** the tunnel's discharge pipe (creek metres): on brackets low on the far wall, from the rings' end back to the shore */
export const TP = { y: CREEK.axis - 2.7, z: -Math.sqrt(CREEK.Ri * CREEK.Ri - 2.7 * 2.7) + 0.5, r: 0.32, x0: CREEK.faceX - CREEK.machineLen, x1: CREEK.start + 1 };
/** and its feed pipe above it */
export const TF = { y: CREEK.axis - 1.75, z: -Math.sqrt(CREEK.Ri * CREEK.Ri - 1.75 * 1.75) + 0.5, r: 0.27 };
export const TUNNEL_PATH: P2[] = [[TP.x0, TP.y], [TP.x1, TP.y]];

const SLURRY = "#7a5432";
const streakCache = new Map<string, ReturnType<typeof waterStreaks>>();
/** a streaked map for one pipe's slurry (its own copy, so each pipe can flow at its own speed) */
function streaks(key: string) {
  let t = streakCache.get(key);
  if (!t) { t = waterStreaks().clone(); t.needsUpdate = true; streakCache.set(key, t); }
  return t;
}

/**
 * A pipe sliced open toward the camera along its length: the cut walls (red section edges), the dark bore and, up to
 * `front` metres along it, brown slurry streaming with bits of crushed rock in it. The path lies in the plane z = `z`
 * (just in front of the pipe it slices); `flow` metres a frame; `t` the frame.
 */
export const SectionPipe: React.FC<{ id: string; path: P2[]; z: number; r: number; front: number; t: number; flow: number; bits?: number; rc?: number; bitSize?: number }> = ({
  id, path, z, r, front, t, flow, bits = 60, rc, bitSize = 1,
}) => {
  const sp = useMemo(() => samplePath(path, rc ?? r * 2.2), [path, r, rc]);
  const w = r * 0.18;
  const n = sp.p.length - 1;
  const walls = useMemo(() => [ribbon(sp, r - w, r, n, 1), ribbon(sp, -r, -r + w, n, 1)], [sp, r, w, n]);
  const bore = useMemo(() => ribbon(sp, -r + w, r - w, n, 1), [sp, r, w, n]);
  let kF = 0;
  while (kF < n && sp.s[kF + 1]! <= front) kF++;
  const slurry = useMemo(() => (kF > 0 ? ribbon(sp, -r + w, r - w, kF, r * 6) : null), [sp, r, w, kF]);
  const tex = streaks(`sp-${id}`);
  tex.offset.y = -(t * flow) / (r * 6);
  const head = front > 0.05 && front < sp.len ? along(sp, front) : null;
  const pieces = useMemo(() => Array.from({ length: bits }, (_, i) => ({
    base: rnd(`${id}b`, i) * sp.len, off: (rnd(`${id}o`, i) * 2 - 1) * (r - w) * 0.7, size: (0.035 + rnd(`${id}s`, i) * 0.05) * bitSize, sp: 0.85 + 0.3 * rnd(`${id}v`, i),
    col: rnd(`${id}c`, i) > 0.5 ? "#4f463c" : "#6b5d4c", rot: rnd(`${id}r`, i) * 6,
  })), [bits, id, sp.len, r, w, bitSize]);
  return (
    <group position={[0, 0, z]}>
      {walls.map((g, i) => <mesh key={i}><Geo g={g} /><meshStandardMaterial color="#b8402c" roughness={0.6} metalness={0.2} /></mesh>)}
      <mesh position={[0, 0, -0.004]}><Geo g={bore} /><meshStandardMaterial color="#2a2623" roughness={0.5} metalness={0.6} /></mesh>
      {slurry ? (
        <mesh key={kF} position={[0, 0, 0.004]}>
          <Geo g={slurry} />
          <meshStandardMaterial map={tex} color={SLURRY} roughness={0.22} metalness={0.05} />
        </mesh>
      ) : null}
      {/* the slurry's rounded front, wet, pushing on */}
      {head ? (
        <mesh position={[head.p[0], head.p[1], 0.01]} scale={[r * 0.55, r - w, 0.05]} rotation-z={Math.atan2(head.n[1], head.n[0])}>
          <sphereGeometry args={[1, 16, 10]} />
          <meshStandardMaterial color="#9a7a55" roughness={0.15} />
        </mesh>
      ) : null}
      {/* crushed rock carried along in it */}
      {pieces.map((b, i) => {
        const d = (b.base + t * flow * b.sp) % sp.len;
        const vis = d < front - 0.1;
        const q = along(sp, d);
        return (
          <mesh key={i} visible={vis} position={[q.p[0] + q.n[0] * b.off, q.p[1] + q.n[1] * b.off, 0.03]} rotation={[b.rot, b.rot * 0.7 + t * 0.2, b.rot * 1.3]} scale={b.size}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={b.col} roughness={0.8} flatShading />
          </mesh>
        );
      })}
    </group>
  );
};

/** the flexible hoses at the tail from the machine's slurry stubs to the tunnel's pipes (creek metres; `adv` moves the
 * machine end, the tunnel end stays) */
export const TailHoses: React.FC<{ adv: number }> = ({ adv }) => {
  const q = Math.round(adv * 20) / 20;
  const hoses = useMemo(() => {
    const out: { g: Arrays; col: string }[] = [];
    for (const [sy, pipe, col] of [[3.47, TP, "#26211d"], [2.72, TF, "#1e2226"]] as [number, { y: number; z: number }, string][]) {
      const s0 = mw([-14.0, sy, 3.25], q), e = [CREEK.faceX - CREEK.machineLen, pipe.y, pipe.z] as V3;
      const pts: V3[] = [
        s0, [s0[0] + 0.5, s0[1] - 0.45, 3.0], [s0[0] + 0.8, s0[1] - 1.6, 1.0],
        [lerp(s0[0] + 0.6, e[0] + 1.0, 0.5), lerp(s0[1] - 1.2, e[1], 0.4), -2.6], [e[0] + 0.7, e[1], e[2]], e,
      ];
      out.push({ g: tubeArrays(pts, sy > 3 ? 0.27 : 0.23, 44, 12), col });
    }
    return out;
  }, [q]);
  return (
    <group>
      {hoses.map((h, i) => <mesh key={`${i}-${q}`} castShadow><Geo g={h.g} /><meshStandardMaterial color={h.col} roughness={0.85} /></mesh>)}
    </group>
  );
};

// ---- the key segment, the feeder --------------------------------------------------------------------------------

const concrete = () => concreteMap([1, 1], "#bdb7aa");

/** the key segment on the erector's gripper at lathe angle `ang` and reach `reach` (machine metres); only the part
 * behind the cut (lathe angles pi/2..3pi/2) is drawn, like the rings it goes into */
export const KeySeg: React.FC<{ ang: number; reach: number; x?: number; glow?: number }> = ({ ang, reach, x = MS.erectorX, glow = 0 }) => {
  const ri = gripR(reach) + 0.06, ro = ri + (MS.ringRo - MS.ringRi);
  const half = KEY / 2 - 0.006;
  const a0 = Math.max(PI / 2, ang - half), a1 = Math.min(1.5 * PI, ang + half);
  const kq = `${Math.round(a0 * 400)}-${Math.round(a1 * 400)}-${Math.round(ri * 200)}`;
  const g = useMemo(() => (a1 > a0 + 0.005 ? sectorArrays(ri, ro, a0, a1, -MS.ringW / 2, MS.ringW / 2, 8) : null), [kq]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!g) return null;
  const mid = Math.min(a1, Math.max(a0, ang));
  return (
    <group position={[x, A, 0]}>
      <mesh key={kq} castShadow receiveShadow><Geo g={g} /><meshStandardMaterial map={concrete()} color="#d6d0c3" roughness={0.88} emissive="#ffb347" emissiveIntensity={0.6 * glow} /></mesh>
      {/* bolt pockets and the lifting socket on its inner face, the black gasket along its outer edges */}
      {[-0.55, 0.55].map((dx) => {
        const p = polar(dx, ri - 0.004, mid);
        return <mesh key={dx} position={[p[0], p[1] - A, p[2]]} rotation-x={mid - PI / 2}><boxGeometry args={[0.28, 0.03, 0.2]} /><meshStandardMaterial color="#4f4c46" roughness={0.9} /></mesh>;
      })}
      {(() => { const p = polar(0, ri - 0.004, mid); return <mesh position={[p[0], p[1] - A, p[2]]} rotation-x={mid - PI / 2}><cylinderGeometry args={[0.09, 0.09, 0.04, 16]} /><meshStandardMaterial color="#2b2a28" roughness={0.6} metalness={0.5} /></mesh>; })()}
      {[a0 + 0.004, a1 - 0.004].map((f, i) => {
        const p = polar(0, ro - 0.1, f);
        return <mesh key={i} position={[p[0], p[1] - A, p[2]]} rotation-x={f - PI / 2}><boxGeometry args={[MS.ringW - 0.1, 0.05, 0.03]} /><meshStandardMaterial color="#151515" roughness={0.9} /></mesh>;
      })}
    </group>
  );
};

/** the segment feeder under the erector: a yellow deck on two lifting cylinders at the invert; `drop` lowers it (metres) */
export const Feeder: React.FC<{ drop: number; f?: number; hit?: number }> = ({ drop, f = 0, hit }) => {
  // on `hit` (the segment lifting off) the unloaded deck springs up a little before it drops away
  const top = DECK_TOP0 - drop + (hit === undefined ? 0 : bump(f, hit, 10) * 0.05), floor = A - MS.ringRi;
  const x = MS.erectorX;
  return (
    <group>
      <mesh position={[x, top - 0.08, -0.15]} castShadow receiveShadow>
        <BevelGeometry args={[2.3, 0.16, 1.5]} radius={0.03} />
        <meshStandardMaterial color="#d9a21e" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* rubber pads the segment sits on */}
      {[-0.7, 0.7].map((dx) => <mesh key={dx} position={[x + dx, top + 0.005, -0.15]}><boxGeometry args={[0.35, 0.02, 1.2]} /><meshStandardMaterial color="#1b1b1b" roughness={0.9} /></mesh>)}
      {[-0.65, 0.65].map((dx) => {
        const h = Math.max(0.06, top - 0.16 - floor);
        return (
          <group key={dx}>
            <mesh position={[x + dx, floor + h / 2, -0.15]}><cylinderGeometry args={[0.09, 0.11, h, 16]} /><meshStandardMaterial color="#e0e3e6" roughness={0.12} metalness={1} /></mesh>
            <mesh position={[x + dx, floor + 0.08, -0.15]}><cylinderGeometry args={[0.15, 0.15, 0.16, 16]} /><meshStandardMaterial color="#d9a21e" roughness={0.5} metalness={0.3} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// ---- rock, dust, clods ----------------------------------------------------------------------------------------------

/** hex colour mix */
export function mix(a: string, b: string, t: number): string {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const x = h(a), y = h(b), k = clamp01(t);
  return `#${x.map((v, i) => Math.round(lerp(v, y[i]!, k)).toString(16).padStart(2, "0")).join("")}`;
}

/** a lump of weathered rock (three overlapping facets, wet and muddy); `tint` 0..1 toward the slurry's colour */
export const Lump: React.FC<{ at: V3; size: number; rot: V3; seed: string; tint?: number; f?: number; hit?: number }> = ({ at, size, rot, seed, tint = 0, f = 0, hit }) => {
  // on `hit` (the frame it strikes something) it squashes and rebounds
  const sq = hit === undefined ? 0 : bump(f, hit, 8) * 0.22;
  const col = mix("#62594e", SLURRY, tint), mud = mix("#7b6446", SLURRY, tint);
  const parts = useMemo(() => [0, 1, 2].map((i) => ({
    o: [(rnd(seed, i) - 0.5) * 0.5, (rnd(seed, i + 7) - 0.5) * 0.4, (rnd(seed, i + 13) - 0.5) * 0.5] as V3,
    s: [0.7 + rnd(seed, i + 3) * 0.4, 0.55 + rnd(seed, i + 5) * 0.35, 0.65 + rnd(seed, i + 9) * 0.4] as V3,
    r: [rnd(seed, i + 11) * 6, rnd(seed, i + 17) * 6, rnd(seed, i + 19) * 6] as V3,
  })), [seed]);
  return (
    <group position={at} scale={[size * (1 + sq), size * (1 - sq), size * (1 + sq)]}>
      <group rotation={rot}>
      {parts.map((q, i) => (
        <mesh key={i} position={q.o} scale={q.s} rotation={q.r} castShadow>
          <icosahedronGeometry args={[1, i === 0 ? 1 : 0]} />
          <meshStandardMaterial color={i === 2 ? mud : col} roughness={i === 2 ? 0.35 : 0.8} metalness={0.05} flatShading />
        </mesh>
      ))}
      </group>
    </group>
  );
};

/** puffs of dust or silt that bloom and fade: each burst at its frame */
export const Puffs: React.FC<{ f: number; bursts: { at: V3; f0: number; n?: number; size?: number; spread?: number; color?: string; life?: number; rise?: number }[]; seed: string }> = ({ f, bursts, seed }) => (
  <group>
    {bursts.flatMap((b, bi) => {
      const life = b.life ?? 22, n = b.n ?? 6, size = b.size ?? 0.25, spread = b.spread ?? 0.4;
      const u = (f - b.f0) / life;
      if (u < 0 || u > 1) return [];
      return Array.from({ length: n }, (_, i) => {
        const d: V3 = [rnd(`${seed}${bi}x`, i) - 0.5, rnd(`${seed}${bi}y`, i) - 0.3, rnd(`${seed}${bi}z`, i) * 0.8 + 0.2];
        const g = Math.sqrt(u);
        const p: V3 = [b.at[0] + d[0] * spread * g, b.at[1] + d[1] * spread * g + (b.rise ?? 0.15) * u, b.at[2] + d[2] * spread * g];
        return (
          <mesh key={`${bi}-${i}`} position={p} scale={size * (0.5 + 0.8 * g) * (0.7 + 0.5 * rnd(`${seed}${bi}s`, i))}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshStandardMaterial color={b.color ?? "#b9b2a6"} roughness={1} transparent opacity={0.55 * (1 - u) * (1 - u)} depthWrite={false} />
          </mesh>
        );
      });
    })}
  </group>
);

/** clay clods spilling out where the cutterhead bites into the section (creek metres): spawned from `t0` to `t1`
 * along the cut plane at the face line `faceAt(f)`, thrown out toward the camera and falling */
export const FaceSpill: React.FC<{ f: number; t0: number; t1: number; faceAt: (f: number) => number; n?: number }> = ({ f, t0, t1, faceAt, n = 34 }) => {
  const floor = CREEK.axis - CREEK.Rb + 0.2;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const ts = lerp(t0, t1, rnd("sp", i));
        const age = f - ts;
        if (age < 0 || age > 36) return null;
        const th = PI * (0.15 + 0.7 * rnd("st", i)) * (rnd("ss", i) > 0.5 ? 1 : -1);
        const x0 = faceAt(ts) - 0.15, y0 = CREEK.axis + CREEK.Rb * 0.92 * Math.sin(th), z0 = 0.15;
        const vx = 0.02 + 0.03 * rnd("vx", i), vz = 0.05 + 0.05 * rnd("vz", i), vy = 0.02 * rnd("vy", i);
        const y = Math.max(floor, y0 + vy * age - 0.009 * age * age);
        const size = 0.12 + 0.2 * rnd("sz", i);
        return (
          <mesh key={i} position={[x0 - vx * age, y, z0 + vz * Math.min(age, 20)]} rotation={[age * 0.2, i, age * 0.13]} scale={[size, size * 0.75, size]}>
            <icosahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={rnd("sc", i) > 0.5 ? "#7d6d58" : "#6a5c4a"} roughness={0.9} flatShading />
          </mesh>
        );
      })}
    </group>
  );
};

/** the thrust shoes the cut leaves in view (machine metres at the shoe face, lathe angles) */
export const SHOES: number[] = Array.from({ length: 15 }, (_, k) => (k / 15) * PI * 2 + PI / 15).filter((c) => c > PI / 2 + 0.1 && c < 1.5 * PI - 0.1);

export default {};
