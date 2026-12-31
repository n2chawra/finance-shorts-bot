// Shared bits for v-20261231-102 (the Gimli Glider: an Air Canada 767 out of fuel, flown sideways to the runway): the jet
// at the origin in metres (nose +x, right wing toward +z), crabbed nose-right with the left wing low; Manitoba farm
// country at a summer evening `alt` metres below it with the old Gimli air base's runways, the drag strip on one of them
// (cars, trailers, people), Lake Winnipeg far off; the camera anchors. Geometry and timing only: every figure comes from
// params.fig.
import React, { useMemo } from "react";
import { Easing, Freeze, random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { cue, PuffDeck, Stage3D, wordCamera, type CamAnchor, type CamKey, type V3, type WordCam } from "../../three/index";
import { B767, Boeing767 } from "../../three/daylight/b767";
import { Visitor } from "../../three/daylight/blackbirdramp";
import { FarSight } from "../../three/daylight/farsight";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const pulse = (f: number, a: number, w = 10) => Math.max(0, 1 - Math.abs(f - a) / w);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** a thing acting on its word: a short damped jolt after each `hit` frame (0 at rest) */
export function bump(f: number, hit?: number | number[]): number {
  const hs = hit === undefined ? [] : Array.isArray(hit) ? hit : [hit];
  return hs.reduce((s, h) => { const t = f - h; return t < 0 || t > 24 ? s : s + Math.sin(t * 0.7) * Math.exp(-t / 7); }, 0);
}

/** the slip: the nose yawed right (toward +z) and the left wing down, in radians */
export const YAW = -0.36;
export const ROLL = -0.2;
/** where the runway starts, ahead of the jet along +x, at the base's height (m) */
export const RUNWAY_X = 260;

const C = B767.bodyY;

/** a point in the jet's own frame → the world, through the slip the <Jet/> applies (yaw and roll by `slip`, pitch `nose`) */
export function jetPt(v: readonly number[], slip = 1, nose = -0.03): V3 {
  const s = Math.max(0, slip);
  const rx = ROLL * s, ry = YAW * s, rz = nose;
  // three's default Euler order XYZ: world = Rx · Ry · Rz · v
  let [x, y, z] = [v[0]!, v[1]!, v[2]!];
  [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
  [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)];
  [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)];
  return [x, y, z];
}

/** an anchor that puts the camera at `pos` looking at `look` when framed at shot size `size` (wide 2.1, medium 1, close 0.5) */
export function aim(pos: V3, look: V3, size = 1): CamAnchor {
  const dir: V3 = [pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]];
  return { look, dir, d: Math.hypot(dir[0], dir[1], dir[2]) / size };
}
/** Anchors with the jet at the origin (nose +x, the left side, which faces the oncoming air in the slip, toward -z). */
export const A: Record<string, CamAnchor> = {
  jet: { look: [2, C - 6, 0], dir: [0.48, 0.34, -0.81], d: 80 },
  engine: { look: [B767.engine[0], B767.engine[1], -B767.engine[2]], dir: [0.62, 0.08, -0.78], d: 16 },
  cockpit: { look: [B767.cockpit[0] - 1, B767.cockpit[1], -0.6], dir: [0.55, 0.22, -0.8], d: 14 },
  runway: { look: [RUNWAY_X, -120, 0], dir: [-0.62, 0.42, -0.66], d: 120 },
  nose: { look: [B767.cockpit[0] - 1.5, B767.cockpit[1] - 0.4, 0], dir: [0.45, 0.25, -0.86], d: 13 },
  wheel: { look: B767.wheelAt, dir: [-0.5, 0.35, 0.8], d: 3.2 },
  pedal: { look: B767.pedalAt, dir: [-0.4, 0.45, 0.8], d: 3.0 },
  belly: { look: [-2, 1.2, 0], dir: [0.3, -0.4, 0.86], d: 28 },
  rat: { look: B767.ratAt, dir: [0.35, -0.2, 0.92], d: 7 },
  flank: { look: [0, C - 4, 0], dir: [0.12, 0.3, -0.95], d: 62 },
  gear: { look: [B767.mainX, 1.2, 0], dir: [0.45, 0.05, -0.89], d: 44 },
  nosegear: { look: [B767.cockpit[0] - 4, 1.2, 0], dir: [0.55, 0.12, -0.83], d: 26 },
};

/** params.camera → Camera3D keys (the kit's word camera). */
export function camKeys(p: SceneProps, anchors: Record<string, CamAnchor> = A, cams?: WordCam[], fov = 38): CamKey[] {
  const list = cams ?? (((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[]);
  return wordCamera(p.beat.events, list, anchors, 30, fov);
}

/** a simple car or a trailer on the drag strip (in its own frame, along x) */
const Car: React.FC<{ color: string; long?: number; tall?: number }> = ({ color, long = 4.4, tall = 1.3 }) => (
  <group>
    <mesh position={[0, 0.55 + tall * 0.3, 0]} castShadow><boxGeometry args={[long, tall * 0.6, 1.8]} /><meshStandardMaterial color={color} roughness={0.35} metalness={0.4} /></mesh>
    <mesh position={[-0.2, 0.55 + tall * 0.75, 0]} castShadow><boxGeometry args={[long * 0.5, tall * 0.4, 1.6]} /><meshStandardMaterial color="#26313d" roughness={0.15} metalness={0.5} /></mesh>
    {[1, -1].map((sx) => [1, -1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * long * 0.33, 0.35, sz * 0.9]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.35, 0.35, 0.25, 14]} /><meshStandardMaterial color="#151515" roughness={0.8} /></mesh>))}
  </group>
);

/** The old air base: two long runways crossing, the one we land on along x from RUNWAY_X; part of it a drag strip with
 * cars, trailers and people near its far end. `run` 0..1 sends the people walking off the concrete. */
export const AirBase: React.FC<{ f: number; run?: number; look?: number }> = ({ f, run = 0, look = 0 }) => {
  const cars = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ x: RUNWAY_X + 1140 + i * 9 + random(`gc${i}`) * 4, z: (i % 2 ? 1 : -1) * (6 + random(`gz${i}`) * 10),
    color: ["#c0392b", "#f1c40f", "#2e86c1", "#ecf0f1", "#27ae60", "#8e44ad"][i % 6]!, trailer: i % 4 === 3 })), []);
  const people = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ x: RUNWAY_X + 1130 + random(`gp${i}`) * 90, z: (random(`gq${i}`) - 0.5) * 36,
    coat: ["#365f8c", "#b8483a", "#e2c25a", "#3f7a52", "#efefe8", "#2b3c5a"][i % 6]!, kid: random(`gk${i}`) < 0.2 })), []);
  return (
    <group>
      {/* runway 32L along x, 2,200 m long, 60 m wide, and a crossing runway */}
      <mesh rotation-x={-Math.PI / 2} position={[RUNWAY_X + 1100, 0.05, 0]} receiveShadow><planeGeometry args={[2200, 60]} /><meshStandardMaterial color="#5d5f61" roughness={0.9} /></mesh>
      <mesh rotation-x={-Math.PI / 2} rotation-z={0.9} position={[RUNWAY_X + 900, 0.04, 200]} receiveShadow><planeGeometry args={[1800, 50]} /><meshStandardMaterial color="#64666a" roughness={0.9} /></mesh>
      {Array.from({ length: 40 }, (_, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[RUNWAY_X + 40 + i * 55, 0.07, 0]}><planeGeometry args={[30, 1]} /><meshBasicMaterial color="#e8e6dc" /></mesh>)}
      {Array.from({ length: 10 }, (_, i) => <mesh key={`t${i}`} rotation-x={-Math.PI / 2} position={[RUNWAY_X + 12, 0.07, -24 + i * 5.3]}><planeGeometry args={[18, 2.2]} /><meshBasicMaterial color="#e8e6dc" /></mesh>)}
      {/* the drag strip's start line and its cars, trailers and people */}
      <mesh rotation-x={-Math.PI / 2} position={[RUNWAY_X + 1125, 0.08, 0]}><planeGeometry args={[1.2, 50]} /><meshBasicMaterial color="#f4f4ee" /></mesh>
      {cars.map((c, i) => <group key={i} position={[c.x, 0, c.z]} rotation-y={0.1 * (random(`gr${i}`) - 0.5)}><Car color={c.color} long={c.trailer ? 7 : 4.4} tall={c.trailer ? 2.4 : 1.3} /></group>)}
      {people.map((q, i) => (
        <group key={`p${i}`} position={[q.x + run * 10, 0, q.z + run * (q.z > 0 ? 30 : -30)]} rotation-y={(q.z > 0 ? -1 : 1) * Math.PI / 2 * run + look * (i % 3 - 1) * 0.3 + Math.PI}>
          <group scale={2.2}><Visitor coat={q.coat} kid={q.kid} walk={run > 0.02 ? f * 0.3 + i : 0} /></group>
        </group>
      ))}
    </group>
  );
};

/** Manitoba farm country: a patchwork of wheat, canola, pasture and fallow fields with section roads and shelter belts,
 * flat to the horizon (metres, the ground at y = 0) */
const Prairie: React.FC = () => {
  const fields = useMemo(() => {
    const out: { x: number; z: number; w: number; d: number; c: string }[] = [];
    const cols = ["#c2a443", "#8fae3e", "#e0c34a", "#5f8a35", "#efd23c", "#7d6a3c", "#a9bf55", "#4f7a32"];
    for (let i = -14; i < 14; i++) for (let j = -10; j < 10; j++) {
      const w = 400, x = i * w, z = j * w;
      out.push({ x: x + w / 2, z: z + w / 2, w: w - 6, d: w - 6, c: cols[Math.floor(random(`pf${i},${j}`) * cols.length)]! });
    }
    return out;
  }, []);
  const belts = useMemo(() => Array.from({ length: 60 }, (_, i) => ({ x: -5600 + random(`bx${i}`) * 11200, z: Math.round((random(`bz${i}`) - 0.5) * 20) * 400 + 197, l: 150 + random(`bl${i}`) * 250 })), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.3, 0]} receiveShadow><planeGeometry args={[14000, 10000]} /><meshStandardMaterial color="#8a8a5a" roughness={1} /></mesh>
      {fields.map((q, i) => <mesh key={i} rotation-x={-Math.PI / 2} position={[q.x, -0.1, q.z]} receiveShadow><planeGeometry args={[q.w, q.d]} /><meshStandardMaterial color={q.c} roughness={1} /></mesh>)}
      {belts.map((b, i) => <mesh key={`b${i}`} position={[b.x, 6, b.z]} castShadow><boxGeometry args={[b.l, 12, 8]} /><meshStandardMaterial color="#3f5a2c" roughness={1} /></mesh>)}
    </group>
  );
};

/** Lake Winnipeg off to the side, a broad sheet of evening water to the horizon */
const Lake: React.FC = () => (
  <mesh rotation-x={-Math.PI / 2} position={[1200, -0.5, -3200]}><planeGeometry args={[9000, 3000]} /><meshStandardMaterial color="#5f86ad" roughness={0.25} metalness={0.3} /></mesh>
);

/** Golden-hour evening over Manitoba farm country, the ground `alt` metres below the jet (at the origin); `slide` moves
 * the ground back along -x (the jet's way along the ground). */
export const PrairieStage: React.FC<{ f: number; alt: number; slide?: number; base?: boolean; run?: number; look?: number; overlay?: React.ReactNode; children?: React.ReactNode; dof?: number }> = ({
  f, alt, slide = 0, base = true, run = 0, look = 0, overlay, children, dof = 0.06,
}) => (
  <Freeze frame={f}>
    <Stage3D backdrop={{ top: "#4f7fb9", bottom: "#f5c690", glow: "rgba(255,190,120,0.14)" }} floor={false} bloom={0.42} dof={dof} blur={0.5} light={0.5}
      threshold={0.95} fog={{ color: "#f1d8b8", near: 2600, far: 15000 }} shadowBox={60} overlay={overlay}>
      <FarSight far={20000} near={0.25} />
      <directionalLight position={[-60, 28, -40]} intensity={1.35} color="#ffd6a4" castShadow />
      <hemisphereLight args={["#a9c6e8", "#5d5a3a", 0.55]} />
      <group position={[-slide, -alt, 0]}>
        <Prairie />
        <Lake />
        {base && <AirBase f={f} run={run} look={look} />}
      </group>
      {/* fair-weather cumulus at the jet's height far off, and a broken layer between the jet and the fields */}
      <PuffDeck f={f} speed={0.15} y={30} z0={-1900} zSpan={900} span={7000} n={36} size={26} opacity={1} stretch={1.6} tint="#fff1e2" shade="#e3c7b4" />
      {alt > 120 && <PuffDeck f={f} speed={0.2} y={-alt * 0.55} z0={-900} zSpan={1800} span={6000} n={46} size={16} opacity={0.95} stretch={1.5} tint="#fff6ec" shade="#e7d2c2" />}
      {children}
    </Stage3D>
  </Freeze>
);

/** The 767 in the slip (yaw and roll ease in by `slip` 0..1), with its stopped engines and its little propeller down. */
export const Jet: React.FC<{ f: number; at?: V3; slip?: number; nose?: number; hit?: number | number[]; see?: number; rat?: number; aileron?: number; rudder?: number;
  lit?: number; wheel?: number; pedal?: number; gear?: number; noseGear?: number; cabin?: boolean; children?: React.ReactNode }> = ({
  f, at = [0, 0, 0], slip = 1, nose = -0.03, hit, see = 0, rat = 1, aileron, rudder, lit = 0, wheel, pedal, gear = 1, noseGear, cabin = true, children,
}) => {
  const b = bump(f, hit);
  const s = Math.min(1, Math.max(0, slip));
  return (
    <group position={[at[0], at[1] + 0.3 * b, at[2]]} rotation={[ROLL * s + 0.012 * Math.sin(f / 17) + 0.015 * b, YAW * s, nose]}>
      <Boeing767 f={f} gear={gear} noseGear={noseGear} rat={rat} ratSpin={f * 0.9} spin={f * 0.03} see={see}
        aileron={aileron ?? s} rudder={rudder ?? s} lit={lit} wheel={wheel ?? s} pedal={pedal ?? s} cabin={cabin} />
      {children}
    </group>
  );
};

/** Air streaks running back past the jet (in the world frame, flowing along -x); `pile` 0..1 bends them against the
 * left flank and swirls them off behind, lit orange by `lit`. */
export const Streaks: React.FC<{ f: number; k: number; pile?: number; lit?: number; n?: number; w?: number }> = ({ f, k, pile = 0, lit = 0, n = 40, w = 0.07 }) => {
  if (k <= 0.01) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const y = 1 + random(`st-y${i}`) * 8, z0 = -(4 + random(`st-z${i}`) * 26);
        const x = 60 - ((f * 3.2 + random(`st-x${i}`) * 140) % 140);
        // against the flank (z near the skin) the streak bends round and is thrown off sideways behind it
        const near = Math.max(0, 1 - Math.abs(z0 + 6) / 14) * pile;
        const z = z0 + (x < 0 ? -near * Math.min(10, -x * 0.25) : 0);
        const len = 6 + 8 * random(`st-l${i}`);
        return (
          <mesh key={i} position={[x, y, z]} rotation-y={x < 0 ? near * 0.5 : 0}>
            <boxGeometry args={[len, w, w]} />
            <meshBasicMaterial color={near > 0.3 && lit > 0.1 ? "#ff9a4a" : "#ffffff"} transparent opacity={0.45 * k * (0.5 + 0.5 * near)} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The "ILLUSTRATION" tag, top right under the logo's row. */
export const IllTag: React.FC = () => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(12,47,85,0.55)", border: "2px solid rgba(255,255,255,0.5)", fontFamily: "Anton, Poppins, sans-serif", fontSize: 44, letterSpacing: 3, color: "#f4f7fb" }}>
    ILLUSTRATION
  </div>
);

export default Jet;
