// Models for the hand-pump sample: an India-Mark-II-style deep-well hand pump (working handle, rod,
// spout, water), a villager who pumps it (two-bone arms that hold the handle), the old rope well, the
// village around them and the ground cut open to the water layer. All motion is a pure function of
// the frame.
import { RoundedBox } from "@react-three/drei";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import {
  barkMap, brickMap, concreteMap, dirtMap, dirtRough, galvanised, ironRough, leafMap, paintedIron, STRATA, strataMap, waterStreaks,
} from "./materials";
import type { FlowState } from "./flow";
import type { V3 } from "./stage";

const v3 = (a: V3) => new THREE.Vector3(...a);
const TAU = Math.PI * 2;

// ---- the pump's geometry and its moving parts ----------------------------------------------------

export const PUMP = {
  slabTop: 0.18,
  pivot: [-0.04, 1.36, 0] as V3,
  long: 1.25,
  short: 0.2,
  spoutEnd: [0, 0.9, 0.56] as V3,
  /** handle angle of the long arm (radians above level): up = ready, down = pushed */
  up: 0.36,
  down: -0.24,
};

/** the end of the long arm (where the hands are) */
export function handleEnd(a: number): V3 {
  const p = PUMP.pivot;
  return [p[0] - PUMP.long * Math.cos(a), p[1] + PUMP.long * Math.sin(a), 0];
}
/** how far the rod is lifted (0 at the up position, ≈0.2 at the down position) */
export function rodLift(a: number): number {
  return PUMP.short * (Math.sin(PUMP.up) - Math.sin(a)) * 0.95;
}
/** a pumping cycle: the handle angle, and the stroke (+1 going down = rod rising = water lifted) */
export function pumping(f: number, period = 36, phase = 0): { a: number; stroke: number } {
  const t = (f + phase) / period;
  const c = Math.cos(t * TAU); // 1 = up
  const shaped = Math.sign(c) * Math.pow(Math.abs(c), 0.7);
  const a = PUMP.down + (PUMP.up - PUMP.down) * (shaped * 0.5 + 0.5);
  return { a, stroke: Math.sin(t * TAU) > 0 ? 1 : -1 };
}

const useMats = () => useMemo(() => {
  const ironMap = paintedIron("#2f5d73", "pump");
  const iron = new THREE.MeshStandardMaterial({ map: ironMap, roughnessMap: ironRough("pump"), roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide });
  const ironDark = new THREE.MeshStandardMaterial({ color: "#3a3c3e", roughness: 0.55, metalness: 0.7, side: THREE.DoubleSide });
  const galv = new THREE.MeshStandardMaterial({ map: galvanised(), roughness: 0.38, metalness: 0.85, side: THREE.DoubleSide });
  const concrete = new THREE.MeshStandardMaterial({ map: concreteMap([1, 1]), roughness: 0.92 });
  const water = new THREE.MeshPhysicalMaterial({ color: "#3aa4e6", emissive: "#0d4f86", emissiveIntensity: 0.55, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.82, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const brass = new THREE.MeshStandardMaterial({ color: "#b8893e", roughness: 0.32, metalness: 0.9, side: THREE.DoubleSide });
  const leather = new THREE.MeshStandardMaterial({ color: "#6b4126", roughness: 0.75, side: THREE.DoubleSide });
  return { iron, ironDark, galv, concrete, water, brass, leather };
}, []);
export type Mats = ReturnType<typeof useMats>;

const CUT = new THREE.MeshStandardMaterial({ color: "#c94a32", roughness: 0.55 });
const INNER = new THREE.MeshStandardMaterial({ color: "#5d5a55", roughness: 0.6, metalness: 0.4, side: THREE.DoubleSide });

/** A pipe sliced in half toward the viewer (+z): the back half of its outer wall, its inner wall in
 * shadow, and the two cut faces painted the classic section red, so the wall reads as solid metal. */
export const CutTube: React.FC<{ y0: number; y1: number; r: number; t: number; mat: THREE.Material; r1?: number }> = ({ y0, y1, r, t, mat, r1 }) => {
  const h = y1 - y0, top = r1 ?? r;
  return (
    <group position={[0, (y0 + y1) / 2, 0]}>
      <mesh castShadow receiveShadow material={mat}><cylinderGeometry args={[top, r, h, 40, 1, true, Math.PI / 2, Math.PI]} /></mesh>
      <mesh receiveShadow material={INNER}><cylinderGeometry args={[top - t, r - t, h, 40, 1, true, Math.PI / 2, Math.PI]} /></mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * ((r + top) / 2 - t / 2), 0, 0.001]} material={CUT}><boxGeometry args={[t, h, 0.003]} /></mesh>
      ))}
    </group>
  );
};

/** smooth value noise from sines (deterministic, cheap) */
const wobble = (x: number, z: number) =>
  Math.sin(x * 0.21 + z * 0.13) * 0.5 + Math.sin(x * 0.07 - z * 0.19 + 1.3) * 0.7 + Math.sin(x * 0.53 + z * 0.41 + 2.1) * 0.25 + Math.sin(z * 0.9 - x * 0.3) * 0.12;

/** colours the ground's vertices (dry, damp, a little green) and rolls it into low hills far away;
 * the wet ring around the pump and its drain is darker */
function shapeGround(g: THREE.BufferGeometry, wetAround = true): THREE.BufferGeometry {
  const pos = g.attributes.position!;
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = -pos.getY(i); // plane in XY; world z = -y
    const d = Math.hypot(x, z);
    const n = wobble(x, z);
    let c: [number, number, number] = n > 0.55 ? [0.86, 0.92, 0.72] : n < -0.5 ? [0.8, 0.74, 0.67] : [1, 0.97, 0.92];
    const wet = wetAround ? Math.max(0, 1 - Math.hypot(x, z - 0.4) / 2.2) + Math.max(0, 1 - Math.hypot(x * 2.2, (z - 3.2) * 0.6) / 1.6) : 0;
    c = c.map((v) => v * (1 - Math.min(0.32, wet * 0.32))) as typeof c;
    col.set(c, i * 3);
    if (d > 9) pos.setZ(i, Math.pow((d - 9) / 50, 1.6) * 6 * (0.6 + 0.4 * Math.sin(x * 0.05 + z * 0.04)));
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** The stream from the spout into whatever is below (`drop` metres), scrolling; `on` 0..1. */
export const Stream: React.FC<{ from: V3; drop: number; on: number; f: number }> = ({ from, drop, on, f }) => {
  const mat = useMemo(() => {
    const t = waterStreaks().clone();
    t.needsUpdate = true;
    return new THREE.MeshPhysicalMaterial({ map: t, color: "#d6ecf7", roughness: 0.05, transparent: true, opacity: 0.85, clearcoat: 1, depthWrite: false });
  }, []);
  mat.map!.offset.y = (f * 0.09) % 1;
  if (on <= 0.01) return null;
  const len = drop * Math.min(1, on * 1.4);
  const drops = Array.from({ length: 14 }, (_, i) => {
    const life = ((f * 1.3 + i * 7.3) % 18) / 18;
    const ang = random(`sp${i}`) * TAU;
    const sp = 0.08 + random(`spv${i}`) * 0.14;
    return { p: [from[0] + Math.cos(ang) * sp * life, from[1] - drop + 0.02 + Math.sin(life * Math.PI) * 0.12, from[2] + Math.sin(ang) * sp * life] as V3, s: 0.006 * (1 - life) + 0.002 };
  });
  return (
    <group>
      <mesh position={[from[0], from[1] - len / 2, from[2]]} material={mat}>
        <cylinderGeometry args={[0.024 * (0.6 + on * 0.4), 0.03 * (0.6 + on * 0.4), len, 16, 1, true]} />
      </mesh>
      {on > 0.6 && drops.map((d, i) => (
        <mesh key={i} position={d.p}>
          <sphereGeometry args={[d.s, 8, 6]} />
          <meshPhysicalMaterial color="#cfe9f6" roughness={0.02} transparent opacity={0.55} clearcoat={1} />
        </mesh>
      ))}
    </group>
  );
};

/** The hand pump on its concrete platform, handle at angle `a`. `cut` opens the head so the rod and
 * the rising water show; `waterIn` 0..1 is how full the head is. */
export const HandPump: React.FC<{ a: number; flow?: number; f: number; cut?: boolean; waterIn?: number; bucket?: number; slab?: boolean }> = ({
  a, flow = 0, f, cut = false, waterIn = 0, bucket, slab = true,
}) => {
  const m = useMats();
  const P = PUMP.pivot;
  const end = handleEnd(a);
  const sx = P[0] + PUMP.short * Math.cos(a), sy = P[1] - PUMP.short * Math.sin(a);
  const lift = rodLift(a);
  const half = cut ? Math.PI : TAU;
  const theta0 = cut ? Math.PI / 2 : 0;
  return (
    <group>
      {slab && (
        <group>
          {/* the round platform with a raised rim and a drain channel toward +z */}
          <mesh position={[0, 0.09, 0]} castShadow receiveShadow material={m.concrete}>
            <cylinderGeometry args={[1.3, 1.36, 0.18, 48]} />
          </mesh>
          <mesh position={[0, 0.19, 0]} rotation-x={Math.PI / 2} castShadow receiveShadow material={m.concrete}>
            <torusGeometry args={[1.24, 0.05, 10, 64]} />
          </mesh>
          <RoundedBox args={[0.42, 0.16, 1.6]} radius={0.03} position={[0, 0.08, 1.9]} castShadow receiveShadow material={m.concrete} />
          {/* the wet patch under the spout */}
          <mesh position={[0.05, PUMP.slabTop + 0.002, 0.55]} rotation-x={-Math.PI / 2} receiveShadow>
            <circleGeometry args={[0.5, 40]} />
            <meshStandardMaterial color="#55524c" roughness={0.18} transparent opacity={0.55} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.162, 1.9]} rotation-x={-Math.PI / 2} receiveShadow>
            <planeGeometry args={[0.24, 1.6]} />
            <meshStandardMaterial color="#5c6b70" roughness={0.15} metalness={0.1} />
          </mesh>
        </group>
      )}
      {/* flange + pedestal */}
      <mesh position={[0, PUMP.slabTop + 0.02, 0]} castShadow material={m.iron}><cylinderGeometry args={[0.24, 0.26, 0.04, 32]} /></mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.cos(i * TAU / 4 + 0.78) * 0.2, PUMP.slabTop + 0.05, Math.sin(i * TAU / 4 + 0.78) * 0.2]} castShadow material={m.ironDark}>
          <cylinderGeometry args={[0.018, 0.018, 0.03, 6]} />
        </mesh>
      ))}
      {cut ? <CutTube y0={0.18} y1={0.78} r={0.09} r1={0.07} t={0.014} mat={m.iron} /> : (
        <mesh position={[0, 0.48, 0]} castShadow material={m.iron}><cylinderGeometry args={[0.07, 0.09, 0.6, 32]} /></mesh>
      )}
      {/* the water tank */}
      {cut ? <CutTube y0={0.73} y1={1.23} r={0.115} t={0.012} mat={m.iron} /> : (
        <mesh position={[0, 0.98, 0]} castShadow material={m.iron}><cylinderGeometry args={[0.115, 0.115, 0.5, 40]} /></mesh>
      )}
      <mesh position={[0, 0.78, 0]} castShadow material={m.iron}><cylinderGeometry args={[0.13, 0.13, 0.05, 40, 1, false, theta0, half]} /></mesh>
      <mesh position={[0, 1.2, 0]} castShadow material={m.iron}><cylinderGeometry args={[0.13, 0.13, 0.05, 40, 1, false, theta0, half]} /></mesh>
      {cut && waterIn > 0 && (
        <mesh position={[0, 0.2 + waterIn * 0.85 * 0.5, 0]} material={m.water}>
          <cylinderGeometry args={[0.098, 0.098, waterIn * 0.85, 32, 1, false, theta0, half]} />
        </mesh>
      )}
      {/* the head: a cover box with the axle bracket */}
      <RoundedBox args={[0.28, 0.12, 0.24]} radius={0.02} position={[0.03, 1.29, 0]} castShadow material={m.iron} />
      <RoundedBox args={[0.31, 0.022, 0.27]} radius={0.008} position={[0.03, 1.36, 0]} castShadow material={m.iron} />
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([bx, bz], i) => (
        <mesh key={i} position={[0.03 + bx! * 0.13, 1.375, bz! * 0.115]} castShadow material={m.galv}><cylinderGeometry args={[0.012, 0.012, 0.014, 6]} /></mesh>
      ))}
      <RoundedBox args={[0.12, 0.14, 0.04]} radius={0.01} position={[P[0], P[1], 0.11]} castShadow material={m.iron} />
      <RoundedBox args={[0.12, 0.14, 0.04]} radius={0.01} position={[P[0], P[1], -0.11]} castShadow material={m.iron} />
      <mesh position={P} rotation-x={Math.PI / 2} castShadow material={m.galv}><cylinderGeometry args={[0.022, 0.022, 0.3, 16]} /></mesh>
      {/* the spout: out of the tank toward +z and down */}
      <mesh position={[0, 0.96, 0.27]} rotation-x={Math.PI / 2} castShadow material={m.iron}><cylinderGeometry args={[0.035, 0.04, 0.34, 20]} /></mesh>
      <mesh position={[0, 0.93, 0.47]} rotation-x={Math.PI / 2 + 0.5} castShadow material={m.iron}><cylinderGeometry args={[0.032, 0.035, 0.12, 20]} /></mesh>
      <mesh position={[0, 0.905, 0.52]} rotation-x={0.5 - Math.PI / 2} castShadow material={m.iron}><torusGeometry args={[0.034, 0.008, 8, 24]} /></mesh>
      {/* the handle: a tapered bar through the axle, a grip across its end, a short arm with the chain */}
      <group position={P} rotation-z={-a}>
        <mesh position={[-PUMP.long / 2, 0, 0]} rotation-z={Math.PI / 2} castShadow material={m.iron}>
          <cylinderGeometry args={[0.026, 0.04, PUMP.long, 16]} />
        </mesh>
        <mesh position={[-PUMP.long, 0, 0]} rotation-x={Math.PI / 2} castShadow material={m.galv}><cylinderGeometry args={[0.026, 0.026, 0.4, 16]} /></mesh>
        <RoundedBox args={[PUMP.short + 0.08, 0.09, 0.07]} radius={0.02} position={[PUMP.short / 2, 0, 0]} castShadow material={m.iron} />
      </group>
      {/* the connecting chain/rod from the short arm down the middle */}
      <mesh position={[sx, (sy + 0.9) / 2, 0]} castShadow material={m.galv}><cylinderGeometry args={[0.012, 0.012, Math.max(0.05, sy - 0.9), 8]} /></mesh>
      {cut && (
        <mesh position={[sx * 0.2, 0.55 + lift, 0]} material={m.galv}><cylinderGeometry args={[0.012, 0.012, 1.1, 8]} /></mesh>
      )}
      <Stream from={PUMP.spoutEnd} drop={PUMP.spoutEnd[1] - (bucket !== undefined ? 0.2 + 0.3 * bucket + 0.02 : PUMP.slabTop)} on={flow} f={f} />
      {bucket !== undefined && <Bucket at={[0, PUMP.slabTop, 0.56]} fill={bucket} />}
      {/* keep the end point exported for the hands */}
      <group position={end} />
    </group>
  );
};

/** a steel bucket (balti) with its handle; `fill` 0..1 */
export const Bucket: React.FC<{ at: V3; fill: number; rot?: number }> = ({ at, fill, rot = 0 }) => {
  const m = useMats();
  const pts = useMemo(() => [new THREE.Vector2(0, 0), new THREE.Vector2(0.13, 0), new THREE.Vector2(0.135, 0.01), new THREE.Vector2(0.17, 0.3), new THREE.Vector2(0.178, 0.31)], []);
  return (
    <group position={at} rotation-y={rot}>
      <mesh castShadow receiveShadow material={m.galv}><latheGeometry args={[pts, 40]} /></mesh>
      <mesh position={[0, 0.3, 0]} rotation-x={Math.PI / 2} material={m.galv}><torusGeometry args={[0.176, 0.008, 6, 40]} /></mesh>
      <mesh position={[0, 0.3, 0]} rotation-z={0.25} castShadow material={m.galv}><torusGeometry args={[0.17, 0.004, 6, 30, Math.PI]} /></mesh>
      {fill > 0.01 && (
        <mesh position={[0, 0.02 + fill * 0.27, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.132 + fill * 0.04, 40]} />
          <meshPhysicalMaterial color="#5f9fbf" roughness={0.04} clearcoat={1} transparent opacity={0.9} />
        </mesh>
      )}
    </group>
  );
};

// ---- a villager ----------------------------------------------------------------------------------

function Seg({ a, b, r, mat }: { a: THREE.Vector3; b: THREE.Vector3; r: number; mat: THREE.Material }) {
  const d = b.clone().sub(a);
  const len = Math.max(0.001, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return (
    <mesh position={mid} quaternion={q} castShadow receiveShadow material={mat}>
      <capsuleGeometry args={[r, len, 6, 14]} />
    </mesh>
  );
}

/** two-bone reach: the elbow (or knee) for a limb from `s` to target `t`, bending toward `pole` */
function ik(s: THREE.Vector3, t: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3): [THREE.Vector3, THREE.Vector3] {
  const dv = t.clone().sub(s);
  const d = Math.min(dv.length(), l1 + l2 - 0.002);
  const dir = dv.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const bend = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  const elbow = s.clone().add(dir.clone().multiplyScalar(a)).add(bend.multiplyScalar(h));
  const hand = s.clone().add(dir.multiplyScalar(d));
  return [elbow, hand];
}

const usePersonMats = (shirt: string) => useMemo(() => ({
  skin: new THREE.MeshStandardMaterial({ color: "#8a5a3e", roughness: 0.58 }),
  shirt: new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.9 }),
  pants: new THREE.MeshStandardMaterial({ color: "#e8e0cc", roughness: 0.9 }),
  hair: new THREE.MeshStandardMaterial({ color: "#1b1512", roughness: 0.7 }),
  dark: new THREE.MeshStandardMaterial({ color: "#120d0a", roughness: 0.3 }),
  sandal: new THREE.MeshStandardMaterial({ color: "#4a3324", roughness: 0.8 }),
}), [shirt]);

/** A person standing at `feet`, facing +x (turned by `yaw`), reaching both hands to `hands`
 * (world points). `lean` 0..0.5 bends the back forward; `crouch` bends the knees. */
export const Person: React.FC<{ feet: V3; yaw?: number; hands: [V3, V3]; lean?: number; crouch?: number; shirt?: string; look?: V3 }> = ({
  feet, yaw = 0, hands, lean = 0.1, crouch = 0, shirt = "#2f6f73",
}) => {
  const m = usePersonMats(shirt);
  // work in the person's local frame, then place the group
  const inv = new THREE.Matrix4().makeRotationY(-yaw);
  const toLocal = (w: V3) => v3(w).sub(v3(feet)).applyMatrix4(inv);
  const hipY = 0.93 - crouch * 0.12;
  const hip = new THREE.Vector3(0, hipY, 0);
  const up = new THREE.Vector3(Math.sin(lean), Math.cos(lean), 0);
  const chest = hip.clone().add(up.clone().multiplyScalar(0.5));
  const neck = chest.clone().add(up.clone().multiplyScalar(0.06));
  const head = neck.clone().add(new THREE.Vector3(Math.sin(lean * 0.6), Math.cos(lean * 0.6), 0).multiplyScalar(0.16));
  const sh = [-1, 1].map((s) => chest.clone().add(new THREE.Vector3(0, -0.04, s * 0.2)));
  const arms = sh.map((s, i) => ik(s, toLocal(hands[i]!), 0.3, 0.29, new THREE.Vector3(-0.4, -1, (i ? 1 : -1) * 0.5)));
  const legs = [-1, 1].map((s) => {
    const h = hip.clone().add(new THREE.Vector3(0, -0.02, s * 0.1));
    const foot = new THREE.Vector3(s * 0.04 - 0.02, 0.07, s * 0.15);
    const [knee] = ik(h, foot, 0.45, 0.43, new THREE.Vector3(1, 0, 0));
    return { h, knee, foot };
  });
  const face = new THREE.Vector3(Math.cos(lean * 0.3), -Math.sin(lean * 0.3), 0);
  return (
    <group position={feet} rotation-y={yaw}>
      {/* legs (pyjama) + sandals */}
      {legs.map((l, i) => (
        <group key={i}>
          <Seg a={l.h} b={l.knee} r={0.068} mat={m.pants} />
          <Seg a={l.knee} b={l.foot} r={0.058} mat={m.pants} />
          <RoundedBox args={[0.24, 0.05, 0.1]} radius={0.02} position={[l.foot.x + 0.06, 0.025, l.foot.z]} castShadow material={m.sandal} />
          <mesh position={[l.foot.x + 0.05, 0.065, l.foot.z]} castShadow material={m.skin}><sphereGeometry args={[0.05, 12, 10]} /></mesh>
        </group>
      ))}
      {/* the kurta: a long tapered body to below the hips, lean-aligned */}
      <group position={hip.clone().add(up.clone().multiplyScalar(0.16))} rotation-z={-lean}>
        <mesh castShadow receiveShadow material={m.shirt}><cylinderGeometry args={[0.2, 0.25, 0.78, 28]} /></mesh>
        <mesh position={[0, 0.39, 0]} scale={[1, 0.35, 1]} castShadow material={m.shirt}><sphereGeometry args={[0.2, 24, 12, 0, TAU, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0.2, 0.3, 0]} rotation-z={-0.05} material={m.dark}><boxGeometry args={[0.005, 0.18, 0.012]} /></mesh>
      </group>
      {/* arms: sleeve to the elbow, then forearm and hand */}
      {arms.map(([elbow, hand], i) => (
        <group key={i}>
          <Seg a={sh[i]!} b={elbow} r={0.06} mat={m.shirt} />
          <Seg a={elbow} b={hand} r={0.045} mat={m.skin} />
          <mesh position={hand} castShadow material={m.skin}><sphereGeometry args={[0.052, 14, 10]} /></mesh>
        </group>
      ))}
      <Seg a={chest} b={neck} r={0.05} mat={m.skin} />
      {/* head, hair, ears, eyes, moustache */}
      <group position={head}>
        <mesh castShadow material={m.skin} scale={[1, 1.12, 0.95]}><sphereGeometry args={[0.115, 28, 20]} /></mesh>
        <mesh position={[-0.012, 0.03, 0]} castShadow material={m.hair} scale={[1.04, 1.02, 1]}><sphereGeometry args={[0.118, 28, 16, 0, TAU, 0, Math.PI * 0.42]} /></mesh>
        <mesh position={[-0.03, 0.02, 0]} rotation-z={0.9} material={m.hair} scale={[1, 1, 0.96]}><sphereGeometry args={[0.118, 24, 12, Math.PI * 0.5, Math.PI, 0, Math.PI * 0.5]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[face.x * 0.1, 0.02, s * 0.04]} material={m.dark}><sphereGeometry args={[0.013, 10, 8]} /></mesh>
            <mesh position={[-0.01, 0.0, s * 0.11]} material={m.skin}><sphereGeometry args={[0.025, 10, 8]} /></mesh>
          </group>
        ))}
        <mesh position={[0.112, -0.045, 0]} rotation-x={Math.PI / 2} material={m.hair}><capsuleGeometry args={[0.009, 0.06, 4, 8]} /></mesh>
        <mesh position={[0.118, -0.005, 0]} material={m.skin}><sphereGeometry args={[0.022, 10, 8]} /></mesh>
      </group>
    </group>
  );
};

/** the villager working the pump at angle `a` */
export const Pumper: React.FC<{ a: number }> = ({ a }) => {
  const e = handleEnd(a);
  const lean = Math.min(0.5, Math.max(0.05, (1.62 - e[1]) * 0.75));
  const crouch = Math.max(0, (1.3 - e[1]) * 0.9);
  return <Person feet={[-1.95, PUMP.slabTop - 0.04, 0.02]} hands={[[e[0], e[1] + 0.02, -0.12], [e[0], e[1] + 0.02, 0.12]]} lean={lean} crouch={crouch} />;
};

// ---- the old way: a brick well with a rope and pulley -------------------------------------------

export const Well: React.FC<{ f: number; depth?: number }> = ({ f, depth = 9 }) => {
  const m = useMats();
  const brick = useMemo(() => new THREE.MeshStandardMaterial({ map: brickMap([6, 1]), roughness: 0.9, color: "#d6c2b2" }), []);
  const brickIn = useMemo(() => new THREE.MeshStandardMaterial({ map: brickMap([5, 8]), roughness: 0.95, side: THREE.BackSide, color: "#8a7a6a" }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ map: barkMap(), color: "#9a7a58", roughness: 0.85 }), []);
  const rope = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b39a6a", roughness: 1 }), []);
  // the bucket climbs slowly, a pull at a time
  const pull = (f % 30) / 30;
  const y = -depth + 0.5 + (f / 150) * 3.2 + Math.sin(pull * Math.PI) * 0.08;
  const handY = 1.25 + Math.sin(pull * TAU) * 0.22;
  return (
    <group>
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow material={brick}><cylinderGeometry args={[1.0, 1.05, 0.8, 48, 1, true]} /></mesh>
      <mesh position={[0, 0.81, 0]} rotation-x={-Math.PI / 2} receiveShadow material={m.concrete}><ringGeometry args={[0.8, 1.04, 48]} /></mesh>
      <mesh position={[0, 0.4 - depth / 2, 0]} material={brickIn}><cylinderGeometry args={[0.82, 0.82, depth + 0.8, 40, 1, true]} /></mesh>
      <mesh position={[0, -depth + 0.4, 0]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.82, 40]} />
        <meshPhysicalMaterial color="#1f3a3f" roughness={0.02} clearcoat={1} />
      </mesh>
      {/* the frame and pulley */}
      {[-1, 1].map((s) => <mesh key={s} position={[0, 1.4, s * 1.0]} castShadow material={wood}><cylinderGeometry args={[0.06, 0.07, 2.0, 12]} /></mesh>)}
      <mesh position={[0, 2.35, 0]} rotation-x={Math.PI / 2} castShadow material={wood}><cylinderGeometry args={[0.05, 0.05, 2.1, 12]} /></mesh>
      <group position={[0, 2.2, 0]} rotation-z={f * 0.15}>
        <mesh rotation-x={Math.PI / 2} castShadow material={m.ironDark}><torusGeometry args={[0.13, 0.025, 8, 28]} /></mesh>
        <mesh rotation-x={Math.PI / 2} material={m.ironDark}><cylinderGeometry args={[0.03, 0.03, 0.08, 10]} /></mesh>
      </group>
      <mesh position={[0.13, (2.2 + y + 0.3) / 2, 0]} material={rope}><cylinderGeometry args={[0.011, 0.011, 2.2 - y - 0.3, 6]} /></mesh>
      <Seg a={new THREE.Vector3(-0.13, 2.2, 0)} b={new THREE.Vector3(-0.74, handY, 0)} r={0.011} mat={rope} />
      <Bucket at={[0.13, y, 0]} fill={0.8} />
      <Person feet={[-1.45, 0, 0.05]} hands={[[-0.75, handY + 0.12, -0.04], [-0.72, handY - 0.12, 0.04]]} lean={0.25 + Math.sin(pull * TAU) * 0.08} crouch={0.25} shirt="#e8e2d2" />
    </group>
  );
};

// ---- the village ---------------------------------------------------------------------------------

export const Tree: React.FC<{ at: V3; s?: number; seed: string }> = ({ at, s = 1, seed }) => {
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ map: barkMap(), roughness: 0.95 }), []);
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ map: leafMap(), roughness: 0.8, color: "#9fb07a" }), []);
  return (
    <group position={at} scale={s}>
      <mesh position={[0, 1.6, 0]} castShadow material={bark}><cylinderGeometry args={[0.16, 0.26, 3.2, 12]} /></mesh>
      {Array.from({ length: 26 }, (_, i) => {
        const ang = random(`${seed}a${i}`) * TAU, rad = Math.sqrt(random(`${seed}r${i}`)) * 1.7;
        const y = 3.0 + random(`${seed}y${i}`) * 1.9 - rad * 0.25;
        return (
          <mesh key={i} castShadow receiveShadow material={leaf}
            position={[Math.cos(ang) * rad, y, Math.sin(ang) * rad]}
            scale={[0.55 + random(`${seed}s${i}`) * 0.45, 0.4 + random(`${seed}h${i}`) * 0.3, 0.55 + random(`${seed}t${i}`) * 0.45]}
            rotation={[random(`${seed}p${i}`), random(`${seed}q${i}`) * 3, 0]}>
            <icosahedronGeometry args={[0.95, 2]} />
          </mesh>
        );
      })}
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[Math.cos(k * 2.1) * 0.5, 2.6 + k * 0.25, Math.sin(k * 2.1) * 0.5]} rotation-z={Math.cos(k * 2.1) * 0.7} rotation-x={Math.sin(k * 2.1) * 0.7} castShadow material={bark}>
          <cylinderGeometry args={[0.05, 0.09, 1.3, 8]} />
        </mesh>
      ))}
    </group>
  );
};

/** the pump's yard only (ground, the house, two pots): the inset's set, light enough to draw twice */
export const Yard: React.FC = () => {
  const ground = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([10, 10]), roughness: 1 }), []);
  const plaster = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([2, 1], "#d8c3a0"), roughness: 0.95 }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} material={ground}><planeGeometry args={[40, 40]} /></mesh>
      <mesh position={[-1, 1.5, -6.5]} rotation-y={0.12} material={plaster}><boxGeometry args={[7, 3, 3]} /></mesh>
      <Matka at={[-1.0, 0.18, -0.95]} s={1} />
    </group>
  );
};

/** a clay pot (matka) */
export const Matka: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => {
  const pts = useMemo(() => {
    const p: THREE.Vector2[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const r = t < 0.85 ? 0.05 + Math.sin(t / 0.85 * Math.PI) * 0.2 + t * 0.03 : 0.09 + (t - 0.85) * 0.25;
      p.push(new THREE.Vector2(r, t * 0.42));
    }
    return p;
  }, []);
  return (
    <mesh position={at} scale={s} castShadow receiveShadow>
      <latheGeometry args={[pts, 40]} />
      <meshStandardMaterial color="#b3603a" roughness={0.85} />
    </mesh>
  );
};

/** the ground, a mud-plastered house with a tin roof, trees, stones, grass, pots */
export const Village: React.FC<{ hole?: number }> = ({ hole = 0 }) => {
  const ground = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([30, 30]), roughnessMap: dirtRough([30, 30]), roughness: 1, vertexColors: true }), []);
  const groundGeo = useMemo(() => shapeGround(hole > 0 ? new THREE.RingGeometry(hole, 120, 96, 60) : new THREE.PlaneGeometry(240, 240, 160, 160), hole === 0), [hole]);
  const far = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4f6435", roughness: 1, flatShading: true }), []);
  const farHouse = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9b79a", roughness: 1 }), []);
  const treeLine = useMemo(() => Array.from({ length: 70 }, (_, i) => {
    const ang = random(`hz${i}`) * TAU, d = 38 + random(`hd${i}`) * 30;
    return { p: [Math.cos(ang) * d, 0, Math.sin(ang) * d] as V3, s: 2.2 + random(`hs${i}`) * 3.2, h: 1 + random(`hh${i}`) * 0.6 };
  }), []);
  const plaster = useMemo(() => new THREE.MeshStandardMaterial({ map: concreteMap([2, 1], "#d8c3a0"), roughness: 0.95 }), []);
  const brick = useMemo(() => new THREE.MeshStandardMaterial({ map: brickMap([4, 1]), roughness: 0.9 }), []);
  const tin = useMemo(() => new THREE.MeshStandardMaterial({ map: paintedIron("#8d9394", "tin"), roughness: 0.6, metalness: 0.6 }), []);
  const grass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6e8a3a", roughness: 0.9 }), []);
  const stones = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
    p: [(random(`gx${i}`) - 0.5) * 22, 0, (random(`gz${i}`) - 0.5) * 22] as V3, s: 0.04 + random(`gs${i}`) * 0.12,
  })).filter((s) => Math.hypot(s.p[0], s.p[2]) > 1.6), []);
  const tufts = useMemo(() => Array.from({ length: 160 }, (_, i) => ({
    p: [(random(`tx${i}`) - 0.5) * 30, 0, (random(`tz${i}`) - 0.5) * 30] as V3, s: 0.6 + random(`ts${i}`), r: random(`tr${i}`) * 6,
  })).filter((s) => Math.hypot(s.p[0], s.p[2]) > 2.2), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={ground} geometry={groundGeo} />
      {/* the horizon: a line of trees and a few far houses, softened by the haze */}
      {treeLine.map((t, i) => (
        <group key={i} position={[t.p[0], Math.pow((Math.hypot(t.p[0], t.p[2]) - 9) / 50, 1.6) * 4.5, t.p[2]]}>
          <mesh position={[0, t.s * 0.9 * t.h, 0]} scale={[t.s, t.s * 0.75 * t.h, t.s]} material={far}><icosahedronGeometry args={[1, 1]} /></mesh>
          {i % 7 === 0 && <mesh position={[t.s * 1.6, 1.2, 0]} material={farHouse}><boxGeometry args={[4, 2.4, 3]} /></mesh>}
        </group>
      ))}
      {/* the house behind */}
      <group position={[-1, 0, -6.5]} rotation-y={0.12}>
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow material={plaster}><boxGeometry args={[7, 3, 3]} /></mesh>
        <mesh position={[0, 0.3, 1.51]} receiveShadow material={brick}><boxGeometry args={[7, 0.6, 0.02]} /></mesh>
        <mesh position={[0.8, 1.05, 1.51]}><boxGeometry args={[1.0, 2.0, 0.04]} /><meshStandardMaterial color="#3e5f7a" roughness={0.7} /></mesh>
        <mesh position={[-2, 1.6, 1.51]}><boxGeometry args={[0.8, 0.7, 0.04]} /><meshStandardMaterial color="#2a2420" roughness={0.6} /></mesh>
        <mesh position={[0, 3.15, 0.4]} rotation-x={0.12} castShadow receiveShadow material={tin}><boxGeometry args={[7.6, 0.05, 4.2]} /></mesh>
      </group>
      <group position={[7, 0, -9]} rotation-y={-0.4}>
        <mesh position={[0, 1.3, 0]} castShadow receiveShadow material={brick}><boxGeometry args={[4, 2.6, 3]} /></mesh>
      </group>
      <Tree at={[5.2, 0, -4.5]} seed="t1" s={1.1} />
      <Tree at={[-7.5, 0, -2.5]} seed="t2" s={1.3} />
      <Tree at={[12, 0, -14]} seed="t3" s={1.5} />
      <Tree at={[-12, 0, -16]} seed="t4" s={1.6} />
      {stones.map((s, i) => (
        <mesh key={i} position={s.p} scale={[s.s, s.s * 0.6, s.s]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#8d867a" roughness={0.95} />
        </mesh>
      ))}
      {tufts.map((t, i) => (
        <group key={i} position={t.p} rotation-y={t.r} scale={t.s}>
          {[0, 1, 2, 3].map((k) => (
            <mesh key={k} position={[Math.cos(k * 1.6) * 0.04, 0.09, Math.sin(k * 1.6) * 0.04]} rotation={[Math.cos(k * 2) * 0.35, 0, Math.sin(k * 2) * 0.35]} material={grass}>
              <coneGeometry args={[0.018, 0.2, 4]} />
            </mesh>
          ))}
        </group>
      ))}
      <Matka at={[-1.0, 0.18, -0.95]} s={1} />
      <Matka at={[-0.55, 0.18, -1.05]} s={0.8} />
    </group>
  );
};

// ---- the ground cut open -------------------------------------------------------------------------

export const DEPTH = 14;
export const BARREL = { bottom: -DEPTH + 0.6, top: -DEPTH + 2.2, r: 0.26 };

/** The earth sliced along z = 0 under the pump: the strata on the cut face, the rising main
 * (galvanised pipe) and the brass barrel at the bottom, both opened in half, the water in them up to
 * `level` (metres, from the bottom up), the rod, the piston at `pistonY` (metres above the barrel
 * bottom), the foot valve open by `foot` 0..1 and the piston's valve open by `pv` 0..1; `flowUp`
 * moves the bubbles. */
const VALVE = new THREE.MeshStandardMaterial({ color: "#f0b429", roughness: 0.45, emissive: "#6b4300", emissiveIntensity: 0.35, side: THREE.DoubleSide });
const GULP = [
  new THREE.MeshPhysicalMaterial({ color: "#47b3f0", emissive: "#0d5a94", emissiveIntensity: 0.55, roughness: 0.08, transparent: true, opacity: 0.85, depthWrite: false, side: THREE.DoubleSide }),
  new THREE.MeshPhysicalMaterial({ color: "#1f6fc4", emissive: "#08356b", emissiveIntensity: 0.55, roughness: 0.08, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide }),
];
// shared unit shapes, scaled per piece: nothing is allocated per frame
const HALF_CYL = new THREE.CylinderGeometry(1, 1, 1, 32, 1, false, Math.PI / 2, Math.PI);
const DOT = new THREE.SphereGeometry(1, 10, 8);
const TRACER = new THREE.MeshStandardMaterial({ color: "#f4fbff", emissive: "#9fd8ff", emissiveIntensity: 0.6, roughness: 0.2 });

/** the simulated water (flow.ts) drawn in the cut pipe: each gulp a band, tracers riding in it */
const FlowWater: React.FC<{ flow: FlowState; pipeR: number }> = ({ flow, pipeR }) => {
  const yb = BARREL.bottom + 0.03, top = BARREL.top + 0.16;
  const rOf = (y: number) => (y < yb ? 0.045 : y < top ? BARREL.r - 0.032 : pipeR - 0.02);
  const edges = [BARREL.bottom - 0.62, ...flow.bounds, flow.level];
  const pieces: { a: number; b: number; r: number; k: number }[] = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const k = (edges.length - 2 - i) % 2;
    let a = edges[i]!;
    const b = edges[i + 1]!;
    for (const cut of [yb, top]) {
      if (a < cut && b > cut) { pieces.push({ a, b: cut, r: rOf(a + 1e-4), k }); a = cut; }
    }
    if (b > a) pieces.push({ a, b, r: rOf(a + 1e-4), k });
  }
  return (
    <group>
      {pieces.map((p, i) => (
        <mesh key={i} position={[0, (p.a + p.b) / 2, 0]} scale={[p.r, p.b - p.a, p.r]} geometry={HALF_CYL} material={GULP[p.k]} />
      ))}
      {flow.parts.map((y, i) => {
        const r = rOf(y) * 0.75;
        return (
          <mesh key={i} position={[(random(`tx${i}`) * 2 - 1) * r, y, -random(`tz${i}`) * r * 0.6 - 0.01]} scale={y > top ? 0.008 : 0.011} geometry={DOT} material={TRACER} />
        );
      })}
    </group>
  );
};

export const Cutaway: React.FC<{ f: number; level: number; pistonY: number; foot: number; pv: number; flowUp: number; flow?: FlowState }> = ({ f, level, pistonY, foot, pv, flowUp, flow }) => {
  const m = useMats();
  const strata = useMemo(() => new THREE.MeshStandardMaterial({ map: strataMap(3), bumpMap: strataMap(3), bumpScale: 0.5, roughness: 0.95 }), []);
  const dirt = useMemo(() => new THREE.MeshStandardMaterial({ map: dirtMap([4, 4]), roughness: 1 }), []);
  // the cut face, dug by hand: lumpy, with a groove where the pipe lies
  const face = useMemo(() => {
    const g = new THREE.PlaneGeometry(9, DEPTH, 120, 200);
    const pos = g.attributes.position!;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      const away = Math.min(1, Math.max(0, (Math.abs(x) - 0.2) / 0.5));
      const lump = (wobble(x * 5, y * 5) * 0.025 + wobble(x * 17, y * 15) * 0.006) * away;
      pos.setZ(i, lump - (1 - away) * 0.02);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const pipeR = 0.11;
  const back = Math.PI / 2; // half cylinders open toward +z (the viewer)
  const waterTop = BARREL.bottom + level;
  const pistonAt = BARREL.bottom + pistonY;
  const bubbles = Array.from({ length: 26 }, (_, i) => {
    const span = Math.max(0.2, waterTop - BARREL.bottom);
    const y = BARREL.bottom + ((random(`by${i}`) * span + f * 0.01 * flowUp * (0.6 + random(`bv${i}`))) % span);
    const inBarrel = y < BARREL.top;
    const rr = inBarrel ? BARREL.r * 0.8 : pipeR * 0.7;
    return { p: [(random(`bx${i}`) - 0.5) * rr * 1.6, y, -random(`bz${i}`) * rr * 0.8] as V3, s: 0.008 + random(`bs${i}`) * 0.012 };
  });
  return (
    <group>
      {/* the ground's surface around the pump, with the cut edge */}
      <mesh position={[0, -0.001, -10]} rotation-x={-Math.PI / 2} receiveShadow material={dirt}><planeGeometry args={[40, 20]} /></mesh>
      <mesh position={[0, -DEPTH / 2, -0.16]} receiveShadow material={strata} geometry={face} />
      {/* stones and pebbles bedded in the cut face, coloured by their layer */}
      {Array.from({ length: 90 }, (_, i) => {
        const fy = 0.08 + random(`cy${i}`) * 0.9;
        const layer = STRATA.find((l) => fy <= l.to) ?? STRATA[STRATA.length - 1]!;
        const big = layer.name === "kankar" || layer.name === "rock" ? 1 : 0.45;
        const x = (random(`cx${i}`) - 0.5) * 8.6;
        if (Math.abs(x) < 0.8) return null;
        const sz = (0.05 + random(`cs${i}`) * 0.16) * big;
        return (
          <mesh key={i} position={[x, -fy * DEPTH, -0.17]} scale={[sz * 1.3, sz, sz * 0.7]} rotation={[random(`cr${i}`) * 3, random(`cq${i}`) * 3, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={layer.dots[i % 3]} roughness={0.9} />
          </mesh>
        );
      })}
      {/* side walls of the trench so the slice reads as solid */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 4.5, -DEPTH / 2, -3]} rotation-y={-s * Math.PI / 2} receiveShadow material={strata}><planeGeometry args={[5.5, DEPTH]} /></mesh>
      ))}
      <mesh position={[0, -DEPTH, -3]} rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[9, 5.5]} /><meshStandardMaterial color="#4d5555" roughness={0.9} /></mesh>
      {/* the rising main, a half pipe */}
      <CutTube y0={BARREL.top} y1={0.2} r={pipeR} t={0.016} mat={m.galv} />
      {/* couplings every 3 m */}
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={i} position={[0, -1.5 - i * 3, 0]} castShadow material={m.galv}><cylinderGeometry args={[pipeR + 0.015, pipeR + 0.015, 0.12, 32, 1, true, back, Math.PI]} /></mesh>
      ))}
      {/* the barrel */}
      <CutTube y0={BARREL.bottom} y1={BARREL.top} r={BARREL.r} t={0.028} mat={m.brass} />
      <mesh position={[0, BARREL.top + 0.08, 0]} castShadow material={m.brass}><cylinderGeometry args={[pipeR + 0.01, BARREL.r + 0.01, 0.16, 48, 1, true, back, Math.PI]} /></mesh>
      {/* the strainer tail below */}
      <mesh position={[0, BARREL.bottom - 0.35, 0]} castShadow material={m.galv}><cylinderGeometry args={[0.06, 0.06, 0.6, 24, 1, true, back, Math.PI]} /></mesh>
      {flow && <FlowWater flow={flow} pipeR={pipeR} />}
      {!flow && <>
      {/* the water: in the barrel (always full here) and up the main to `level` */}
      <mesh position={[0, (Math.min(waterTop, BARREL.top) + BARREL.bottom) / 2, 0]} material={m.water}>
        <cylinderGeometry args={[BARREL.r - 0.032, BARREL.r - 0.032, Math.min(waterTop, BARREL.top) - BARREL.bottom, 40, 1, false, back, Math.PI]} />
      </mesh>
      {waterTop > BARREL.top && (
        <mesh position={[0, (waterTop + BARREL.top) / 2, 0]} material={m.water}>
          <cylinderGeometry args={[pipeR - 0.02, pipeR - 0.02, waterTop - BARREL.top, 24, 1, false, back, Math.PI]} />
        </mesh>
      )}
      {bubbles.filter((b) => b.p[1] < waterTop).map((b, i) => (
        <mesh key={i} position={b.p}><sphereGeometry args={[b.s, 8, 6]} /><meshPhysicalMaterial color="#e6f6ff" roughness={0.02} transparent opacity={0.45} clearcoat={1} /></mesh>
      ))}
      </>}
      {/* the rod up the middle and the piston with its cup seal and valve flaps */}
      <mesh position={[0, (pistonAt + 0.2) / 2, -0.01]} material={m.galv}><cylinderGeometry args={[0.012, 0.012, 0.2 - pistonAt, 10]} /></mesh>
      <group position={[0, pistonAt, 0]}>
        <mesh castShadow material={m.ironDark}><cylinderGeometry args={[BARREL.r - 0.034, BARREL.r - 0.034, 0.1, 40, 1, false, back, Math.PI]} /></mesh>
        <mesh position={[0, -0.07, 0]} castShadow material={m.leather}><cylinderGeometry args={[BARREL.r - 0.03, BARREL.r - 0.06, 0.05, 40, 1, false, back, Math.PI]} /></mesh>
        {/* two flaps hinged at the middle, swinging up when water passes up through the piston */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.015, 0.058, -0.03]} rotation-z={s * pv * 1.15}>
            <mesh position={[s * 0.085, 0, -0.04]} castShadow material={flow ? VALVE : m.leather}><boxGeometry args={[0.17, 0.016, 0.12]} /></mesh>
          </group>
        ))}
      </group>
      {/* the foot valve: a hinged leather flap on the barrel's bottom seat */}
      <mesh position={[0, BARREL.bottom, 0]} castShadow material={m.brass}><cylinderGeometry args={[BARREL.r, BARREL.r, 0.06, 40, 1, false, back, Math.PI]} /></mesh>
      <group position={[-0.17, BARREL.bottom + 0.045, -0.03]} rotation-z={foot * 0.75}>
        <mesh position={[0.17, 0, 0.03]} castShadow material={flow ? VALVE : m.leather}><cylinderGeometry args={[0.165, 0.165, 0.024, 36, 1, false, Math.PI / 2, Math.PI]} /></mesh>
      </group>
      {/* a depth staff on the cut face: a real thing in the place, not a card */}
      <mesh position={[-1.2, -DEPTH / 2, -0.22]}><boxGeometry args={[0.06, DEPTH, 0.02]} /><meshStandardMaterial color="#e9e2cf" roughness={0.6} /></mesh>
      {Array.from({ length: DEPTH + 1 }, (_, i) => (
        <mesh key={i} position={[-1.2 + 0.03, -i, -0.205]}><boxGeometry args={[i % 5 ? 0.06 : 0.12, 0.02, 0.01]} /><meshStandardMaterial color="#b03a2e" /></mesh>
      ))}
      {/* a glint line where the water layer starts */}
      <mesh position={[0, -DEPTH * STRATA[4]!.to + 0.02, -0.2]}><boxGeometry args={[9, 0.02, 0.01]} /><meshStandardMaterial color="#9fd4ea" emissive="#4a8aa8" emissiveIntensity={0.4} /></mesh>
    </group>
  );
};
