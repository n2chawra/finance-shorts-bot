// The Arabian Sea off Mumbai on a clear morning, for a submarine that dives and surfaces (first made for v-20261228-72,
// how INS Kalvari sinks by letting the sea into its ballast tanks and blows it out to come back up; its beats import it
// through videos/v-20261228-72/seaset.tsx). Everything is in metres at scale 1, y up, the sea's surface at y = 0:
// - `SeaWorld`: the stage. Above the surface: the painted sky, the morning sun, haze only far off, the Mumbai coast low
//   on the horizon (`Coast`: Malabar Hill, the towers of the island city, the Sea Link's pylon), the rolling sea
//   (`SeaSurface`, nature.tsx `RiverSurface` with sea colours and foam where it breaks on the hull). Below it (the
//   camera under y = 0): `UnderSea`, blue-green water that darkens with depth (`depth`), the rippling silver surface
//   seen from below, light shafts swaying down from it and drifting specks, with fog that eats the far water.
// - effects: `VentPlume` (air and spray roaring up out of open vents, steady while `k` holds), `Bubbles` (air leaving
//   openings: pushed out, then wobbling up and growing as they rise), `SheetOff` (sea pouring off a surfacing casing).
// - things that carry figures (always props, never typed here): `DepthGauge` (a brass dial whose needle runs toward its
//   red mark, the mark's depth painted beside it), `DraftMarks` (white tonnage marks painted on a curved hull side).
// - camera: `SK` (a key in metres), `camPath`, `CamNow`.
// Pure functions of their props (no clocks, seeded random only).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage, type V3 } from "./stage";
import type { GradeSpec } from "../grade";
import { camPath, CamNow, type PathKey } from "./jamnagar";
import { Inrush, RiverSurface } from "./nature";
import { glowTexture } from "../core";
import { finish } from "../materials";
import { Person } from "./models";
import { Scorpene, SC, keelY, topAt, hullR, type ScorpeneProps } from "./scorpene";

export { camPath, CamNow, topAt, hullR };
export type { PathKey, V3 };

const TAU = Math.PI * 2;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const addV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** 0 → 1 over `len` frames from `a` (smooth) */
export const k01 = (f: number, a: number, len: number) => smooth(a, a + Math.max(1, len), f);
/** a 0 → 1 → 0 hump over `len` frames from `hit` */
export const kick = (f: number, hit: number | undefined, len = 14) => (hit === undefined || f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));

/** a camera key in metres (frame `at`, camera `pos`, point looked at `look`, `fov`, `glide` frames) */
export const SK = (at: number, pos: V3, look: V3, fov = 40, glide?: number): PathKey => ({ at, pos, look, fov, ...(glide !== undefined ? { glide } : {}) });

/** the morning sun over the Mumbai coast: from the east (−z, where the coast lies) and the camera's left, fairly low */
export const SEA_SUN: V3 = [-34, 40, -46];
const MORNING: GradeSpec = { base: "day", contrast: 0.32, warmth: 0.1, saturation: 1.06 };
const UNDER: GradeSpec = { base: "day", contrast: 0.3, warmth: -0.22, saturation: 1.05 };

/** the water's colour at a depth (metres below the surface, ≥ 0): bright green-blue near the top, ink-blue deep down */
export function waterAt(depth: number): string {
  const c = new THREE.Color("#2f8796").lerp(new THREE.Color("#0b3a4c"), smooth(0, 60, depth)).lerp(new THREE.Color("#04161f"), smooth(60, 260, depth));
  return `#${c.getHexString()}`;
}

/**
 * The stage: the sky, the morning sun and the sea (or, with the camera under the surface, the water). `pose` is the
 * camera (metres, from camPath); `depth` darkens the water as the boat goes deeper (metres; default from the camera);
 * `foamAt` up to 6 [x, z, r] where the sea breaks on the hull; children are in metres.
 */
export const SeaWorld: React.FC<{
  f: number; pose: { pos: V3; look: V3; fov: number }; depth?: number; foamAt?: [number, number, number][]; wave?: number;
  focus?: V3 | null; exposure?: number; shadowBox?: number; overlay?: React.ReactNode; coast?: boolean; children?: React.ReactNode;
}> = ({ f, pose, depth, foamAt = [], wave = 0.42, focus = null, exposure, shadowBox, overlay, coast = true, children }) => {
  const t = f / 30;
  const under = pose.pos[1] < -0.15;
  const d = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
  const deep = Math.max(0, depth ?? -pose.pos[1]);
  // haze only far away: fog starts well past what we look at
  const near = under ? Math.max(2.1 * d, 40) : Math.max(170, d * 2.4);
  const far = under ? near + lerp(140, 70, smooth(0, 200, deep)) : 560;
  const box = shadowBox ?? Math.min(70, Math.max(6, d * 0.8));
  const fogColor = under ? waterAt(deep) : "#d9e4ea";
  return (
    <Freeze frame={f}>
      <DayStage sun={SEA_SUN} shadowBox={box} shadowAt={[pose.look[0], Math.min(Math.max(pose.look[1], -40), 4), pose.look[2]]} quality="fast" softShadows={0}
        exposure={exposure ?? (under ? lerp(1.45, 0.95, smooth(0, 220, deep)) : 1.28)} focus={focus} fog={{ near, far }} fogColor={fogColor}
        grade={under ? UNDER : MORNING} overlay={overlay} under={under}>
        <CamNow pose={pose} />
        {under ? (
          <UnderSea eye={pose.pos} t={t} depth={deep} />
        ) : (
          <>
            {coast && <Coast />}
            <SeaSurface t={t} foamAt={foamAt} wave={wave} />
          </>
        )}
        {children}
      </DayStage>
    </Freeze>
  );
};

// ---- the sea from above --------------------------------------------------------------------------------------------

/** the open sea: rolling swell with soft foam on the crests, a lighter green where the light comes through, foam rings
 * where it breaks on the hull (`foamAt`, world [x, z, r]); `t` seconds */
export const SeaSurface: React.FC<{ t: number; foamAt?: [number, number, number][]; wave?: number; size?: number }> = ({ t, foamAt = [], wave = 0.42, size = 640 }) => (
  <RiverSurface size={[size, size]} at={[0, 0, 0]} t={t} flow={[0.35, 0.18]} wave={wave} scale={11} deep="#123f5a" shallow="#2f7f8f" foam={0.16} segments={[200, 200]} foamAt={foamAt} opacity={0.84} />
);

/** the Mumbai coast far off to the east (−z): a low hazy strip of land with Malabar Hill's green, the towers of the
 * island city and the Bandra-Worli Sea Link's pylon, built small at ~300 m so it reads as kilometres away */
export const Coast: React.FC<{ z?: number }> = ({ z = -292 }) => {
  const { land, hill, towers, towerMat, landMat, hillMat, pylonMat } = useMemo(() => {
    const land = new THREE.BoxGeometry(1, 1, 1);
    const hill = new THREE.SphereGeometry(1, 24, 12, 0, TAU, 0, Math.PI / 2);
    const towers: { x: number; w: number; h: number; d: number; c: string }[] = [];
    for (let i = 0; i < 70; i++) {
      const r = (k: string) => random(`kcoast${i}${k}`);
      const x = -260 + i * 7.6 + (r("x") - 0.5) * 5;
      const tall = r("t") > 0.82 ? 3.2 : 1;
      towers.push({ x, w: 1.2 + r("w") * 2.6, h: (1.4 + r("h") * 3.4) * tall, d: 1.5 + r("d") * 2, c: ["#c9c6bd", "#b7b9b6", "#d8d2c4", "#a9aeb0"][Math.floor(r("c") * 4)]! });
    }
    const mk = (c: string, rough = 0.9) => finish(new THREE.MeshStandardMaterial({ color: c, roughness: rough }));
    return { land, hill, towers, towerMat: towers.map((tw) => mk(tw.c, 0.7)), landMat: mk("#7b7d63"), hillMat: mk("#5d6e4c"), pylonMat: mk("#d9d6cf", 0.6) };
  }, []);
  useLayoutEffect(() => () => { land.dispose(); hill.dispose(); }, [land, hill]);
  return (
    <group position={[0, 0, z]}>
      <mesh geometry={land} material={landMat} position={[0, 0.5, 0]} scale={[620, 1.6, 18]} />
      <mesh geometry={hill} material={hillMat} position={[-150, 0.6, -2]} scale={[42, 7, 10]} />
      <mesh geometry={hill} material={hillMat} position={[120, 0.6, -6]} scale={[60, 5, 9]} />
      {towers.map((tw, i) => (
        <mesh key={i} geometry={land} material={towerMat[i]} position={[tw.x, 1.2 + tw.h / 2, (i % 3) * 2.2 - 2]} scale={[tw.w, tw.h, tw.d]} />
      ))}
      {/* the Sea Link's cable-stayed pylon and a thin deck running off along the shore */}
      <mesh geometry={land} material={pylonMat} position={[60, 7, 6]} scale={[0.5, 12, 0.5]} />
      <mesh geometry={land} material={pylonMat} position={[60, 3.6, 6]} scale={[60, 0.3, 0.6]} />
    </group>
  );
};

// ---- the sea from below ----------------------------------------------------------------------------------------------

const texCache = new Map<string, THREE.CanvasTexture>();
function tex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]): THREE.CanvasTexture {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  texCache.set(key, t);
  return t;
}

/** the water all round: bright where the surface is, darker down to the deep below */
const domeTex = () => tex("ks-dome", 512, 512, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#8fd6dc");
  grd.addColorStop(0.2, "#4fa9b6");
  grd.addColorStop(0.42, "#22788a");
  grd.addColorStop(0.55, "#145268");
  grd.addColorStop(0.75, "#0a2f40");
  grd.addColorStop(1, "#03121a");
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  // soft clouds of murk and lighter water drifting in it
  for (let i = 0; i < 160; i++) {
    const x = random(`kdm${i}x`) * 512, y = 60 + random(`kdm${i}y`) * 380, r = 14 + random(`kdm${i}r`) * 40;
    const light = random(`kdm${i}l`) > 0.5;
    const b = g.createRadialGradient(x, y, 0, x, y, r);
    b.addColorStop(0, light ? "rgba(190,240,240,0.16)" : "rgba(2,20,28,0.2)");
    b.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = b;
    for (const dx of [-512, 0, 512]) { g.beginPath(); g.arc(x + dx, y, r, 0, TAU); g.fill(); }
  }
});
/** the underside of the waves: a silver web of bright ripples (no streaks) */
const ceilingTex = () => tex("ks-ceiling", 512, 512, (g) => {
  g.fillStyle = "#58b3bf"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    const x = random(`kc${i}x`) * 512, y = random(`kc${i}y`) * 512, r = 10 + random(`kc${i}r`) * 34;
    const grd = g.createRadialGradient(x, y, r * 0.55, x, y, r);
    grd.addColorStop(0, "rgba(220,250,250,0)");
    grd.addColorStop(0.75, `rgba(230,252,250,${0.25 + random(`kc${i}a`) * 0.35})`);
    grd.addColorStop(1, "rgba(220,250,250,0)");
    g.fillStyle = grd;
    for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }
  }
}, [10, 10]);
/** a light shaft: bright at the top, soft at the sides, fading down */
const shaftTex = () => tex("ks-shaft", 64, 256, (g) => {
  for (let y = 0; y < 256; y++) {
    const a = Math.pow(1 - y / 256, 1.6);
    const grd = g.createLinearGradient(0, 0, 64, 0);
    grd.addColorStop(0, "rgba(255,255,255,0)");
    grd.addColorStop(0.5, `rgba(255,255,255,${a})`);
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, y, 64, 1);
  }
});

/** the water around a camera under the surface at `eye` (metres): the dome of water, the rippling surface overhead,
 * light shafts swaying down from it and specks drifting, all dimming with `depth` */
/** drifting specks in the water round an underwater camera */
const SPECKS = 1800;
export const UnderSea: React.FC<{ eye: V3; t: number; depth: number }> = ({ eye, t, depth }) => {
  const dim = 1 - smooth(10, 160, depth);
  const ceil = ceilingTex();
  ceil.offset.set((t * 0.012) % 1, (t * 0.007) % 1);
  const domeMat = useMemo(() => new THREE.MeshBasicMaterial({ map: domeTex(), side: THREE.BackSide, fog: false, toneMapped: false }), []);
  domeMat.color.setScalar(lerp(0.25, 1, dim));
  const ceilMat = useMemo(() => new THREE.MeshBasicMaterial({ map: ceilingTex(), side: THREE.DoubleSide, transparent: true, depthWrite: false }), []);
  ceilMat.opacity = 0.95 * dim;
  const shaftMat = useMemo(() => new THREE.MeshBasicMaterial({ map: shaftTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, color: "#d8fbff", side: THREE.DoubleSide }), []);
  const shafts = useMemo(() => Array.from({ length: 9 }, (_, i) => {
    const r = (k: string) => random(`kshaft${i}${k}`);
    return { a: r("a") * TAU, d: 12 + r("d") * 40, w: 3 + r("w") * 7, ph: r("p") * TAU, o: 0.09 + r("o") * 0.12 };
  }), []);
  const specks = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SPECKS * 3), 3));
    return g;
  }, []);
  useLayoutEffect(() => () => specks.dispose(), [specks]);
  const pos = specks.getAttribute("position") as THREE.BufferAttribute;
  const B = 26;
  for (let i = 0; i < SPECKS; i++) {
    const r = (k: string) => random(`kspeck${i}${k}`);
    const wrap = (v: number, c: number) => c - B / 2 + ((((v - (c - B / 2)) % B) + B) % B);
    pos.setXYZ(i, wrap(r("x") * B + t * 0.12, eye[0]), wrap(r("y") * B - t * 0.05, eye[1]), wrap(r("z") * B + t * 0.06, eye[2]));
  }
  pos.needsUpdate = true;
  const speckMat = useMemo(() => new THREE.PointsMaterial({ map: glowTexture(), size: 0.2, transparent: true, depthWrite: false, color: "#e3f7f2", opacity: 0.75, sizeAttenuation: true }), []);
  const shaftLen = 70;
  return (
    <group>
      <mesh material={domeMat} position={eye} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[200, 32, 24]} /></mesh>
      {/* the surface overhead, seen from below */}
      <mesh material={ceilMat} position={[eye[0], -0.02, eye[2]]} rotation-x={Math.PI / 2} renderOrder={-5}><planeGeometry args={[600, 600]} /></mesh>
      <hemisphereLight args={["#9fe6ee", "#0b2733", 0.5 * dim + 0.15]} />
      {dim > 0.05 && shafts.map((s, i) => {
        const x = eye[0] + Math.cos(s.a) * s.d, z = eye[2] + Math.sin(s.a) * s.d;
        const yaw = Math.atan2(eye[0] - x, eye[2] - z);
        const sway = 0.12 * Math.sin(t * 0.5 + s.ph);
        const m = shaftMat.clone();
        m.opacity = s.o * dim * (0.75 + 0.25 * Math.sin(t * 0.9 + s.ph));
        return (
          <mesh key={i} material={m} position={[x, -shaftLen / 2, z]} rotation={[0, yaw, sway + 0.18]} renderOrder={4}>
            <planeGeometry args={[s.w, shaftLen]} />
          </mesh>
        );
      })}
      <points geometry={specks} material={speckMat} frustumCulled={false} />
    </group>
  );
};

// ---- air, spray and water ------------------------------------------------------------------------------------------

const Swarm: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; max: number; order?: number }> = ({ geo, mat, mats, max, order = 0 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    m.count = Math.min(max, mats.length);
    for (let i = 0; i < m.count; i++) m.setMatrixAt(i, mats[i]!);
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, max]} frustumCulled={false} renderOrder={order} />;
};
let ballG: THREE.BufferGeometry | null = null, quadG: THREE.BufferGeometry | null = null;
const ballGeo = () => (ballG ??= new THREE.IcosahedronGeometry(1, 2));
const quadGeo = () => (quadG ??= new THREE.PlaneGeometry(2, 2));
const matCache = new Map<string, THREE.Material>();
const cachedMat = (k: string, make: () => THREE.Material) => { const h = matCache.get(k); if (h) return h; const m = make(); matCache.set(k, m); return m; };
const bubbleMat = () => cachedMat("ks-bubble", () => {
  const m = new THREE.MeshStandardMaterial({ color: "#e9fbff", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.62, envMapIntensity: 1.6, emissive: "#9fdde6", emissiveIntensity: 0.25 });
  m.userData.finished = true;
  return m;
});
const dropMat = () => cachedMat("ks-drop", () => {
  const m = new THREE.MeshStandardMaterial({ color: "#eef6f7", roughness: 0.2, metalness: 0, envMapIntensity: 1.3 });
  m.userData.finished = true;
  return m;
});
const mistMat = () => cachedMat("ks-mist", () => new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, color: "#f4f8f8", opacity: 0.5 }));

const tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3();
const ball = (x: number, y: number, z: number, r: number, sy = 1) => new THREE.Matrix4().compose(tmpP.set(x, y, z), tmpQ.identity(), tmpS.set(r, r * sy, r));

/**
 * Air roaring out of open vents with the spray it tears off: `at` the vent openings (metres, on the boat's back),
 * `t` seconds since they opened, `k` 0..1 how hard it blows (falls to 0 as the tank fills), `height` how high the
 * plume throws (metres). Drops fly on real gravity; mist hangs and drifts downwind. `bold` 0..1 (added 2026-12-28 by the
 * animator: the plain plume read as a wisp from a medium shot) makes it a thick white roaring column that reads at a glance
 * from a wide: more of the particles are mist, the mist puffs grow up to twice as big and a dense core boils at the vent.
 */
export const VentPlume: React.FC<{ at: V3[]; t: number; k: number; height?: number; seed?: number; perVent?: number; eye?: V3; bold?: number }> = ({ at, t, k, height = 7, seed = 1, perVent = 90, eye, bold = 0 }) => {
  if (!(t >= 0) || k <= 0.01 || at.length === 0) return null;
  const G = 9.81, v0 = Math.sqrt(2 * G * height), life = (2 * v0) / G;
  const dm: THREE.Matrix4[] = [], pm: THREE.Matrix4[] = [];
  const cam = eye ? new THREE.Vector3(...eye) : null;
  at.forEach((p, vi) => {
    for (let i = 0; i < perVent; i++) {
      const r = (q: string) => random(`kvent${seed}|${vi}|${i}|${q}`);
      // a steady stream: particle i is reborn every `life` seconds, each on its own phase
      const age = ((t + r("ph") * life) % life);
      const born = t - age;
      if (born < 0) continue;
      const kk = k * (0.7 + 0.3 * r("k"));
      const up = v0 * kk * (0.7 + 0.35 * r("u")), side = v0 * 0.12 * (r("s") - 0.5), side2 = v0 * 0.12 * (r("z") - 0.5);
      const x = p[0] + side * age + 0.9 * age * age, y = p[1] + up * age - 0.5 * G * age * age, z = p[2] + side2 * age;
      if (y < p[1] - 0.5) continue;
      if (i % 3 === 0 || (bold > 0 && i % 3 === 1 && r("bm") < bold)) {
        const s = (0.35 + 1.3 * age / life) * (0.6 + 0.6 * r("m")) * (0.6 + 0.4 * kk) * (1 + bold * (0.6 + 0.6 * r("bs")));
        const m = new THREE.Matrix4();
        if (cam) m.lookAt(cam, tmpP.set(x, y, z), new THREE.Vector3(0, 1, 0));
        m.setPosition(x, y, z);
        m.scale(tmpS.set(s, s, s));
        pm.push(m);
      } else {
        dm.push(ball(x, y, z, 0.03 + 0.05 * r("r") ** 2));
      }
    }
    // the boiling core right over the vent: big soft puffs that churn in place (bold only)
    if (bold > 0) for (let i = 0; i < 14; i++) {
      const r = (q: string) => random(`kventcore${seed}|${vi}|${i}|${q}`);
      const ph = (t * (0.9 + 0.5 * r("w")) + r("p")) % 1;
      const y = p[1] + 0.3 + ph * height * 0.45 * k, s = (0.7 + 1.1 * r("s")) * (0.5 + 0.8 * ph) * bold * (0.5 + 0.5 * k);
      const m = new THREE.Matrix4();
      const x = p[0] + 0.5 * ph * ph + 0.25 * Math.sin(t * 3 + i), z = p[2] + 0.3 * Math.cos(t * 2.6 + i * 1.7);
      if (cam) m.lookAt(cam, tmpP.set(x, y, z), new THREE.Vector3(0, 1, 0));
      m.setPosition(x, y, z);
      m.scale(tmpS.set(s, s, s));
      pm.push(m);
    }
  });
  return (
    <group>
      <Swarm geo={ballGeo()} mat={dropMat()} mats={dm} max={at.length * perVent} />
      <Swarm geo={quadGeo()} mat={mistMat()} mats={pm} max={at.length * (perVent + 14)} order={3} />
    </group>
  );
};

/**
 * Air bubbles leaving openings: `from` the openings (metres), `t` seconds since they began, `dur` how long the air
 * keeps coming (seconds), `push` the direction the air is blown out (metres a second; drag slows it), then they wobble
 * up at `rise` m/s and grow as they rise. `rate` bubbles a second from each opening.
 */
export const Bubbles: React.FC<{ from: V3[]; t: number; dur?: number; push?: V3; rise?: number; rate?: number; size?: number; seed?: number; top?: number; max?: number }> = ({
  from, t, dur = 3, push = [0, 0, 0], rise = 1.6, rate = 40, size = 0.12, seed = 1, top = -0.1, max = 900,
}) => {
  if (!(t >= 0) || from.length === 0) return null;
  const mats: THREE.Matrix4[] = [];
  const life = 6;
  const n = Math.min(max, Math.ceil(rate * Math.min(t, dur)) * from.length);
  for (let i = 0; i < n; i++) {
    const src = from[i % from.length]!, j = Math.floor(i / from.length);
    const r = (q: string) => random(`kbub${seed}|${i}|${q}`);
    const born = j / rate + r("b") / rate;
    const age = t - born;
    if (age < 0 || age > life) continue;
    const drag = (1 - Math.exp(-age * 2.4)) / 2.4;
    const sp = 0.6 + 0.8 * r("p");
    const x = src[0] + push[0] * sp * drag + 0.25 * Math.sin(age * 5 + r("w") * TAU) + (r("x") - 0.5) * 0.8;
    const z = src[2] + push[2] * sp * drag + 0.25 * Math.cos(age * 4.3 + r("w") * TAU) + (r("z") - 0.5) * 0.8;
    const y = src[1] + push[1] * sp * drag + rise * (0.7 + 0.6 * r("r")) * age;
    if (y > top) continue;
    const s = size * (0.4 + 1.2 * r("s") ** 2) * (1 + 0.25 * age);
    mats.push(ball(x, y, z, s, 0.75));
  }
  return <Swarm geo={ballGeo()} mat={bubbleMat()} mats={mats} max={max} order={2} />;
};

/** sea pouring off a surfacing casing in sheets and drops: along the line `a` → `b` (metres), `t` seconds since the
 * deck broke the surface, `k` 0..1 how much water is still on it */
export const SheetOff: React.FC<{ a: V3; b: V3; t: number; k: number; seed?: number; n?: number }> = ({ a, b, t, k, seed = 1, n = 260 }) => {
  if (!(t >= 0) || k <= 0.01) return null;
  const G = 9.81;
  const mats: THREE.Matrix4[] = [], mist: THREE.Matrix4[] = [];
  for (let i = 0; i < n; i++) {
    const r = (q: string) => random(`ksheet${seed}|${i}|${q}`);
    const life = 0.9;
    const age = (t + r("ph") * life) % life;
    const u = r("u"), side = r("side") > 0.5 ? 1 : -1;
    const p = mixV(a, b, u);
    const vz = side * (1.2 + 1.6 * r("v")) * k;
    const x = p[0] + (r("x") - 0.5) * 0.4, y = p[1] - 0.5 * G * age * age, z = p[2] + side * 0.2 + vz * age;
    if (y < 0) continue;
    if (i % 5 === 0) mist.push(ball(x, y, z, 0.25 + 0.3 * r("m")));
    else mats.push(ball(x, y, z, (0.04 + 0.06 * r("r")) * k, 1.8));
  }
  return (
    <group>
      <Swarm geo={ballGeo()} mat={dropMat()} mats={mats} max={n} />
      <Swarm geo={ballGeo()} mat={mistMat()} mats={mist} max={n} order={3} />
    </group>
  );
};

// ---- things that carry figures (props only) ---------------------------------------------------------------------

const dialCache = new Map<string, THREE.CanvasTexture>();
/** the dial face: ticks round three quarters of a circle, the last stretch red from the red mark (at `redAt` of the
 * sweep) on, and the mark's depth (`label`, a prop) painted large beside it */
function dialFace(label: string, redAt: number): THREE.CanvasTexture {
  const key = `${label}|${redAt}`;
  const hit = dialCache.get(key);
  if (hit) return hit;
  const S = 1024, c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grd.addColorStop(0, "#fbf8ef"); grd.addColorStop(0.9, "#ece5d2"); grd.addColorStop(1, "#c9bea4");
  g.fillStyle = grd; g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, TAU); g.fill();
  const a0 = Math.PI * 0.75, sweep = Math.PI * 1.5;
  const ang = (u: number) => a0 + sweep * u;
  // the red band from the mark to the end of the sweep
  g.strokeStyle = "#c62a1c"; g.lineWidth = 70;
  g.beginPath(); g.arc(S / 2, S / 2, S * 0.4, ang(redAt), ang(1)); g.stroke();
  g.strokeStyle = "#1d1a16";
  for (let i = 0; i <= 40; i++) {
    const u = i / 40, a = ang(u), big = i % 5 === 0;
    g.lineWidth = big ? 12 : 5;
    const r0 = S * (big ? 0.33 : 0.37), r1 = S * 0.45;
    g.beginPath(); g.moveTo(S / 2 + Math.cos(a) * r0, S / 2 + Math.sin(a) * r0); g.lineTo(S / 2 + Math.cos(a) * r1, S / 2 + Math.sin(a) * r1); g.stroke();
  }
  // the red mark itself, thick
  g.strokeStyle = "#8e130b"; g.lineWidth = 22;
  const ar = ang(redAt);
  g.beginPath(); g.moveTo(S / 2 + Math.cos(ar) * S * 0.28, S / 2 + Math.sin(ar) * S * 0.28); g.lineTo(S / 2 + Math.cos(ar) * S * 0.47, S / 2 + Math.sin(ar) * S * 0.47); g.stroke();
  // the depth of the red mark, painted big in the lower half of the face
  g.fillStyle = "#8e130b"; g.textAlign = "center"; g.textBaseline = "middle";
  let size = 210;
  g.font = `800 ${size}px Poppins, "Noto Sans Devanagari", sans-serif`;
  while (g.measureText(label).width > S * 0.62 && size > 60) { size -= 8; g.font = `800 ${size}px Poppins, "Noto Sans Devanagari", sans-serif`; }
  g.fillText(label, S / 2, S * 0.7);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  dialCache.set(key, t);
  return t;
}

/**
 * A depth gauge: a brass-rimmed dial under glass on a small mounting plate, facing +z. `label` is the depth of its red
 * mark (from params.fig, e.g. "350 m"); `k` 0..1 where the needle points (1 = on the red mark, the red band runs on past
 * it); `shake` a tremble of the needle. `r` the dial's radius, metres.
 */
export const DepthGauge: React.FC<{ at: V3; label: string; k: number; r?: number; ry?: number; rx?: number; shake?: number; f: number }> = ({ at, label, k, r = 0.3, ry = 0, rx = 0, shake = 0, f }) => {
  const redAt = 0.78;
  const face = dialFace(label, redAt);
  const mats = useMemo(() => ({
    face: new THREE.MeshStandardMaterial({ map: face, roughness: 0.6, emissive: "#ffffff", emissiveMap: face, emissiveIntensity: 0.22 }),
    brass: finish(new THREE.MeshStandardMaterial({ color: "#b48a3c", roughness: 0.32, metalness: 0.9 })),
    plate: finish(new THREE.MeshStandardMaterial({ color: "#3f464b", roughness: 0.55, metalness: 0.6 })),
    needle: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.4, metalness: 0.3 }),
    glass: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.02, metalness: 0, transparent: true, opacity: 0.12, envMapIntensity: 2 }),
  }), [face]);
  const u = Math.min(1.08, Math.max(0, k * redAt)) + shake * 0.006 * Math.sin(f * 1.7);
  // canvas angle (clockwise from +x, y down) → the needle's rotation about z (counter-clockwise, y up)
  const a = -(Math.PI * 0.75 + Math.PI * 1.5 * u);
  return (
    <group position={at} rotation={[rx, ry, 0, "YXZ"]}>
      <mesh material={mats.plate} position={[0, 0, -0.04]} castShadow><boxGeometry args={[r * 2.6, r * 2.6, 0.05]} /></mesh>
      <mesh material={mats.brass} rotation-x={Math.PI / 2} position={[0, 0, 0.02]}><cylinderGeometry args={[r * 1.12, r * 1.14, 0.08, 48]} /></mesh>
      <mesh material={mats.face} position={[0, 0, 0.065]}><circleGeometry args={[r, 64]} /></mesh>
      <group position={[0, 0, 0.08]} rotation-z={a}>
        <mesh material={mats.needle} position={[r * 0.36, 0, 0]}><boxGeometry args={[r * 0.9, r * 0.045, 0.01]} /></mesh>
      </group>
      <mesh material={mats.brass} position={[0, 0, 0.085]} rotation-x={Math.PI / 2}><cylinderGeometry args={[r * 0.07, r * 0.07, 0.02, 20]} /></mesh>
      <mesh material={mats.glass} position={[0, 0, 0.1]}><circleGeometry args={[r * 1.04, 48]} /></mesh>
    </group>
  );
};

const draftCache = new Map<string, THREE.CanvasTexture>();
/** white tonnage marks painted on dark paint: a ladder of short bars, a long bar and a figure at `lowAt` and at `highAt`
 * (fractions up the patch); transparent elsewhere so the paint shows through; `aspect` = height / width */
function draftTex(low: string, high: string, lowAt: number, highAt: number, aspect: number): THREE.CanvasTexture {
  const key = `${low}|${high}|${lowAt}|${highAt}|${aspect.toFixed(2)}`;
  const hit = draftCache.get(key);
  if (hit) return hit;
  const W = 512, H = Math.min(2048, Math.round(W * aspect)), c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, W, H);
  const Y = (u: number) => H * (1 - u);
  g.fillStyle = "rgba(240,240,232,0.95)";
  const n = Math.max(6, Math.round(aspect * 6));
  for (let i = 0; i <= n; i++) g.fillRect(24, Y(i / n) - 4, i % 3 === 0 ? 70 : 36, 8);
  g.fillRect(24, 0, 9, H);
  g.textAlign = "left"; g.textBaseline = "alphabetic";
  const paint = (text: string, u: number) => {
    g.fillRect(24, Y(u) - 9, W - 48, 18);
    let size = 150;
    g.font = `800 ${size}px Poppins, "Noto Sans Devanagari", sans-serif`;
    while (g.measureText(text).width > W - 70 && size > 40) { size -= 6; g.font = `800 ${size}px Poppins, "Noto Sans Devanagari", sans-serif`; }
    g.fillText(text, 48, Y(u) - 22);
  };
  paint(low, lowAt);
  paint(high, highAt);
  // weathering: the paint worn in small flecks
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + random(`kdr${i}a`) * 0.5})`; g.fillRect(random(`kdr${i}x`) * W, random(`kdr${i}y`) * H, 2 + random(`kdr${i}w`) * 5, 1 + random(`kdr${i}h`) * 3); }
  g.globalCompositeOperation = "source-over";
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  draftCache.set(key, t);
  return t;
}

/**
 * Tonnage marks painted on a flat side (the sail's): a patch `w` × `h` metres whose bottom middle is at `at`, facing
 * +z; `low` and `high` (props from params.fig, e.g. "1615 t") painted on bars at `lowAt` and `highAt` (0..1 up the
 * patch). `glow` 0..1 brightens the paint a little when the line names it.
 */
export const DraftMarks: React.FC<{ at: V3; w: number; h: number; low: string; high: string; lowAt: number; highAt: number; glow?: number }> = ({
  at, w, h, low, high, lowAt, highAt, glow = 0,
}) => {
  const map = draftTex(low, high, lowAt, highAt, h / w);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.7, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.15, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), [map]);
  mat.emissiveIntensity = 0.12 + 0.3 * Math.min(2.5, Math.max(0, glow));
  return <mesh material={mat} position={[at[0], at[1] + h / 2, at[2]]} renderOrder={2}><planeGeometry args={[w, h]} /></mesh>;
};

// ---- the boat in the sea ---------------------------------------------------------------------------------------------

/** where the boat is: `dive` 0 surfaced on its waterline .. 1 just under with the sail covered, `deep` metres more,
 * `pitch` radians nose down (+), `x` along the sea */
export type BoatPose = { dive?: number; deep?: number; pitch?: number; x?: number };
/** the pivot of the pitch: the hull's axis amidships (model metres) */
const PIVOT: V3 = [0, SC.axis, 0];
/** a point on the boat (model metres: keel y = 0, bow +x, port +z) to the world, for a boat at `b` */
export function boatPt(p: V3, b: BoatPose = {}): V3 {
  const a = -(b.pitch ?? 0), c = Math.cos(a), s = Math.sin(a);
  const dx = p[0] - PIVOT[0], dy = p[1] - PIVOT[1];
  const x = PIVOT[0] + dx * c - dy * s, y = PIVOT[1] + dx * s + dy * c;
  return [x + (b.x ?? 0), y + keelY(b.dive ?? 0, b.deep ?? 0), p[2]];
}
/** a world point into the boat's own frame (the inverse of boatPt): for an `eye` that billboards face inside the boat */
export function toBoat(p: V3, b: BoatPose = {}): V3 {
  const y0 = p[1] - keelY(b.dive ?? 0, b.deep ?? 0), x0 = p[0] - (b.x ?? 0);
  const a = b.pitch ?? 0, c = Math.cos(a), s = Math.sin(a);
  const dx = x0 - PIVOT[0], dy = y0 - PIVOT[1];
  return [PIVOT[0] + dx * c - dy * s, PIVOT[1] + dx * s + dy * c, p[2]];
}
/** the boat's model parts the beats point at (model metres) */
export const KV = {
  /** the vents on top of the four tanks (x) and their z */
  vents: [29.2, 24.4, -17.6, -23.6],
  ventZ: -0.38,
  /** the bow and stern tanks' middles */
  bowTank: 26.6,
  sternTank: -20.8,
  /** the pressure hull's middle, the control room, the gauge on its far wall */
  mid: 3.75,
  control: 6.3,
  gauge: [10.8, SC.deck + 1.85, -2.5] as V3,
  /** the air bottles (in the casing, fore and aft banks) */
  bottles: [18.5, -11.5],
  /** the flat of the sail's side (its thickest chord) where the tonnage marks are painted */
  sailMarkX: SC.sail.le - 0.3 * SC.sail.chord,
  sailMarkZ: SC.sail.thick / 2 + 0.02,
  sailBase: SC.sail.base,
  sailTop: SC.sail.top,
  /** the trim tanks, low inside the tube */
  trimFwd: 19.6,
  trimAft: -12.2,
};
/** a camera pose carried along by `d` (metres): the camera rides with a moving boat */
export const ride = (p: { pos: V3; look: V3; fov: number }, d: V3) => ({ pos: addV(p.pos, d), look: addV(p.look, d), fov: p.fov });
/** how far a boat at `b` sits from one at `a` (amidships, metres) */
export const shift = (a: BoatPose, b: BoatPose): V3 => {
  const p = boatPt([0, SC.axis, 0], a), q = boatPt([0, SC.axis, 0], b);
  return [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
};
/** the vent openings on the boat's back (model metres) */
export const ventPts = (): V3[] => KV.vents.map((x) => [x, topAt(x) + 0.15, KV.ventZ] as V3);
/** the flood openings under the four tanks (model metres): two rows each side under each tank pair */
export function floodPts(): V3[] {
  const out: V3[] = [];
  for (const x of [22.8, 25.2, 27.6, 30.0, -16.2, -18.6, -21.0, -23.4]) for (const s of [1, -1]) {
    const r = hullR(x), th = s * (Math.PI - 0.28 * Math.PI * 0.5);
    out.push([x, SC.axis + r * Math.cos(th) - 0.05, r * Math.sin(th)]);
  }
  return out;
}

/** INS Kalvari (scorpene.tsx `Scorpene`) placed in the sea at `pose`, riding a slow swell (`f` story frames) and
 * lurching down a little after `hit` (the frame air bursts out or the tanks take the sea); children are in the
 * boat's own frame (model metres), so effects ride with it */
export const Kalvari: React.FC<ScorpeneProps & { pose?: BoatPose; f?: number; hit?: number; children?: React.ReactNode }> = ({ pose = {}, f = 0, hit, children, ...props }) => (
  <group position={[pose.x ?? 0, keelY(pose.dive ?? 0, pose.deep ?? 0) + 0.12 * Math.sin(f * 0.07) - 0.25 * kick(f, hit, 30), 0]} rotation-x={0.012 * Math.sin(f * 0.05 + 1)}>
    <group position={PIVOT} rotation-z={-(pose.pitch ?? 0) - 0.015 * kick(f, hit, 30)}>
      <group position={[-PIVOT[0], -PIVOT[1], -PIVOT[2]]}>
        <Scorpene {...props} />
        {children}
      </group>
    </group>
  </group>
);

/** the crew in the dry tube (model metres): sailors at the control room's consoles and one walking the passageway,
 * in navy blue; `look` 0..1 turns their heads up toward the hull; `t` seconds for small working movements */
export const Crew: React.FC<{ t: number; walk?: number }> = ({ t, walk = 0 }) => {
  const deck = SC.deck;
  const men: { feet: V3; hands: [V3, V3]; lean: number; shirt: string }[] = [3.0, 5.64, 8.28].map((x, i) => ({
    feet: [x + 0.1, deck, -0.62],
    hands: [[x - 0.12 + 0.03 * Math.sin(t * 2.1 + i), deck + 1.02, -1.55], [x + 0.32, deck + 1.0 + 0.02 * Math.sin(t * 1.7 + i * 2), -1.6]],
    lean: 0.16,
    shirt: ["#24324d", "#2c3c5c", "#1f2b44"][i]!,
  }));
  const wx = lerp(-1.2, 1.6, clamp01(walk)) + 0.25 * Math.sin(t * 0.8);
  return (
    <group>
      {men.map((p, i) => <Person key={i} feet={p.feet} yaw={Math.PI / 2} hands={p.hands} lean={p.lean} shirt={p.shirt} />)}
      <Person feet={[wx, deck, -0.2]} yaw={0} hands={[[wx + 0.15, deck + 0.85, -0.45], [wx + 0.1 + 0.1 * Math.sin(t * 3), deck + 0.85, 0.05]]} lean={0.05} shirt="#2a3a58" />
      <Person feet={[16.4, deck, -0.7]} yaw={Math.PI / 2} hands={[[16.2, deck + 1.1, -1.5], [16.6, deck + 1.2, -1.5]]} lean={0.1} shirt="#22304a" />
    </group>
  );
};

/** the what-if: sea water inside the crew's tube (model metres) up to `level` 0..1 of the tube's height, rolling, on
 * the far half (the near half is cut away), with the sea pouring in through the forward bulkhead (`pour` 0..1) */
export const TubeFlood: React.FC<{ level: number; t: number; pour?: number }> = ({ level, t, pour = 0 }) => {
  const RIN = SC.R - SC.tp - 0.04, C = SC.axis;
  const lv = clamp01(level);
  const faceMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1f6f7d", roughness: 0.15, transparent: true, opacity: 0.78, depthWrite: false }), []);
  if (lv < 0.01 && pour < 0.01) return null;
  const y0 = C - RIN, h = y0 + 2 * RIN * lv;
  const half = Math.sqrt(Math.max(0.01, RIN * RIN - (h - C) * (h - C)));
  const x0 = -13.6, x1 = 21.1, L = x1 - x0;
  return (
    <group>
      {lv > 0.01 && <>
        {/* the section face where the near half is cut away */}
        <mesh material={faceMat} position={[(x0 + x1) / 2, (y0 + h) / 2, 0.01]} renderOrder={3}><planeGeometry args={[L, h - y0]} /></mesh>
        <RiverSurface size={[L, half]} at={[(x0 + x1) / 2, h, -half / 2]} t={t} flow={[-1.4, 0]} wave={0.07} scale={1.6} deep="#1b5d6c" shallow="#4a9aa4" foam={0.45} segments={[120, 12]} opacity={0.92} />
      </>}
      {pour > 0.01 && <Inrush at={[x1 - 0.1, C + 0.6, -0.9]} dir={[-1, -0.1, 0.25]} t={t} speed={6} radius={0.32} k={pour} floorY={Math.max(h, y0 + 0.1)} murk={0.15} seed={7} />}
    </group>
  );
};

/** air in a tank made visible (model metres): a pale shimmer filling the tank's space from `x0` to `x1`, `k` 0..1;
 * `out` 0..1 draws it up and out through the vent at `vent` (x) */
export const AirFill: React.FC<{ x0: number; x1: number; k: number; t: number; out?: number; vent?: number; seed?: number; bright?: number }> = ({ x0, x1, k, t, out = 0, vent, seed = 1, bright = 0 }) => {
  if (k <= 0.01) return null;
  const mats: THREE.Matrix4[] = [];
  const C = SC.axis;
  // `bright` 0..1 (added 2026-12-28): more and bigger puffs so the air in a tank reads from a wide shot
  const N = Math.round(70 * (1 + bright));
  for (let i = 0; i < N; i++) {
    const r = (q: string) => random(`kair${seed}|${i}|${q}`);
    const x = lerp(x0 + 0.4, x1 - 0.4, r("x"));
    const rr = Math.max(0.2, hullR(x) - 0.5) * Math.sqrt(r("r"));
    const a = r("a") * TAU * 0.5 + Math.PI;   // the far half
    let p: V3 = [x + 0.2 * Math.sin(t * 0.7 + i), C + Math.sin(a) * rr * 0.9 + 0.1 * Math.sin(t + i), Math.cos(a) * rr * 0.6 - 0.2];
    if (out > 0 && vent !== undefined) {
      const u = clamp01(out * 1.6 - r("o") * 0.6);
      p = mixV(p, [vent + (r("v") - 0.5) * 0.3, topAt(vent) + 2.5 * u, KV.ventZ], smooth(0, 1, u));
    }
    const s = (0.25 + 0.35 * r("s")) * clamp01(k) * (1 - 0.6 * clamp01(out)) * (1 + 0.9 * bright);
    mats.push(ball(p[0], p[1], p[2], s));
  }
  return <Swarm geo={quadGeo()} mat={bright > 0 ? airMatBright() : airMat()} mats={mats} max={N} order={4} />;
};
const airMatBright = () => cachedMat("ks-air-bright", () => new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, color: "#f2fdff", opacity: 0.55, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
const airMat = () => cachedMat("ks-air", () => new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, color: "#e9fbff", opacity: 0.32, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));

/** compressed air racing along a pipe made visible (added 2026-12-28 by the animator: the model's own beads were too small to
 * read): bright glowing beads streaming along the polyline `pts` (metres, in the boat's frame when a child of Kalvari) at
 * `speed` m/s, `k` 0..1 how hard (0 none), `t` seconds; with `pulse` the stream bunches into bursts */
export const AirLine: React.FC<{ pts: V3[]; t: number; k: number; n?: number; size?: number; speed?: number; seed?: number; color?: string }> = ({ pts, t, k, n = 26, size = 0.22, speed = 7, seed = 1, color }) => {
  if (k <= 0.01 || pts.length < 2) return null;
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1], pts[i]![2] - pts[i - 1]![2]));
  const L = seg[seg.length - 1]!;
  const at = (d: number): V3 => {
    let i = 1;
    while (i < seg.length - 1 && seg[i]! < d) i++;
    const u = clamp01((d - seg[i - 1]!) / (seg[i]! - seg[i - 1]! || 1));
    return mixV(pts[i - 1]!, pts[i]!, u);
  };
  const mats: THREE.Matrix4[] = [];
  for (let i = 0; i < n; i++) {
    const r = (q: string) => random(`kline${seed}|${i}|${q}`);
    const d = (((i / n) * L + t * speed * (0.85 + 0.3 * r("v"))) % L + L) % L;
    const p = at(d);
    const s = size * (0.7 + 0.6 * r("s")) * (0.4 + 0.6 * clamp01(k)) * (1 - 0.5 * smooth(0.85, 1, d / L));
    mats.push(ball(p[0], p[1], p[2], s));
  }
  const mat = color ? cachedMat(`ks-airline-${color}`, () => new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, depthTest: false, color, opacity: 0.9, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })) : airMatBright();
  return <Swarm geo={quadGeo()} mat={mat} mats={mats} max={n} order={5} />;
};

const seaStreakMat = () => cachedMat("ks-seastreak", () => new THREE.MeshBasicMaterial({ color: "#a8f0f2", transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending }));
/** specks of sea drawn in toward openings `to` (metres; `water` draws them as bright streaks of sea, added 2026-12-28): each one drifts in from up to `reach` metres out and
 * vanishes into its hole, `t` seconds, `k` 0..1 how strongly */
export const Inflow: React.FC<{ to: V3[]; t: number; k: number; reach?: number; seed?: number; n?: number; water?: boolean }> = ({ to, t, k, reach = 2.4, seed = 1, n = 160, water = false }) => {
  if (k <= 0.01 || !(t >= 0)) return null;
  const mats: THREE.Matrix4[] = [];
  for (let i = 0; i < n; i++) {
    const r = (q: string) => random(`kin${seed}|${i}|${q}`);
    const dst = to[i % to.length]!;
    const life = 1.1 + 0.6 * r("l");
    const u = ((t + r("p") * life) % life) / life;
    const a = r("a") * TAU, b = (r("b") - 0.5) * 2;
    const from: V3 = [dst[0] + Math.cos(a) * reach, dst[1] - Math.abs(b) * reach * 0.7 - 0.3, dst[2] + Math.sin(a) * reach * (dst[2] >= 0 ? 1 : -1) * 0.8];
    const e = u * u;
    const p = mixV(from, dst, e);
    if (water) {
      // a streak of sea stretched along its way in, so it reads as water being drawn in rather than air leaving
      const d = new THREE.Vector3(dst[0] - from[0], dst[1] - from[1], dst[2] - from[2]).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
      const w = (0.05 + 0.04 * r("s")) * k * (1 - smooth(0.85, 1, u));
      mats.push(new THREE.Matrix4().compose(tmpP.set(p[0], p[1], p[2]), q, tmpS.set(w, w * (3 + 5 * u), w)));
    } else mats.push(ball(p[0], p[1], p[2], (0.04 + 0.04 * r("s")) * k * (1 - smooth(0.8, 1, u))));
  }
  return <Swarm geo={ballGeo()} mat={water ? seaStreakMat() : bubbleMat()} mats={mats} max={n} order={2} />;
};

export default {};
