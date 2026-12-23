// The Motera set's stage and small pieces (first made for v-20261224-71, the Narendra Modi Stadium roof Short): the
// daylight stage for an Ahmedabad afternoon (a warm, dusty sun from the west, haze over the plain), camera keys in metres
// for the whole bowl (`KB`, motera.tsx's MoteraScale) and for the one roof sector (`KS`, moterabay.tsx's SectorScale),
// the bowl behind the sector (`SectorBowl`: the whole stadium with the sector's own slice cut out, fitted round it), a
// crowd in the bowl's seats (a Mexican wave can run round it) and on the sector's rows (leaning back when the edge comes
// down), a cricket ball hit for six with its trail, a bicycle wheel drawn in light laid over the roof (its laced spokes
// turning into the radial cables), pull arrows running out along every cable, a glow running round a ring, a glow on
// one roof bay, a measuring line, an LED screen whose text is a prop. The models themselves are in motera.tsx and
// moterabay.tsx (never edited here). Pure functions of their props (no clocks, no Math.random); no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage } from "./stage";
import type { V3 } from "./stage";
import { MOT, MoteraGrounds, MoteraStadium, TIERS, motAt, ms } from "./motera";
import { SEC, onRing, sector, upperCable } from "./moterabay";
import type { PathKey } from "./jamnagar";

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** 0..1..0 over `len` frames from `hit`: a piece acting on its word (a flash, a surge, a punch) */
export const kickAt = (f: number, hit: number | undefined, len = 14) => (hit === undefined || f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));
/** the angle between two spokes of the sector model */
export const DTH = SEC.spacing / SEC.R;
/** the polar angle of the bowl's hero sector (the +z side): every close beat on the bowl happens here */
export const HERO = Math.PI / 2;
/** a point on the bowl's hero spoke (x = 0): offset `d` from the field edge, height `y` (metres) */
export const hero = (d: number, y: number, x = 0): V3 => [x, y, MOT.B + d];

/** a camera key in bowl metres (MoteraScale) */
export const KB = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos: ms(pos), look: ms(look), fov, ...(glide !== undefined ? { glide } : {}) });
/** a camera key in sector metres (SectorScale) */
export const KS = (at: number, pos: V3, look: V3, fov = 44, glide?: number): PathKey => ({ at, pos: sector(pos), look: sector(look), fov, ...(glide !== undefined ? { glide } : {}) });

/** the Ahmedabad afternoon: a warm sun from the west, high, dust haze over the plain; `near` for the one-sector set
 * (its own sun, a tighter shadow box), else the whole bowl */
export const MoteraWorld: React.FC<{ f: number; look: V3; near?: boolean; shadowBox?: number; sun?: V3; exposure?: number; clear?: boolean; children: React.ReactNode }> = ({ f, look, near = false, shadowBox, sun, exposure = 1.2, clear = false, children }) => (
  <Freeze frame={f}>
    <DayStage sun={sun ?? (near ? [-20, 40, 30] : [-40, 60, -34])} fog={clear ? (near ? { near: 80, far: 380 } : { near: 160, far: 640 }) : near ? { near: 40, far: 220 } : { near: 90, far: 420 }} fogColor="#e4dccd"
      shadowBox={shadowBox ?? (near ? 12 : 36)} shadowAt={[look[0], 0, look[2]]} quality="fast" softShadows={0} exposure={exposure}>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.03, 0]} receiveShadow>
        <circleGeometry args={[290, 72]} />
        <meshStandardMaterial color="#b8aa8e" roughness={0.97} />
      </mesh>
      {children}
    </DayStage>
  </Freeze>
);

/** the sector model's frame inside the bowl: the stadium centre at x = SEC.R, the bowl's hero side (+z) turned to -x,
 * stretched across (the sector's ring is farther from the centre) and pressed down (its roof is lower) so both rings
 * meet the sector's; the sector's own slice (`cut` radians) is cut out of the bowl so the two never overlap */
const BS_H = SEC.R / (MOT.B + MOT.outer), BS_V = SEC.ringTop / MOT.outerTop;
/** the bowl round the one-sector set, in sector metres (inside SectorScale) */
export const SectorBowl: React.FC<{ cut?: number; membrane?: number; cables?: number; outerRing?: number; columns?: number }> = ({ cut = 0.46, membrane = 0.94, cables = 0, outerRing = 0, columns = 0 }) => (
  <group position={[SEC.R, 0, 0]} rotation-y={-Math.PI / 2} scale={[BS_H, BS_V, BS_H]}>
    <MoteraStadium cut={cut} cutAt={HERO} membrane={membrane} cables={cables} outerRing={outerRing} columns={columns} field={false} lights={0.3} grounds={false} />
    {/* the grounds without the car parks (they read as dark specks behind the stands) */}
    <MoteraGrounds cars={false} />
    <BowlCrowd gap={cut} />
  </group>
);
/** the field's grass in front of the sector (sector metres), out to the bowl's own field */
export const SectorField: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} position={[SEC.R, 0.02, 0]} scale={[SEC.R - 40, (MOT.A + 2) * BS_H, 1]} receiveShadow>
      <circleGeometry args={[1, 96]} />
      <meshStandardMaterial color="#4f8a3a" roughness={0.9} />
    </mesh>
    {Array.from({ length: 9 }, (_, i) => (
      <mesh key={i} rotation-x={-Math.PI / 2} position={[46 + i * 14, 0.03, 0]} receiveShadow>
        <planeGeometry args={[7, 90]} />
        <meshStandardMaterial color="#5d9a44" roughness={0.9} />
      </mesh>
    ))}
    {/* the concrete walk behind the stand and round the V columns' feet */}
    <mesh rotation-x={-Math.PI / 2} position={[-12, 0.01, 0]} receiveShadow>
      <planeGeometry args={[40, 90]} />
      <meshStandardMaterial color="#a9a294" roughness={0.95} />
    </mesh>
  </group>
);

// ---- crowds ------------------------------------------------------------------------------------------------------------

const SHIRTS = ["#1e4fa3", "#1e4fa3", "#2a5fbf", "#1a3f86", "#3f86d8", "#ececec", "#f07a22", "#f2c230", "#c23a2c", "#2a2a2a", "#1e4fa3", "#2f8a4a"].map((c) => new THREE.Color(c));
const SKIN = ["#8d5a3b", "#a8714c", "#6e4630", "#b98262"].map((c) => new THREE.Color(c));
const BODY = new THREE.BoxGeometry(0.46, 0.6, 0.3);
const HEAD = new THREE.IcosahedronGeometry(0.14, 1);
type Seat = { x: number; y: number; z: number; yaw: number; a: number; i: number };

let _bowl: Seat[] | null = null;
function bowlSeats(): Seat[] {
  if (_bowl) return _bowl;
  const out: Seat[] = [];
  TIERS.forEach((T, k) => {
    for (let r = 0; r < T.rows; r++) {
      const d = T.d0 + r * T.depth + 0.4, y = T.y0 + r * T.rise;
      const n = Math.floor((TAU * ((MOT.A + MOT.B) / 2 + d)) / 0.95);
      for (let j = 0; j < n; j++) {
        if (random(`crw${k}-${r}-${j}`) > 0.86) continue;
        const t = ((j + 0.5 + (r % 2) * 0.5) / n) * TAU;
        const p = motAt(t, d, y), q = motAt(t, d + 1, y);
        const nx = q[0] - p[0], nz = q[2] - p[2];
        out.push({ x: p[0] - nx * 0.05, y, z: p[2] - nz * 0.05, yaw: Math.atan2(-nx, -nz), a: Math.atan2(p[2], p[0]), i: out.length });
      }
    }
  });
  _bowl = out;
  return out;
}

const useCrowdMats = () => useMemo(() => ({
  body: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.85 }),
  head: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.6 }),
}), []);

/** people seated in seats, drawn as instances; `rise(s)` lifts one (a wave), `lean` tips everyone back (looking up) */
const Seated: React.FC<{ seats: Seat[]; rise?: (s: Seat) => number; lean?: number; seed: string }> = ({ seats, rise, lean = 0, seed }) => {
  const M = useCrowdMats();
  const body = useRef<THREE.InstancedMesh>(null), head = useRef<THREE.InstancedMesh>(null);
  const colored = useRef<unknown>(null);
  useLayoutEffect(() => {
    const b = body.current, h = head.current;
    if (!b || !h) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3();
    seats.forEach((st, i) => {
      const up = rise ? rise(st) : 0;
      e.set(-0.35 * lean, st.yaw, 0, "YXZ"); q.setFromEuler(e);
      p.set(st.x, st.y + 0.75 + up * 0.42, st.z); s.set(1, 1 + up * 0.35, 1);
      m.compose(p, q, s); b.setMatrixAt(i, m);
      const hy = 1.22 + up * 0.62;
      p.set(st.x - Math.sin(st.yaw) * 0.18 * lean, st.y + hy, st.z - Math.cos(st.yaw) * 0.18 * lean); s.set(1, 1, 1);
      m.compose(p, q, s); h.setMatrixAt(i, m);
    });
    b.instanceMatrix.needsUpdate = true; h.instanceMatrix.needsUpdate = true;
    if (colored.current !== seats) {
      seats.forEach((st, i) => {
        b.setColorAt(i, SHIRTS[Math.floor(random(`${seed}s${st.i}`) * SHIRTS.length)]!);
        h.setColorAt(i, SKIN[Math.floor(random(`${seed}k${st.i}`) * SKIN.length)]!);
      });
      if (b.instanceColor) b.instanceColor.needsUpdate = true;
      if (h.instanceColor) h.instanceColor.needsUpdate = true;
      colored.current = seats;
    }
    b.computeBoundingSphere(); h.computeBoundingSphere();
  });
  return (
    <group>
      <instancedMesh ref={body} args={[BODY, M.body, seats.length]} castShadow={false} receiveShadow frustumCulled={false} />
      <instancedMesh ref={head} args={[HEAD, M.head, seats.length]} castShadow={false} receiveShadow frustumCulled={false} />
    </group>
  );
};

/** the bowl's crowd (bowl metres, inside MoteraScale), every tier about 86% full; only the seats within `span` radians
 * of polar angle `around` (all by default), none within `gap`/2 of the hero spoke. `wave`: the polar angle of a Mexican wave's crest running round (people
 * stand and sit as it passes), `waveK` its strength; `lean` everyone tipping back to look up */
export const BowlCrowd: React.FC<{ around?: number; span?: number; gap?: number; wave?: number; waveK?: number; lean?: number }> = ({ around = 0, span = Math.PI, gap = 0, wave = 0, waveK = 0, lean = 0 }) => {
  const seats = useMemo(() => {
    const all = bowlSeats().filter((s) => gap <= 0 || Math.abs(wrap(s.a - HERO)) > gap / 2);
    return span >= Math.PI ? all : all.filter((s) => Math.abs(wrap(s.a - around)) < span);
  }, [around, span, gap]);
  const rise = waveK > 0.01 ? (s: Seat) => waveK * Math.exp(-Math.pow(wrap(s.a - wave) / 0.09, 2)) : undefined;
  return <Seated seats={seats} rise={rise} lean={lean} seed="bowl" />;
};

/** the people on the sector model's upper tier (sector metres, inside SectorScale), on the spokes turned by `phis`;
 * `lean` 0..1 everyone tipping back to look up; heads shift a little with `f` */
export const SectorCrowd: React.FC<{ phis?: number[]; lean?: number; f?: number }> = ({ phis = [0], lean = 0, f = 0 }) => {
  const seats = useMemo(() => {
    const out: Seat[] = [];
    for (const phi of phis) {
      for (let j = 0; j < SEC.rows; j++) {
        const x = SEC.standX + j * SEC.going + SEC.going * 0.45, y = SEC.standY - j * SEC.rise;
        const w = (SEC.R - x) * DTH;
        const n = Math.floor((w - 1.4) / 0.55);
        for (let i = 0; i < n; i++) {
          if (random(`sc${phi.toFixed(3)}-${j}-${i}`) > 0.88) continue;
          const z = -((n - 1) * 0.55) / 2 + i * 0.55;
          const p = onRing(phi, [x, y, z]);
          out.push({ x: p[0], y: p[1], z: p[2], yaw: Math.PI / 2 + phi, a: phi, i: out.length });
        }
      }
    }
    return out;
  }, [phis.join(",")]);
  // a little life: heads bob as people shift in their seats
  const rise = (s: Seat) => 0.06 * Math.max(0, Math.sin(f * 0.21 + s.i * 1.7)) * (random(`sb${s.i}`) > 0.85 ? 1 : 0);
  return <Seated seats={seats} rise={rise} lean={lean} seed="sector" />;
};

// ---- the six -----------------------------------------------------------------------------------------------------------

/** a cricket ball (drawn a little big so it reads from the stands) hit from `from` at frame `hit`, flying on a gravity
 * arc to `to` over `len` frames with a white trail (bowl metres) */
export const SixBall: React.FC<{ f: number; from: V3; to: V3; hit: number; len?: number; apex?: number; r?: number }> = ({ f, from, to, hit, len = 44, apex = 70, r = 1.1 }) => {
  const ball = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b3121a", roughness: 0.35, emissive: new THREE.Color("#5a0005"), emissiveIntensity: 0.4 }), []);
  const trail = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false, toneMapped: false }), []);
  if (f < hit) return null;
  const at = (u: number): V3 => [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u + 4 * (apex - Math.max(from[1], to[1]) / 2) * u * (1 - u), from[2] + (to[2] - from[2]) * u];
  const u = clamp01((f - hit) / len);
  const p = at(u);
  trail.opacity = 0.55 * (1 - clamp01((f - hit - len) / 12));
  return (
    <group>
      <mesh position={p} material={ball} castShadow rotation={[f * 0.6, f * 0.3, 0]}><sphereGeometry args={[r, 20, 14]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => {
        const v = u - (i + 1) * 0.018;
        if (v <= 0) return null;
        return <mesh key={i} position={at(v)} material={trail} scale={r * (0.85 - i * 0.045)}><sphereGeometry args={[1, 10, 8]} /></mesh>;
      })}
    </group>
  );
};

// ---- the bicycle wheel in light ------------------------------------------------------------------------------------

/** a closed ring along the bowl's ellipse at offset `d`, height `y` (bowl metres), as a tube of radius `r` */
function ringGeo(d: number, y: number, r: number, a0 = 0, a1 = TAU, n = 160) {
  const pts = Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3(...motAt(a0 + ((a1 - a0) * i) / n, d, y)));
  const closed = a1 - a0 >= TAU - 1e-6;
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(closed ? pts.slice(0, -1) : pts, closed), n, r, 8, closed);
}
const rodM = (a: V3, b: V3, r: number) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), dir = vb.clone().sub(va), len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return new THREE.Matrix4().compose(va.add(vb).multiplyScalar(0.5), q, new THREE.Vector3(r, len, r));
};
const ROD = new THREE.CylinderGeometry(1, 1, 1, 6);

/** a bicycle wheel lying over the roof, drawn in light (bowl metres): its tyre and rim on the outer ring, its hub
 * flange on the inner ring, `n` spokes between. `align` 0..1: 0 the spokes are laced like a real wheel's (leaving the
 * hub at a tangent, crossing each other) and the wheel turns by `spin` radians; 1 they lie straight along the radial
 * cables. `k` how present (it fades), `y` its height */
export const LightWheel: React.FC<{ k: number; align?: number; spin?: number; n?: number; y?: number; hubOnly?: boolean; f?: number; hit?: number; thick?: number; spokeColor?: string }> = ({ k, align = 0, spin = 0, n = 32, y = 47, hubOnly = false, f = 0, hit, thick = 1, spokeColor = "#e9fbff" }) => {
  const mats = useMemo(() => ({
    tyre: new THREE.MeshBasicMaterial({ color: "#2b3036", transparent: true, depthWrite: false }),
    rim: new THREE.MeshBasicMaterial({ color: "#bff0ff", transparent: true, depthWrite: false, toneMapped: false }),
    spoke: new THREE.MeshBasicMaterial({ color: "#e9fbff", transparent: true, depthWrite: false, toneMapped: false }),
    hub: new THREE.MeshBasicMaterial({ color: "#ffd36a", transparent: true, depthWrite: false, toneMapped: false }),
  }), []);
  // `thick` thickens the spokes; the rings grow only by its square root, so a bold wheel never paints over the roof
  const ring = Math.sqrt(thick);
  const geo = useMemo(() => ({ tyre: ringGeo(MOT.outer + 2.4, y, 2.2 * ring), rim: ringGeo(MOT.outer, y, 0.9 * ring), hub: ringGeo(MOT.inner, y, 1.3 * ring), hub2: ringGeo(MOT.inner - 2, y + 1.6, 0.7 * ring) }), [y, ring]);
  const spokes = useRef<THREE.InstancedMesh>(null);
  const lace = 0.09 * (1 - clamp01(align));
  useLayoutEffect(() => {
    const s = spokes.current;
    if (!s) return;
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU + spin;
      const side = i % 2 ? 1 : -1;
      s.setMatrixAt(i, rodM(motAt(t + side * lace, MOT.inner, y), motAt(t, MOT.outer, y), 0.35 * thick));
    }
    s.instanceMatrix.needsUpdate = true;
    s.computeBoundingSphere();
  });
  if (k < 0.01) return null;
  const kick = kickAt(f, hit, 16);
  mats.tyre.opacity = 0.55 * k; mats.rim.opacity = Math.min(1, (0.85 + 0.15 * kick) * k); mats.spoke.opacity = Math.min(1, (0.8 + 0.2 * kick) * k); mats.hub.opacity = 0.9 * k;
  mats.spoke.color.set(spokeColor).lerp(new THREE.Color("#ffffff"), kick);
  return (
    <group>
      {!hubOnly && <mesh geometry={geo.tyre} material={mats.tyre} />}
      {!hubOnly && <mesh geometry={geo.rim} material={mats.rim} />}
      <mesh geometry={geo.hub} material={mats.hub} scale={[1, 1 + 0.6 * kick, 1]} />
      <mesh geometry={geo.hub2} material={mats.hub} />
      {!hubOnly && <instancedMesh ref={spokes} args={[ROD, mats.spoke, n]} frustumCulled={false} />}
    </group>
  );
};

// ---- pull arrows and ring glows ------------------------------------------------------------------------------------

const CONE = new THREE.ConeGeometry(1, 2.6, 10).rotateX(Math.PI / 2);
/** yellow chevrons running along each radial cable from the inner ring out to the outer ring (bowl metres): the pull of
 * the cable on the inner ring, outward, from every side at once. `k` 0..1 how present, `per` chevrons per cable */
export const PullArrows: React.FC<{ f: number; k: number; n?: number; per?: number; speed?: number; s?: number; hit?: number }> = ({ f, k, n = 64, per = 3, speed = 0.022, s = 1.6, hit }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffd23a", transparent: true, depthWrite: false, toneMapped: false }), []);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const q = new THREE.Quaternion(), sc = new THREE.Vector3(), fwd = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU + 0.05;
      const a = motAt(t, MOT.inner + 2, MOT.innerTop + 1.5), b = motAt(t, MOT.outer - 2, MOT.outerTop + 1.5);
      const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      q.setFromUnitVectors(fwd, dir);
      for (let j = 0; j < per; j++) {
        const u = (((f * speed + j / per) % 1) + 1) % 1;
        const g = s * clamp01(k) * Math.sin(Math.PI * u) * (1 + 0.7 * kickAt(f, hit, 16));
        sc.set(g, g, g);
        m.setMatrixAt(i * per + j, new THREE.Matrix4().compose(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u), q, sc));
      }
    }
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  });
  mat.opacity = 0.95 * clamp01(k);
  return <instancedMesh ref={ref} args={[CONE, mat, n * per]} frustumCulled={false} visible={k > 0.01} />;
};

/** a band of light running round a ring of the bowl (offset `d`, height `y`, bowl metres) both ways from polar angle
 * `from`: `u` 0..1 how far round (1 closes it), `k` how bright */
export const RingSweep: React.FC<{ d: number; y: number; from?: number; u: number; k?: number; r?: number; color?: string; f?: number; hit?: number }> = ({ d, y, from = HERO, u, k = 1, r = 1.6, color = "#ffb347", f = 0, hit }) => {
  const step = Math.max(0.02, Math.round(clamp01(u) * 50) / 50);
  const geo = useMemo(() => ringGeo(d, y, r, from - Math.PI * step, from + Math.PI * step, Math.max(8, Math.round(160 * step))), [d, y, r, from, step]);
  if (k < 0.01 || u < 0.01) return null;
  const kick = kickAt(f, hit, 16);
  return <mesh geometry={geo} position={[0, kick * r * 0.4, 0]}><meshBasicMaterial color={kick > 0 ? new THREE.Color(color).lerp(new THREE.Color("#fff4d0"), kick) : color} transparent opacity={Math.min(1, (0.85 + 0.15 * kick) * clamp01(k))} depthWrite={false} toneMapped={false} /></mesh>;
};

/** the outer ring and the inner ring drawn in light whole (bowl metres) */
export const RingGlow: React.FC<{ d: number; y: number; k: number; r?: number; color?: string; f?: number; hit?: number }> = ({ d, y, k, r = 1.4, color = "#ffb347", f, hit }) => <RingSweep d={d} y={y} u={1} k={k} r={r} color={color} f={f} hit={hit} />;

// ---- the sector's pieces ------------------------------------------------------------------------------------------

/** a soft orange glow on the middle bay's membrane of the sector (sector metres), following the cables' sag at
 * `tension`; `k` how bright */
export const BayGlow: React.FC<{ k: number; tension?: number; f?: number; hit?: number }> = ({ k, tension = 1, f = 0, hit }) => {
  const ten = Math.round(clamp01(tension) * 40) / 40;
  const geo = useMemo(() => {
    const n = 24, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const c = upperCable(i / n, ten);
      for (const sd of [-1, 1]) { const p = onRing(sd * DTH * 0.5, [c[0], c[1] + 0.25, 0]); pos.push(p[0], p[1], p[2]); }
      if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    return g;
  }, [ten]);
  if (k < 0.01) return null;
  return <mesh geometry={geo}><meshBasicMaterial color="#ff9a3c" transparent opacity={Math.min(0.9, (0.42 + 0.08 * Math.sin(f * 0.25) + 0.4 * kickAt(f, hit, 14)) * clamp01(k))} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></mesh>;
};

/** a yellow measuring tape from `a` toward `b` (metres in the parent's frame), drawn out to `k` 0..1, with an end
 * stop at each end */
export const Measure: React.FC<{ a: V3; b: V3; k: number; r?: number; color?: string; f?: number; hit?: number; stop?: number }> = ({ a, b, k, r = 0.35, color = "#ffd23a", f = 0, hit, stop = 9 }) => {
  if (k < 0.01) return null;
  const e: V3 = [a[0] + (b[0] - a[0]) * clamp01(k), a[1] + (b[1] - a[1]) * clamp01(k), a[2] + (b[2] - a[2]) * clamp01(k)];
  const mk = (p: V3, q: V3, rr: number) => { const m = rodM(p, q, rr); const pp = new THREE.Vector3(), qq = new THREE.Quaternion(), ss = new THREE.Vector3(); m.decompose(pp, qq, ss); return { p: pp, q: qq, s: ss }; };
  const line = mk(a, e, r);
  return (
    <group>
      <mesh position={line.p} quaternion={line.q} scale={line.s} geometry={ROD}><meshBasicMaterial color={color} toneMapped={false} /></mesh>
      {[a, e].map((p, i) => <mesh key={i} position={p} scale={1 + 0.5 * kickAt(f, hit, 12)}><boxGeometry args={[r * 1.6, r * stop, r * stop]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>)}
    </group>
  );
};

/** a straight line of light from `a` to `b` (where the edge stood, a level line) */
export const LightLine: React.FC<{ a: V3; b: V3; k: number; r?: number; color?: string; f?: number; hit?: number }> = ({ a, b, k, r = 0.25, color = "#9fe3ff", f = 0, hit }) => {
  if (k < 0.01) return null;
  const m = rodM(a, b, r * (1 + 1.2 * kickAt(f, hit, 14))), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  m.decompose(p, q, s);
  return <mesh position={p} quaternion={q} scale={s} geometry={ROD}><meshBasicMaterial color={color} transparent opacity={0.85 * clamp01(k)} depthWrite={false} toneMapped={false} /></mesh>;
};

// ---- the LED screen -------------------------------------------------------------------------------------------------

/** a stadium LED screen (`w` x `h` metres, its face toward +z turned by `yaw`) on a steel frame at `at`; `text` (big)
 * and `sub` (smaller, under it) wipe on from the left as `k` goes 0..1; the LED dots shimmer with `f` */
export const LedScreen: React.FC<{ at: V3; w: number; h: number; yaw?: number; text: string; sub?: string; k: number; f: number; hit?: number }> = ({ at, w, h, yaw = 0, text, sub = "", k, f, hit }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1536; c.height = Math.round(1536 * (h / w));
    const g = c.getContext("2d")!;
    g.fillStyle = "#07090c"; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#101418";
    for (let x = 0; x < c.width; x += 8) for (let y = 0; y < c.height; y += 8) g.fillRect(x, y, 5, 5);
    g.textAlign = "center"; g.textBaseline = "middle";
    let size = Math.round(c.height * (sub ? 0.5 : 0.7));
    g.font = `800 ${size}px Poppins, sans-serif`;
    while (g.measureText(text).width > c.width * 0.9 && size > 40) { size -= 6; g.font = `800 ${size}px Poppins, sans-serif`; }
    g.shadowColor = "#ffb020"; g.shadowBlur = 24;
    g.fillStyle = "#ffcf4a"; g.fillText(text, c.width / 2, c.height * (sub ? 0.4 : 0.5));
    if (sub) { g.shadowColor = "#ffffff"; g.font = `700 ${Math.round(c.height * 0.26)}px Poppins, sans-serif`; g.fillStyle = "#ffffff"; g.fillText(sub, c.width / 2, c.height * 0.78); }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [text, sub, w, h]);
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a3f45", roughness: 0.5, metalness: 0.6 }), []);
  const kk = clamp01(k);
  tex.repeat.set(Math.max(0.001, kk), 1);
  return (
    <group position={at} rotation-y={yaw}>
      <mesh position={[0, 0, -0.5]} material={frame} castShadow><boxGeometry args={[w + 1.2, h + 1.2, 0.8]} /></mesh>
      <mesh position={[0, 0, -0.05]}><planeGeometry args={[w, h]} /><meshBasicMaterial color="#07090c" toneMapped={false} /></mesh>
      {kk > 0.01 && (
        <mesh position={[-w / 2 + (w * kk) / 2, 0, 0.02]}>
          <planeGeometry args={[w * kk, h]} />
          <meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color(1, 1, 1).multiplyScalar(0.92 + 0.08 * Math.sin(f * 0.5) + 0.5 * kickAt(f, hit, 12))} />
        </mesh>
      )}
    </group>
  );
};

/** a pillar that is not there (bowl metres): a pale see-through column from the ground at `at` up `h` metres, `k`
 * 0..1 how present; `gone` 0..1 dissolves it from the top down with a white flash at its head (the column the eye
 * expects, then nothing). For "no pillar" lines: show the support people expect, then take it away */
export const GhostPillar: React.FC<{ at: V3; h: number; r?: number; k: number; gone?: number; f?: number }> = ({ at, h, r = 2.4, k, gone = 0, f = 0 }) => {
  const mats = useMemo(() => ({
    body: new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false, toneMapped: false }),
    edge: new THREE.MeshBasicMaterial({ color: "#ff5a3c", transparent: true, depthWrite: false, toneMapped: false }),
  }), []);
  const g = clamp01(gone), kk = clamp01(k) * (1 - g);
  if (kk < 0.01) return null;
  const hh = h * (1 - 0.85 * g);
  mats.body.opacity = (0.55 + 0.06 * Math.sin(f * 0.5)) * kk;
  mats.edge.opacity = 0.9 * kk;
  return (
    <group position={at}>
      <mesh position={[0, hh / 2, 0]} material={mats.body}><cylinderGeometry args={[r, r * 1.08, hh, 20, 1, true]} /></mesh>
      {/* dashed red rings up the column: a support that is only imagined */}
      {Array.from({ length: 7 }, (_, i) => {
        const y = (h * (i + 0.5)) / 7;
        if (y > hh) return null;
        return <mesh key={i} position={[0, y, 0]} rotation-x={Math.PI / 2} material={mats.edge}><torusGeometry args={[r * 1.04, r * 0.11, 6, 28]} /></mesh>;
      })}
    </group>
  );
};

/** a red arrow from `a` to `b` (metres in the parent's frame), drawn out to `k` 0..1 with its head at the moving end:
 * which way something would go (an edge falling onto the seats); it pulses with `f` */
export const DropArrow: React.FC<{ a: V3; b: V3; k: number; r?: number; color?: string; f?: number }> = ({ a, b, k, r = 0.4, color = "#ff3b2f", f = 0 }) => {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false, toneMapped: false }), []);
  const kk = clamp01(k);
  if (kk < 0.01) return null;
  mat.color.set(color); mat.opacity = 0.92 * Math.min(1, kk * 3) * (0.85 + 0.15 * Math.sin(f * 0.5));
  const e: V3 = [a[0] + (b[0] - a[0]) * kk, a[1] + (b[1] - a[1]) * kk, a[2] + (b[2] - a[2]) * kk];
  const dir = new THREE.Vector3(e[0] - a[0], e[1] - a[1], e[2] - a[2]);
  const len = dir.length();
  if (len < 1e-3) return null;
  const head = Math.min(len * 0.45, r * 5);
  const shaft = rodM(a, [e[0] - (dir.x / len) * head, e[1] - (dir.y / len) * head, e[2] - (dir.z / len) * head], r);
  const sp = new THREE.Vector3(), sq = new THREE.Quaternion(), ss = new THREE.Vector3();
  shaft.decompose(sp, sq, ss);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const hp = new THREE.Vector3(e[0], e[1], e[2]).sub(dir.clone().normalize().multiplyScalar(head / 2));
  return (
    <group>
      <mesh position={sp} quaternion={sq} scale={ss} geometry={ROD} material={mat} />
      <mesh position={hp} quaternion={q} material={mat}><coneGeometry args={[r * 2.6, head, 14]} /></mesh>
    </group>
  );
};

export { ms, sector };
export default {};
