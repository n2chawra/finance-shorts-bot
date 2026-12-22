// The Jantar Mantar courtyard, Jaipur (first made for v-20261222-74): the Samrat Yantra (samrat.tsx) on pale stone
// paving between lawns, the compound's ochre walls with their crenellations, other instruments of the observatory in
// the distance (sunken hemispheres, round open towers, smaller wall-dials), neem trees, the Nahargarh ridge beyond;
// and the pieces its beats act with: an open human hand that lays flat on the stone, visitors, a big ?, ghost clock
// hands and a ghost gear that flash and fade, a thread across a small dial, a dusk sky with the pole star and a beam,
// ghost storeys of a building, a stone plaque, and a figure carved into the stone. The sun is a prop: `sunAt(ha)`
// (samrat.tsx) puts it where the hour angle puts it, so the gnomon's real shadow falls on the scale and moves.
// Pure functions of their props; no figure is typed here.
import React, { useMemo } from "react";
import { Billboard } from "@react-three/drei";
import { Freeze } from "remotion";
import * as THREE from "three";
import { Cam, camAt, k01 } from "./rack";
import type { CamKey } from "./rack";
import { DayStage } from "./stage";
import type { V3 } from "./stage";
import { QuestionMark } from "./freight";
import { SY, edgeAt, scaleAt, sunAt, eqDown, polar } from "./samrat";

export { Cam, camAt, k01, QuestionMark };
export type { CamKey };

const TAU = Math.PI * 2;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** the morning hour angle the story keeps (about 9 am solar time), and how far it may run in a beat */
export const HA0 = -0.85;

/** where a hour angle's shadow falls on the west scale */
export const shadowPoint = (ha: number, r = SY.R, s = 0): V3 => scaleAt(-1, Math.PI / 2 - Math.abs(ha), r, s);

// ---- the place ----------------------------------------------------------------------------------------------

const Courtyard: React.FC = () => {
  const paving = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9ccb2", roughness: 0.9 }), []);
  const joint = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b9ab90", roughness: 1 }), []);
  const lawn = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7f9a52", roughness: 1 }), []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8b56f", roughness: 0.9 }), []);
  const pink = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9826a", roughness: 0.9 }), []);
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4f6b2e", roughness: 0.95 }), []);
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5b4632", roughness: 1 }), []);
  const hill = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9b8a6c", roughness: 1 }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.41, 0]} material={lawn} receiveShadow><planeGeometry args={[900, 900]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.4, -2]} material={paving} receiveShadow><planeGeometry args={[90, 110]} /></mesh>
      {Array.from({ length: 22 }, (_, i) => (
        <mesh key={`x${i}`} rotation-x={-Math.PI / 2} position={[-45 + i * 4.3, -0.395, -2]} material={joint}><planeGeometry args={[0.06, 110]} /></mesh>
      ))}
      {/* the compound walls with crenellations, and a gate */}
      {[[-70, 0, 0.0], [70, 0, 0.0], [0, -80, Math.PI / 2], [0, 60, Math.PI / 2]].map(([x, z, r], i) => (
        <group key={i} position={[x!, 0, z!]} rotation-y={r!}>
          <mesh position={[0, 2.6, 0]} material={wall} castShadow receiveShadow><boxGeometry args={[1.2, 6, 160]} /></mesh>
          {Array.from({ length: 40 }, (_, k) => <mesh key={k} position={[0, 5.9, -78 + k * 4]} material={pink}><boxGeometry args={[1.25, 0.8, 1.6]} /></mesh>)}
        </group>
      ))}
      {/* other instruments of the observatory, far off */}
      {[[-40, -50], [-28, -50]].map(([x, z], i) => (
        <group key={`jp${i}`} position={[x!, -0.4, z!]}>
          <mesh material={wall}><cylinderGeometry args={[5.5, 5.5, 1.2, 32]} /></mesh>
          <mesh position={[0, 0.62, 0]} rotation-x={Math.PI}><sphereGeometry args={[5.2, 24, 10, 0, TAU, 0, Math.PI / 2]} /><meshStandardMaterial color="#efe6d2" roughness={0.6} side={THREE.DoubleSide} /></mesh>
        </group>
      ))}
      {[[40, -48], [52, -48]].map(([x, z], i) => (
        <group key={`ry${i}`} position={[x!, 0, z!]}>
          {Array.from({ length: 12 }, (_, k) => (
            <mesh key={k} position={[Math.sin((k / 12) * TAU) * 6, 3, Math.cos((k / 12) * TAU) * 6]} material={wall} castShadow><boxGeometry args={[1.2, 6.4, 1.2]} /></mesh>
          ))}
          <mesh position={[0, 6.3, 0]} rotation-x={Math.PI / 2} material={pink}><torusGeometry args={[6, 0.5, 6, 40]} /></mesh>
          <mesh position={[0, 3, 0]} material={wall}><cylinderGeometry args={[0.6, 0.6, 6, 12]} /></mesh>
        </group>
      ))}
      <group position={[-46, 0, 18]} rotation-y={0.1}>
        <mesh position={[0, 3.5, 0]} material={wall} castShadow><boxGeometry args={[1.2, 7, 12]} /></mesh>
      </group>
      {/* neem trees */}
      {[[-30, 25], [-55, -20], [34, 30], [58, 8], [-18, 45], [22, -66], [-60, -60]].map(([x, z], i) => (
        <group key={`t${i}`} position={[x!, -0.4, z!]}>
          <mesh position={[0, 2.2, 0]} material={bark} castShadow><cylinderGeometry args={[0.35, 0.5, 4.4, 8]} /></mesh>
          {[[0, 5.6, 0, 3.2], [1.6, 5, 0.8, 2.4], [-1.4, 5.2, -0.6, 2.6], [0.3, 6.8, -0.4, 2.2]].map(([a, b, c, r], k) => (
            <mesh key={k} position={[a!, b!, c!]} material={leaf} castShadow><icosahedronGeometry args={[r!, 1]} /></mesh>
          ))}
        </group>
      ))}
      {/* the Nahargarh ridge to the north */}
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={`h${i}`} position={[-260 + i * 65, -6, -420 - (i % 3) * 30]} scale={[60, 38 + (i % 4) * 12, 40]} material={hill}><sphereGeometry args={[1, 16, 10, 0, TAU, 0, Math.PI / 2]} /></mesh>
      ))}
    </group>
  );
};

/** a twilight sky painted over the day sky: deep indigo overhead, a band of rose and amber at the horizon */
const duskTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = 16; c.height = 512;
    const g = c.getContext("2d")!;
    const grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, "#0b1030");
    grd.addColorStop(0.28, "#1c2456");
    grd.addColorStop(0.42, "#4a3f78");
    grd.addColorStop(0.48, "#b5607a");
    grd.addColorStop(0.505, "#f09a58");
    grd.addColorStop(0.53, "#3a2a2a");
    grd.addColorStop(1, "#1c1612");
    g.fillStyle = grd; g.fillRect(0, 0, 16, 512);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();
export const DuskDome: React.FC<{ k: number }> = ({ k }) => (k < 0.01 ? null : (
  <mesh scale={292} renderOrder={-5}>
    <sphereGeometry args={[1, 48, 32]} />
    <meshBasicMaterial map={duskTex()} side={THREE.BackSide} transparent opacity={clamp01(k)} fog={false} toneMapped={false} depthWrite={false} />
  </mesh>
));

/** the courtyard under a sun at hour angle `ha`; `dusk` 0..1 turns the sky to twilight and the light down and warm */
export const World: React.FC<{ f: number; look: V3; ha?: number; shadowBox?: number; focus?: V3 | null; dusk?: number; contrast?: number; children: React.ReactNode }> = ({
  f, look, ha = HA0, shadowBox = 30, focus, dusk = 0, contrast = 0, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={sunAt(ha, 40)} fog={{ near: 160, far: 900 }} fogColor={dusk > 0.01 ? new THREE.Color("#e8d6bd").lerp(new THREE.Color("#2c2846"), dusk).getStyle() : "#e8d6bd"}
      shadowBox={shadowBox} shadowAt={[look[0], Math.max(0, look[1] - 2), look[2]]} focus={focus === undefined ? null : focus} exposure={1.35 - 0.75 * dusk} quality="fast" softShadows={0}
      grade={dusk > 0.01 || contrast > 0 ? { base: "day", gain: 1 - 0.38 * dusk, warmth: 0.06 + 0.12 * dusk, contrast: 0.32 + 0.12 * dusk + contrast, saturation: 1.12 + 0.08 * dusk } : "day"}>
      <Courtyard />
      <EdgeCaster />
      <DuskDome k={dusk} />
      {children}
    </DayStage>
  </Freeze>
);

// ---- the pieces the beats act with ----------------------------------------------------------------------------

const skin = () => new THREE.MeshPhysicalMaterial({ color: "#8f553a", roughness: 0.58, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color("#e9a88a") });

/** the outline of a palm seen from above (x toward the fingers, y across: the thumb side is -y), for an extrusion */
const palmShape = (() => {
  let g: THREE.ExtrudeGeometry | null = null;
  return () => {
    if (g) return g;
    const s = new THREE.Shape();
    s.moveTo(-0.048, -0.022);
    s.quadraticCurveTo(-0.034, -0.035, -0.01, -0.034);
    s.quadraticCurveTo(0.022, -0.036, 0.038, -0.029);
    s.quadraticCurveTo(0.046, -0.002, 0.04, 0.03);
    s.quadraticCurveTo(0.01, 0.038, -0.026, 0.031);
    s.quadraticCurveTo(-0.05, 0.023, -0.054, 0.004);
    s.quadraticCurveTo(-0.056, -0.012, -0.048, -0.022);
    g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0085, bevelSize: 0.011, bevelSegments: 6, curveSegments: 20 });
    return g;
  };
})();

const seg = (r: number, l: number) => new THREE.CapsuleGeometry(r, Math.max(0.001, l - r), 5, 14);

/** one finger: three phalanges from the knuckle, each a little thinner, bending at each joint by `bend` (radians,
 * + curls down toward the surface), with a nail on the last */
const Finger: React.FC<{ lens: [number, number, number]; r: number; bend: [number, number, number]; m: THREE.Material; nail: THREE.Material; crease: THREE.Material }> = ({ lens, r, bend, m, nail, crease }) => {
  const rs = [r, r * 0.9, r * 0.8];
  const g = useMemo(() => lens.map((l, i) => seg(rs[i]!, l)), [lens[0], lens[1], lens[2], r]);
  const part = (i: number, child: React.ReactNode): React.ReactNode => (
    <group rotation-z={-bend[i]!}>
      <mesh geometry={g[i]} position={[lens[i]! / 2, 0, 0]} rotation-z={-Math.PI / 2} scale={[1, 1, 0.86]} material={m} castShadow receiveShadow />
      {i > 0 && <mesh position={[0, rs[i]! * 0.8, 0]} scale={[rs[i]! * 0.18, rs[i]! * 0.12, rs[i]! * 0.6]} material={crease} receiveShadow><sphereGeometry args={[1, 8, 6]} /></mesh>}
      {i === 2 && <mesh position={[lens[2]! * 0.62, rs[2]! * 0.78, 0]} scale={[lens[2]! * 0.5, rs[2]! * 0.22, rs[2]! * 0.82]} material={nail} receiveShadow><sphereGeometry args={[1, 14, 8]} /></mesh>}
      <group position={[lens[i]!, 0, 0]}>{child}</group>
    </group>
  );
  return <>{part(0, part(1, part(2, null)))}</>;
};

/** where a laid Hand's forearm ends (its elbow), for joining it to a Visitor's upper arm */
export function handElbow(at: V3, n: V3, along: V3, s = 1, tilt = 0.32, lift = 0): V3 {
  const N = v3(n).normalize(), A0 = v3(along).normalize();
  const A = A0.sub(N.clone().multiplyScalar(A0.dot(N))).normalize();
  const wrist = v3(at).add(N.clone().multiplyScalar(lift + 0.016 * s)).add(A.clone().multiplyScalar(-0.06 * s));
  const dir = A.clone().multiplyScalar(-Math.cos(tilt)).add(N.clone().multiplyScalar(Math.sin(tilt)));
  return wrist.add(dir.multiplyScalar(0.29 * s)).toArray() as V3;
}

/** an open right hand lying palm down: a domed back of the hand with knuckles and tendons, four jointed fingers
 * with nails, a thumb out to the side, the wrist with a steel kada and the forearm rising to a cotton kurta sleeve.
 * Fingers along +x of its frame; `spread` 0..1 opens them; `curl` 0..1 lifts them off the stone (a hand coming down);
 * laid at `at` on a surface whose normal is `n` and whose "along" direction is `along`; `sleeve` its colour */
export const Hand: React.FC<{ at: V3; n: V3; along: V3; s?: number; lift?: number; spread?: number; curl?: number; sleeve?: string; tilt?: number }> = ({
  at, n, along, s = 1, lift = 0, spread = 1, curl = 0, sleeve = "#2f5d8c", tilt = 0.32,
}) => {
  const m = useMemo(skin, []);
  const nail = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e6c0aa", roughness: 0.22 }), []);
  const crease = useMemo(() => new THREE.MeshStandardMaterial({ color: "#74432b", roughness: 0.8 }), []);
  const cloth = useMemo(() => new THREE.MeshStandardMaterial({ color: sleeve, roughness: 0.95 }), [sleeve]);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9ccd0", roughness: 0.25, metalness: 0.95 }), []);
  const q = useMemo(() => {
    // a right-handed frame: x along the fingers, y out of the surface, z = x × y
    const N = new THREE.Vector3(...n).normalize();
    const A = new THREE.Vector3(...along).normalize();
    const A2 = A.clone().sub(N.clone().multiplyScalar(A.dot(N))).normalize();
    const B = new THREE.Vector3().crossVectors(A2, N).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(A2, N, B));
  }, [n[0], n[1], n[2], along[0], along[1], along[2]]);
  const c = clamp01(curl);
  // [knuckle x, across z, phalanx lengths, radius, splay]
  const fingers: [number, number, [number, number, number], number, number][] = [
    [0.042, -0.025, [0.046, 0.028, 0.022], 0.0095, 0.15],
    [0.046, -0.006, [0.051, 0.031, 0.024], 0.0098, 0.04],
    [0.044, 0.013, [0.048, 0.029, 0.023], 0.0093, -0.08],
    [0.036, 0.03, [0.038, 0.023, 0.02], 0.0081, -0.22],
  ];
  // the forearm: from the wrist up and back at `tilt` to the elbow
  const wrist = new THREE.Vector3(-0.06, 0.016, 0);
  const dir = new THREE.Vector3(-Math.cos(tilt), Math.sin(tilt), 0);
  const elbow = wrist.clone().add(dir.clone().multiplyScalar(0.27));
  const along3 = (k: number, r = 0) => wrist.clone().add(dir.clone().multiplyScalar(k)).add(new THREE.Vector3(0, r, 0));
  const qArm = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate());
  const qRing = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
  const fore = along3(0.135);
  const slv = along3(0.215);
  return (
    <group position={[at[0] + n[0] * lift, at[1] + n[1] * lift, at[2] + n[2] * lift]} quaternion={q} scale={s}>
      {/* the back of the hand: a bevelled palm slab, domed on top, knuckles and four tendons */}
      <mesh geometry={palmShape()} rotation-x={Math.PI / 2} position={[0, 0.0125, 0]} material={m} castShadow receiveShadow />
      {fingers.map(([x, z], i) => (
        <group key={`k${i}`}>
          <mesh position={[x - 0.006, 0.0175, z]} scale={[0.011, 0.0042, 0.0092]} material={m} receiveShadow><sphereGeometry args={[1, 14, 8]} /></mesh>
        </group>
      ))}
      {/* the fingers */}
      {fingers.map(([x, z, lens, r, sp], i) => (
        <group key={i} position={[x, 0.0102, z]} rotation-y={sp * (0.4 + 0.6 * spread)}>
          <Finger lens={lens} r={r} bend={[-0.12 + 0.5 * c, 0.15 + 0.5 * c, 0.08 + 0.35 * c]} m={m} nail={nail} crease={crease} />
        </group>
      ))}
      {/* the thumb: out from the heel of the hand toward the thumb side, rolled so its nail faces out */}
      <group position={[-0.028, 0.012, -0.036]} rotation-y={0.75 + 0.3 * spread} rotation-x={-0.45}>
        <mesh position={[0.016, 0, 0]} rotation-z={-Math.PI / 2} scale={[1.25, 1, 1]} material={m} receiveShadow castShadow><capsuleGeometry args={[0.013, 0.02, 5, 14]} /></mesh>
        <group position={[0.03, 0, 0]}>
          <Finger lens={[0.036, 0.031, 0.001]} r={0.0112} bend={[0.05 + 0.3 * c, 0.1 + 0.3 * c, 0]} m={m} nail={nail} crease={crease} />
        </group>
      </group>
      {/* the wrist, a steel kada, the forearm and the sleeve with its hem and folds */}
      <mesh position={[wrist.x + 0.006, wrist.y, 0]} scale={[0.034, 0.02, 0.037]} material={m} receiveShadow castShadow><sphereGeometry args={[1, 24, 14]} /></mesh>
      <mesh position={[(wrist.x + 0.006 + elbow.x) / 2, (wrist.y + elbow.y) / 2, 0]} scale={[0.045, 0.016, 0.034]} material={m} receiveShadow castShadow><sphereGeometry args={[1, 16, 10]} /></mesh>
      <mesh position={[fore.x, fore.y, 0]} quaternion={qArm} scale={[1.22, 1, 0.92]} material={m} receiveShadow castShadow>
        <cylinderGeometry args={[0.026, 0.036, 0.29, 20]} />
      </mesh>
      <mesh position={along3(0.03).toArray()} quaternion={qRing} material={steel} receiveShadow castShadow><torusGeometry args={[0.031, 0.0042, 8, 32]} /></mesh>
      <mesh position={[slv.x, slv.y, 0]} quaternion={qArm} material={cloth} receiveShadow castShadow>
        <cylinderGeometry args={[0.049, 0.056, 0.17, 22, 1, true]} />
      </mesh>
      <mesh position={along3(0.13).toArray()} quaternion={qRing} material={cloth} receiveShadow><torusGeometry args={[0.049, 0.006, 6, 28]} /></mesh>
      {[0.165, 0.2, 0.24].map((k, i) => (
        <mesh key={k} position={along3(k).toArray()} quaternion={qRing} material={cloth} receiveShadow><torusGeometry args={[0.052 + i * 0.002, 0.004, 5, 24]} /></mesh>
      ))}
      <mesh position={[elbow.x, elbow.y, 0]} material={cloth} receiveShadow><sphereGeometry args={[0.056, 16, 10]} /></mesh>
    </group>
  );
};

/** ghost clock hands over a point (facing the camera roughly up the normal), `k` shows them, `t` turns them */
export const GhostHands: React.FC<{ at: V3; k: number; t: number; s?: number }> = ({ at, k, t, s = 1 }) => {
  if (k < 0.01) return null;
  return (
    <group position={at} scale={s}>
      <mesh rotation-x={-Math.PI / 2}><ringGeometry args={[0.95, 1, 48]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.6 * k} depthWrite={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2} rotation-z={-t * 0.08} position={[0, 0.01, 0]}><planeGeometry args={[0.06, 1.6]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.8 * k} depthWrite={false} /></mesh>
      <mesh rotation-x={-Math.PI / 2} rotation-z={-t * 0.01 + 1} position={[0, 0.012, 0]}><planeGeometry args={[0.09, 1.0]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.8 * k} depthWrite={false} /></mesh>
    </group>
  );
};

/** a ghost gear wheel turning, `k` shows it */
export const GhostGear: React.FC<{ at: V3; k: number; t: number; s?: number }> = ({ at, k, t, s = 1 }) => {
  const g = useMemo(() => {
    const sh = new THREE.Shape();
    const n = 14;
    for (let i = 0; i <= n * 2; i++) {
      const a = (i / (n * 2)) * TAU, r = i % 2 ? 0.8 : 1;
      if (i === 0) sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); else sh.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.3, 0, TAU, true); sh.holes.push(hole);
    return new THREE.ShapeGeometry(sh);
  }, []);
  if (k < 0.01) return null;
  return (
    <mesh geometry={g} position={at} rotation-x={-Math.PI / 2} rotation-z={t * 0.05} scale={s}>
      <meshBasicMaterial color="#ffffff" transparent opacity={0.55 * k} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** a glowing mark lying on the west scale at th (thin line across the band), `k` its glow */
export const ScaleGlow: React.FC<{ th: number; k: number; w?: number; col?: string }> = ({ th, k, w = 0.06, col = "#ffd75a" }) => {
  const p = scaleAt(-1, th, SY.R - 0.004, 0);
  const q = useMemo(() => {
    const nn = new THREE.Vector3(Math.cos(th), -eqDown[1] * Math.sin(th), -eqDown[2] * Math.sin(th)).normalize();
    const al = new THREE.Vector3(...polar);
    const tt = new THREE.Vector3().crossVectors(al, nn).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(tt, nn, al));
  }, [th]);
  if (k < 0.01) return null;
  return (
    <mesh position={p} quaternion={q} scale={[1, 1, SY.W * 0.95]}>
      <boxGeometry args={[w, 0.004, 1]} />
      <meshBasicMaterial color={col} transparent opacity={clamp01(k)} depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-4} />
    </mesh>
  );
};

/** the normal (pointing up out of the scale) and the along-the-arc direction at th on the west scale */
export function scaleFrame(th: number): { n: V3; arc: V3; across: V3 } {
  const n: V3 = [Math.cos(th), -eqDown[1] * Math.sin(th), -eqDown[2] * Math.sin(th)];
  const a1 = scaleAt(-1, th, SY.R), a2 = scaleAt(-1, th + 0.01, SY.R);
  const d = new THREE.Vector3(a2[0] - a1[0], a2[1] - a1[1], a2[2] - a1[2]).normalize();
  return { n, arc: [d.x, d.y, d.z], across: polar };
}

/** a thread laid across a small dial (a fine white line), `k` lays it */
export const Thread: React.FC<{ at: V3; len: number; rot?: number; k: number }> = ({ at, len, rot = 0, k }) => {
  if (k < 0.01) return null;
  return (
    <mesh position={at} rotation-y={rot} scale={[1, 1, Math.max(0.001, k)]}>
      <boxGeometry args={[0.0015, 0.0015, len]} />
      <meshStandardMaterial color="#f4f1ea" roughness={0.8} />
    </mesh>
  );
};

/** a soft star glow with four thin rays, for a bright star seen at twilight */
const haloTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(255,250,225,1)"); r.addColorStop(0.12, "rgba(255,238,180,0.75)"); r.addColorStop(0.4, "rgba(255,220,150,0.16)"); r.addColorStop(1, "rgba(255,220,150,0)");
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = "lighter";
    for (const [w, h] of [[256, 5], [5, 256]] as const) {
      const lg = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      lg.addColorStop(0, "rgba(255,250,230,0.9)"); lg.addColorStop(1, "rgba(255,250,230,0)");
      g.fillStyle = lg; g.fillRect(128 - w / 2, 128 - h / 2, w, h);
    }
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
})();

/** a question mark that always faces the camera */
export const FaceQ: React.FC<{ at: V3; k: number; s?: number; t?: number }> = ({ at, k, s, t }) => (
  <Billboard position={at}><QuestionMark at={[0, 0, 0]} k={k} s={s} t={t} /></Billboard>
);

/** a starry dusk dome with the pole star (bright) and a beam from the gnomon's top to it; `k` stars, `beam` 0..1 */
export const PoleSky: React.FC<{ k: number; beam: number; t: number; dist?: number }> = ({ k, beam, t, dist = 220 }) => {
  const top = edgeAt(SY.H);
  const dir = new THREE.Vector3(...polar).normalize();
  const star: V3 = [top[0] + dir.x * dist, top[1] + dir.y * dist, top[2] + dir.z * dist];
  const stars = useMemo(() => Array.from({ length: 140 }, (_, i) => {
    const a = (i * 2.399) % TAU, e = 0.25 + ((i * 0.618) % 1) * 1.1;
    return [Math.cos(a) * Math.cos(e) * 240, Math.sin(e) * 240, Math.sin(a) * Math.cos(e) * 240] as V3;
  }), []);
  if (k < 0.01 && beam < 0.01) return null;
  const len = dist * clamp01(beam);
  const mid: V3 = [top[0] + dir.x * len / 2, top[1] + dir.y * len / 2, top[2] + dir.z * len / 2];
  return (
    <group>
      {stars.map((p, i) => (
        <mesh key={i} position={p}><sphereGeometry args={[0.35 + (i % 3) * 0.2, 6, 4]} /><meshBasicMaterial color="#fff8e6" transparent opacity={k * (0.5 + 0.5 * Math.sin(t * 0.1 + i))} toneMapped={false} fog={false} /></mesh>
      ))}
      <mesh position={star}><sphereGeometry args={[(2.2 + 0.4 * Math.sin(t * 0.2)) * dist / 220, 12, 8]} /><meshBasicMaterial color="#fffbe8" transparent opacity={k} toneMapped={false} fog={false} /></mesh>
      <Billboard position={star}>
        <mesh scale={(30 + 3 * Math.sin(t * 0.15)) * k * dist / 220}><planeGeometry /><meshBasicMaterial map={haloTex()} transparent opacity={clamp01(k)} depthWrite={false} toneMapped={false} fog={false} blending={THREE.AdditiveBlending} /></mesh>
      </Billboard>
      {len > 0.5 && (
        <group position={mid} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)}>
          <mesh><cylinderGeometry args={[0.22, 0.22, len, 8]} /><meshBasicMaterial color="#fff2c0" transparent opacity={0.95} toneMapped={false} fog={false} /></mesh>
          <mesh><cylinderGeometry args={[0.9, 0.9, len, 12, 1, true]} /><meshBasicMaterial color="#ffd77a" transparent opacity={0.22} toneMapped={false} fog={false} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
        </group>
      )}
    </group>
  );
};

/** ghost storeys of a building rising beside the gnomon, `k` 0..1 how many floors are up (each 3.2 m) */
export const GhostStoreys: React.FC<{ at: V3; k: number; floors?: number }> = ({ at, k, floors = 7 }) => {
  const n = k * floors;
  return (
    <group position={at}>
      {Array.from({ length: floors }, (_, i) => {
        const v = clamp01(n - i);
        if (v < 0.01) return null;
        return (
          <group key={i} position={[0, i * 3.2 + 1.6, 0]} scale={[1, v, 1]}>
            <mesh><boxGeometry args={[8, 3.1, 8]} /><meshBasicMaterial color="#cfe4ff" transparent opacity={0.22} depthWrite={false} /></mesh>
            <mesh position={[0, 1.55, 0]}><boxGeometry args={[8.1, 0.1, 8.1]} /><meshBasicMaterial color="#e8f2ff" transparent opacity={0.7} depthWrite={false} /></mesh>
            {[-2.5, 0, 2.5].map((x) => <mesh key={x} position={[x, 0.2, 4.02]}><planeGeometry args={[1.4, 1.6]} /><meshBasicMaterial color="#e8f2ff" transparent opacity={0.45} depthWrite={false} /></mesh>)}
          </group>
        );
      })}
    </group>
  );
};

/** a stone plaque on a low post with a carved name (English, read at a glance); `k` drops it in */
export const Plaque: React.FC<{ at: V3; rot?: number; text: string; sub: string; k: number }> = ({ at, rot = 0, text, sub, k }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#cbb894"; g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = "#8a7550"; g.lineWidth = 14; g.strokeRect(24, 24, 976, 464);
    g.fillStyle = "#4a3a24"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 92px Poppins, Arial, sans-serif"; g.fillText(text, 512, 210);
    g.font = "bold 58px Poppins, Arial, sans-serif"; g.fillText(sub, 512, 340);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [text, sub]);
  if (k < 0.01) return null;
  return (
    <group position={[at[0], at[1] - (1 - k) * 2, at[2]]} rotation-y={rot}>
      <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[0.25, 1, 0.25]} /><meshStandardMaterial color="#b9a37c" roughness={0.9} /></mesh>
      <mesh position={[0, 1.35, 0]} rotation-x={-0.25} castShadow><boxGeometry args={[2.2, 1.1, 0.12]} /><meshStandardMaterial color="#b9a37c" roughness={0.9} /></mesh>
      <mesh position={[0, 1.35, 0.065]} rotation-x={-0.25}><planeGeometry args={[2.1, 1.02]} /><meshStandardMaterial map={tex} roughness={0.85} /></mesh>
    </group>
  );
};

/** a figure carved into the stone of the west scale beside th (dark letters cut into the marble); `k` cuts it in */
export const CarvedFigure: React.FC<{ th: number; text: string; sub: string; k: number; s?: number; size?: number }> = ({ th, text, sub, k, s: sAt = 0.45, size = 1.4 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, 1024, 512);
    g.fillStyle = "#7a1f12"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "bold 300px Poppins, Arial, sans-serif"; g.fillText(text, 512, 210);
    g.font = "bold 90px Poppins, 'Noto Sans Devanagari', Arial, sans-serif"; g.fillText(sub, 512, 440);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [text, sub]);
  const f = scaleFrame(th);
  const p = scaleAt(-1, th, SY.R - 0.006, sAt);
  const q = useMemo(() => {
    const N = new THREE.Vector3(...f.n).normalize();
    const Y = new THREE.Vector3(...f.arc).normalize().negate();
    const X = new THREE.Vector3().crossVectors(Y, N).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, N));
  }, [th]);
  if (k < 0.01) return null;
  return (
    <mesh position={p} quaternion={q}>
      <planeGeometry args={[size, size / 2]} />
      <meshStandardMaterial map={tex} transparent opacity={clamp01(k)} roughness={0.6} depthWrite={false} polygonOffset polygonOffsetFactor={-2} side={THREE.DoubleSide} />
    </mesh>
  );
};


// ---- ghosts of a clock: the things the instrument does without -----------------------------------------------

const ghostMat = (k: number, col = "#ffffff") => <meshBasicMaterial color={col} transparent opacity={clamp01(k)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />;

/** a ghost clock face (rim, twelve ticks, two hands) that faces the camera; `t` turns the hands; `no` 0..1 draws a red
 * slash across it; size `s` metres */
export const GhostClock: React.FC<{ at: V3; k: number; t: number; s?: number; no?: number }> = ({ at, k, t, s = 1, no = 0 }) => {
  if (k < 0.01) return null;
  return (
    <Billboard position={at}>
      <group scale={s}>
        <mesh>{<ringGeometry args={[0.47, 0.5, 64]} />}{ghostMat(0.95 * k, "#1d2430")}</mesh>
        <mesh>{<ringGeometry args={[0.43, 0.47, 64]} />}{ghostMat(0.95 * k)}</mesh>
        <mesh>{<circleGeometry args={[0.43, 64]} />}{ghostMat(0.35 * k)}</mesh>
        {Array.from({ length: 12 }, (_, i) => (
          <mesh key={i} position={[Math.sin((i / 12) * TAU) * 0.37, Math.cos((i / 12) * TAU) * 0.37, 0.001]} rotation-z={-(i / 12) * TAU}>
            <planeGeometry args={[i % 3 ? 0.018 : 0.036, i % 3 ? 0.05 : 0.08]} />{ghostMat(0.95 * k, "#1d2430")}
          </mesh>
        ))}
        <group rotation-z={-t * 0.02}><mesh position={[0, 0.11, 0.002]}><planeGeometry args={[0.045, 0.24]} />{ghostMat(k, "#1d2430")}</mesh></group>
        <group rotation-z={-t * 0.24}><mesh position={[0, 0.16, 0.003]}><planeGeometry args={[0.022, 0.34]} />{ghostMat(k, "#c0392b")}</mesh></group>
        <mesh position={[0, 0, 0.004]}><circleGeometry args={[0.03, 16]} />{ghostMat(k, "#1d2430")}</mesh>
        {no > 0.01 && <mesh position={[0, 0, 0.006]} rotation-z={Math.PI / 4} scale={[1, clamp01(no), 1]}><planeGeometry args={[0.08, 1.15]} />{ghostMat(k, "#e03a2a")}</mesh>}
      </group>
    </Billboard>
  );
};

const gearShape = (() => {
  let g: THREE.ShapeGeometry | null = null;
  return () => {
    if (g) return g;
    const sh = new THREE.Shape();
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * TAU, a1 = ((i + 0.18) / n) * TAU, a2 = ((i + 0.5) / n) * TAU, a3 = ((i + 0.68) / n) * TAU;
      const P = (a: number, r: number) => [Math.cos(a) * r, Math.sin(a) * r] as const;
      const [x0, y0] = P(a0, 0.4), [x1, y1] = P(a1, 0.5), [x2, y2] = P(a2, 0.5), [x3, y3] = P(a3, 0.4);
      if (i === 0) sh.moveTo(x0, y0); else sh.lineTo(x0, y0);
      sh.lineTo(x1, y1); sh.lineTo(x2, y2); sh.lineTo(x3, y3);
    }
    sh.closePath();
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.12, 0, TAU, true); sh.holes.push(hole);
    for (let i = 0; i < 5; i++) {
      const h = new THREE.Path(); const a = (i / 5) * TAU;
      h.absarc(Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0.065, 0, TAU, true); sh.holes.push(h);
    }
    g = new THREE.ShapeGeometry(sh, 6);
    return g;
  };
})();

/** a ghost gear wheel that faces the camera and turns; `no` slashes it */
export const GhostCog: React.FC<{ at: V3; k: number; t: number; s?: number; no?: number }> = ({ at, k, t, s = 1, no = 0 }) => {
  if (k < 0.01) return null;
  return (
    <Billboard position={at}>
      <group scale={s}>
        <mesh geometry={gearShape()} rotation-z={t * 0.06} scale={1.04} position={[0, 0, -0.001]}>{ghostMat(0.9 * k, "#1d2430")}</mesh>
        <mesh geometry={gearShape()} rotation-z={t * 0.06}>{ghostMat(0.85 * k, "#f4efe4")}</mesh>
        {no > 0.01 && <mesh position={[0, 0, 0.006]} rotation-z={Math.PI / 4} scale={[1, clamp01(no), 1]}><planeGeometry args={[0.08, 1.2]} />{ghostMat(k, "#e03a2a")}</mesh>}
      </group>
    </Billboard>
  );
};

// ---- the Earth turning on the axis the wall points along ----------------------------------------------------

const earthTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const g = c.getContext("2d")!;
    const sea = g.createLinearGradient(0, 0, 0, 512);
    sea.addColorStop(0, "#2a5d8f"); sea.addColorStop(0.5, "#1f6fa8"); sea.addColorStop(1, "#2a5d8f");
    g.fillStyle = sea; g.fillRect(0, 0, 1024, 512);
    // rough continents in an equirectangular map (lon -180..180 -> x 0..1024, lat 90..-90 -> y 0..512)
    const X = (lon: number) => ((lon + 180) / 360) * 1024, Y = (lat: number) => ((90 - lat) / 180) * 512;
    const land = (pts: [number, number][], col: string) => {
      g.fillStyle = col; g.beginPath();
      pts.forEach(([lon, lat], i) => (i ? g.lineTo(X(lon), Y(lat)) : g.moveTo(X(lon), Y(lat))));
      g.closePath(); g.fill();
    };
    const green = "#6f8f3e", tan = "#b59a5e";
    land([[-168, 66], [-140, 70], [-95, 72], [-60, 60], [-55, 50], [-80, 30], [-82, 25], [-97, 18], [-88, 15], [-80, 8], [-105, 20], [-118, 32], [-125, 48], [-140, 60]], green);
    land([[-80, 10], [-62, 11], [-50, 0], [-35, -7], [-40, -22], [-58, -38], [-68, -55], [-73, -45], [-71, -20], [-81, -5]], green);
    land([[-17, 15], [-16, 28], [-6, 36], [10, 37], [33, 31], [43, 12], [51, 11], [40, -15], [33, -30], [20, -35], [12, -18], [9, 4], [-8, 5]], tan);
    land([[-10, 36], [-9, 44], [-2, 48], [-5, 58], [10, 64], [30, 71], [60, 70], [100, 77], [140, 72], [170, 66], [160, 60], [140, 52], [128, 38], [122, 30], [108, 18], [98, 8], [92, 22], [80, 8], [72, 20], [57, 25], [48, 30], [36, 36], [27, 41], [12, 44]], green);
    land([[68, 24], [73, 18], [77, 8], [80, 14], [88, 22], [80, 30], [72, 32]], tan);
    land([[113, -22], [122, -18], [136, -12], [146, -18], [153, -28], [146, -39], [130, -32], [115, -34]], tan);
    land([[-180, -70], [180, -70], [180, -90], [-180, -90]], "#eef3f6");
    land([[-50, 60], [-20, 70], [-25, 82], [-60, 82], [-72, 76]], "#eef3f6");
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  };
})();

/** a model Earth on its axis, the axis lying along `axis` through `at` (the wall's edge carried on), turning by `turn`
 * radians; India faces the camera side at `turn` 0; `k` shows it */
export const SpinGlobe: React.FC<{ at: V3; axis: V3; r?: number; turn: number; k: number }> = ({ at, axis, r = 4, turn, k }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...axis).normalize()), [axis[0], axis[1], axis[2]]);
  if (k < 0.01) return null;
  return (
    <group position={at} quaternion={q} scale={0.6 + 0.4 * clamp01(k)}>
      <group rotation-y={turn}>
        <mesh castShadow={false}><sphereGeometry args={[r, 48, 32]} /><meshStandardMaterial map={earthTex()} roughness={0.7} transparent opacity={clamp01(k)} /></mesh>
        {[-60, -30, 0, 30, 60].map((lat) => (
          <mesh key={lat} position={[0, Math.sin((lat * Math.PI) / 180) * r, 0]} rotation-x={Math.PI / 2}>
            <torusGeometry args={[Math.cos((lat * Math.PI) / 180) * r * 1.004, r * (lat === 0 ? 0.012 : 0.006), 6, 64]} />{ghostMat(0.6 * k, lat === 0 ? "#ffd75a" : "#ffffff")}
          </mesh>
        ))}
      </group>
      {/* the axis: a gold rod through the poles, and an arrow of the turn round the equator */}
      <mesh><cylinderGeometry args={[r * 0.025, r * 0.025, r * 2.7, 10]} /><meshStandardMaterial color="#e3b341" metalness={0.6} roughness={0.35} transparent opacity={clamp01(k)} /></mesh>
      <mesh position={[0, r * 1.36, 0]}><coneGeometry args={[r * 0.07, r * 0.18, 12]} /><meshStandardMaterial color="#e3b341" metalness={0.6} roughness={0.35} transparent opacity={clamp01(k)} /></mesh>
      <mesh rotation-x={Math.PI / 2} position={[0, 0, 0]}><torusGeometry args={[r * 1.12, r * 0.018, 6, 64, Math.PI * 1.5]} />{ghostMat(0.85 * k, "#ffd75a")}</mesh>
      <mesh position={[r * 1.12, 0, 0]} rotation-x={Math.PI / 2} rotation-z={0}><coneGeometry args={[r * 0.06, r * 0.16, 10]} />{ghostMat(0.85 * k, "#ffd75a")}</mesh>
    </group>
  );
};

// ---- the small sundial's shadow -------------------------------------------------------------------------------

/** the shadow of the brass sundial's style on its dial (GardenSundial at `at`, rotation 0): the triangle between the
 * style's foot and the shadow of its top corner, cast by the sun at hour angle `ha` (the thin style's own map shadow is
 * lost to the shadow bias, so it is drawn) */
export const DialShadow: React.FC<{ at: V3; ha: number; k?: number }> = ({ at, ha, k = 1 }) => {
  const sun = new THREE.Vector3(...sunAt(ha, 1)).normalize();
  const y = at[1] + 1.005 + 0.0072;
  const h = 0.16 * Math.tan((26.9 * Math.PI) / 180) * 1.3;
  const root = new THREE.Vector3(at[0], y, at[2] + 0.03);
  const foot = new THREE.Vector3(at[0], y, at[2] + 0.03 - 0.19);
  const topC = new THREE.Vector3(at[0], y + h, at[2] + 0.03 - 0.19);
  const tip = topC.clone().sub(sun.clone().multiplyScalar(h / Math.max(0.05, sun.y)));
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  geo.setAttribute("position", new THREE.Float32BufferAttribute([...root.toArray(), ...foot.toArray(), ...tip.toArray()], 3));
  geo.setIndex([0, 1, 2, 0, 2, 1]);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color="#24170a" transparent opacity={0.78 * k} depthWrite={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-3} />
    </mesh>
  );
};
/** where the style's shadow edge ends on the dial for an hour angle (for laying the thread along it) */
export function dialShadowEdge(at: V3, ha: number): { root: V3; tip: V3 } {
  const sun = new THREE.Vector3(...sunAt(ha, 1)).normalize();
  const y = at[1] + 1.005 + 0.0072;
  const h = 0.16 * Math.tan((26.9 * Math.PI) / 180) * 1.3;
  const topC = new THREE.Vector3(at[0], y + h, at[2] + 0.03 - 0.19);
  const tip = topC.clone().sub(sun.clone().multiplyScalar(h / Math.max(0.05, sun.y)));
  return { root: [at[0], y, at[2] + 0.03], tip: tip.toArray() as V3 };
}

// ---- a modern block of flats, built floor by floor -------------------------------------------------------------

/** a real-looking concrete apartment block (`floors` storeys of 3.2 m, windows, balconies, a water tank on top), its
 * floors going up one after another as `k` runs 0..1; each floor drops in from above and settles */
export const FlatsBlock: React.FC<{ at: V3; k: number; floors?: number; rot?: number }> = ({ at, k, floors = 7, rot = 0 }) => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d7d2c6", roughness: 0.9 }), []);
  const band = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a7a196", roughness: 0.9 }), []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#36505e", roughness: 0.15, metalness: 0.4 }), []);
  const rail = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3d3f42", roughness: 0.5, metalness: 0.6 }), []);
  const tank = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2b2b2b", roughness: 0.7 }), []);
  const n = k * floors;
  return (
    <group position={at} rotation-y={rot}>
      {Array.from({ length: floors }, (_, i) => {
        const v = clamp01(n - i);
        if (v < 0.01) return null;
        const drop = (1 - v) * 3.5;
        return (
          <group key={i} position={[0, i * 3.2 + drop, 0]}>
            <mesh position={[0, 1.6, 0]} material={wall} castShadow receiveShadow><boxGeometry args={[9, 3.2, 8]} /></mesh>
            <mesh position={[0, 3.12, 0]} material={band}><boxGeometry args={[9.15, 0.18, 8.15]} /></mesh>
            {[-3, 0, 3].map((x) => (
              <group key={x}>
                <mesh position={[x, 1.7, 4.01]} material={glass}><planeGeometry args={[1.5, 1.5]} /></mesh>
                <mesh position={[-4.51, 1.7, x * 0.8]} rotation-y={-Math.PI / 2} material={glass}><planeGeometry args={[1.3, 1.5]} /></mesh>
              </group>
            ))}
            {i > 0 && (
              <group position={[-1.5, 0.05, 4.6]}>
                <mesh material={band} castShadow><boxGeometry args={[3, 0.15, 1.2]} /></mesh>
                <mesh position={[0, 0.5, 0.58]} material={rail}><boxGeometry args={[3, 0.05, 0.05]} /></mesh>
                {[-1.4, -0.7, 0, 0.7, 1.4].map((x) => <mesh key={x} position={[x, 0.27, 0.58]} material={rail}><boxGeometry args={[0.04, 0.5, 0.04]} /></mesh>)}
              </group>
            )}
          </group>
        );
      })}
      {n >= floors - 0.05 && (
        <group position={[2, floors * 3.2 + 0.7, -1.5]}>
          <mesh material={tank} castShadow><cylinderGeometry args={[0.8, 0.8, 1.4, 16]} /></mesh>
        </group>
      )}
    </group>
  );
};


// ---- the straight shadow edge --------------------------------------------------------------------------------

/** how far above the wall's top the casting edge stands (the parapet line along the stair railing), metres */
const FIN = 1.6;
/** the west face of the wall (half thickness) */
const FACE = 1.9;
/** the shadow edge on the west scale for hour angle ha: the th where the shadow of the wall's west parapet line falls.
 * Worked in the equator's plane: x east, u up (away from the scale's centre side); the sun's direction there is
 * (-sin ha, cos ha); the casting line is at (-FACE, FIN). */
export function edgeTh(ha: number, r = SY.R): number {
  const sx = -Math.sin(ha), su = Math.cos(ha);
  const cx = -FACE, cu = FIN;
  // |c - l s| = r  ->  l^2 - 2 l (c.s) + |c|^2 - r^2 = 0, the far root
  const cs = cx * sx + cu * su;
  const l = cs + Math.sqrt(cs * cs - (cx * cx + cu * cu - r * r));
  const px = cx - l * sx, pu = cu - l * su;
  return Math.atan2(-pu, -px);
}
/** the hour angle whose shadow edge lies at th (inverse of edgeTh, by bisection) */
export function haForTh(th: number): number {
  let a = -1.5, b = -0.05;
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (edgeTh(m) < th) a = m; else b = m;
  }
  return (a + b) / 2;
}
/** an unseen parapet along the west top of the gnomon wall, standing FIN above it: it casts the one straight shadow edge
 * a real Samrat Yantra throws on its scale (the model's open railing alone casts a broken, stepped line) */
export const EdgeCaster: React.FC = () => {
  const mat = useMemo(() => { const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); return m; }, []);
  const q = useMemo(() => {
    const P = new THREE.Vector3(...polar).normalize();
    const U = new THREE.Vector3(...eqDown).negate().normalize();
    const X = new THREE.Vector3().crossVectors(U, P).normalize();
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, U, P));
  }, []);
  const U = new THREE.Vector3(...eqDown).negate().normalize();
  const mid = edgeAt(SY.H / 2);
  const len = Math.hypot(SY.H / Math.tan((26.9 * Math.PI) / 180), SY.H);
  return (
    <mesh material={mat} castShadow quaternion={q} renderOrder={-10}
      position={[mid[0] - FACE + 0.05, mid[1] + U.y * FIN / 2, mid[2] + U.z * FIN / 2]}>
      <boxGeometry args={[0.1, FIN, len]} />
    </mesh>
  );
};


/** the minute marks the shadow edge has just uncovered glow and fade behind it (the stone "ticking"); `edge` the edge's
 * th, `k` overall */
export const EdgeTicks: React.FC<{ edge: number; k: number; span?: number; col?: string }> = ({ edge, k, span = 0.012, col = "#ffd75a" }) => {
  if (k < 0.01) return null;
  const step = Math.PI / 2 / 360;
  const out: React.ReactNode[] = [];
  for (let j = Math.floor((edge - span) / step); j * step <= edge; j++) {
    const th = j * step;
    const d = edge - th;
    if (d < 0) continue;
    const g = Math.exp(-d / (span / 3)) * k;
    if (g < 0.03) continue;
    out.push(<ScaleGlow key={j} th={th} k={g} w={j % 5 === 0 ? 0.03 : 0.018} col={col} />);
  }
  return <>{out}</>;
};
/** the hour angle at frame f that carries the edge from th0 to th1 between frames a and b (eased), for a beat that
 * needs the edge at given places on given words */
export const haEdge = (th: number) => haForTh(th);


// ---- a visitor: a modelled person ----------------------------------------------------------------------------

type Vec = THREE.Vector3;
const v3 = (a: V3) => new THREE.Vector3(a[0], a[1], a[2]);
/** two-bone reach: the middle joint for a chain from a to t with lengths l1, l2, bending toward `pole` */
function reach(a: Vec, t: Vec, l1: number, l2: number, pole: Vec): Vec {
  const d0 = t.clone().sub(a);
  const d = Math.min(Math.max(d0.length(), 0.05), (l1 + l2) * 0.999);
  const dir = d0.normalize();
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const bend = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  return a.clone().add(dir.multiplyScalar(x)).add(bend.multiplyScalar(h));
}
/** a tapered limb from p to q (radii r1 to r2) with a rounded joint at p */
const Limb: React.FC<{ p: Vec; q: Vec; r1: number; r2: number; m: THREE.Material; joint?: boolean }> = ({ p, q, r1, r2, m, joint = true }) => {
  const d = q.clone().sub(p);
  const len = d.length();
  const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  const mid = p.clone().add(q).multiplyScalar(0.5);
  return (
    <group>
      <mesh position={mid.toArray()} quaternion={quat} material={m} castShadow receiveShadow><cylinderGeometry args={[r2, r1, len, 16]} /></mesh>
      {joint && <mesh position={p.toArray()} material={m} castShadow><sphereGeometry args={[r1, 14, 10]} /></mesh>}
    </group>
  );
};

const KURTA = (() => {
  let g: THREE.LatheGeometry | null = null;
  return () => {
    if (g) return g;
    const pts: [number, number][] = [[0.0, -0.5], [0.255, -0.5], [0.25, -0.44], [0.225, -0.22], [0.2, -0.02], [0.185, 0.12], [0.195, 0.28], [0.21, 0.4], [0.2, 0.47], [0.15, 0.53], [0.07, 0.56], [0.0, 0.565]];
    g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 40);
    return g;
  };
})();

export type VisitorLook = { kurta: string; pants: string; skin: string; hair: string; shoes: string; moustache?: boolean; cap?: string };
const VISITOR_LOOKS: VisitorLook[] = [
  { kurta: "#2f6f73", pants: "#efe8da", skin: "#9a5f3e", hair: "#1b1512", shoes: "#4a2e1e", moustache: true },
  { kurta: "#c0532f", pants: "#e9e2d2", skin: "#b27650", hair: "#22180f", shoes: "#3a2a20" },
  { kurta: "#7a3f8f", pants: "#2c3446", skin: "#8b5536", hair: "#141010", shoes: "#2a2320", moustache: true },
  { kurta: "#d9a032", pants: "#f2ede2", skin: "#a86a45", hair: "#2a1d14", shoes: "#5a3a22", cap: "#f4f1ea" },
];

/** a visitor: a modelled person (a face with eyes, brows, nose, ears, mouth and hair; a kurta tunic with collar and
 * placket, trousers, sandals; two-bone arms and legs that reach their targets). Facing +x of its frame at `yaw`, its
 * feet planted at `feet` (world, each), the pelvis over `at` at a height set by `crouch` (0 standing, 1 squatting);
 * `lean` tips the body forward; `look` turns the head; `hands` are world targets for the wrists, or, with `flat`, palm
 * centres for open hands laid on a surface (normal n, fingers along `along`); `walk` (a phase) swings legs and arms. */
export const Visitor: React.FC<{
  at: V3; yaw?: number; feet?: [V3, V3]; crouch?: number; lean?: number; look?: V3; hands?: [V3, V3];
  flat?: { n: V3; along: V3 }; walk?: number; who?: number; s?: number; blink?: number; elbows?: [V3 | null, V3 | null];
}> = ({ at, yaw = 0, feet, crouch = 0, lean = 0.05, look, hands, flat, walk, who = 0, s = 1, blink = 0, elbows }) => {
  const L = VISITOR_LOOKS[who % VISITOR_LOOKS.length]!;
  const M = useMemo(() => ({
    skin: new THREE.MeshPhysicalMaterial({ color: L.skin, roughness: 0.55, sheen: 0.3, sheenColor: new THREE.Color("#e9a88a") }),
    kurta: new THREE.MeshStandardMaterial({ color: L.kurta, roughness: 0.92 }),
    trim: new THREE.MeshStandardMaterial({ color: new THREE.Color(L.kurta).multiplyScalar(0.7), roughness: 0.9 }),
    pants: new THREE.MeshStandardMaterial({ color: L.pants, roughness: 0.95 }),
    hair: new THREE.MeshStandardMaterial({ color: L.hair, roughness: 0.75 }),
    shoes: new THREE.MeshStandardMaterial({ color: L.shoes, roughness: 0.7 }),
    white: new THREE.MeshStandardMaterial({ color: "#f3efe8", roughness: 0.3 }),
    iris: new THREE.MeshStandardMaterial({ color: "#2a1a10", roughness: 0.2 }),
    lip: new THREE.MeshStandardMaterial({ color: new THREE.Color(L.skin).multiplyScalar(0.72), roughness: 0.5 }),
    cap: new THREE.MeshStandardMaterial({ color: L.cap ?? "#ffffff", roughness: 0.9 }),
  }), [who]);
  const inv = new THREE.Matrix4().makeRotationY(-yaw);
  const loc = (w: V3) => v3(w).sub(v3(at)).applyMatrix4(inv).multiplyScalar(1 / s);
  const c = clamp01(crouch);
  const ph = walk ?? 0;
  const walking = walk !== undefined;
  const hipY = 0.93 - 0.5 * c + (walking ? 0.012 * Math.cos(ph * 2) : 0);
  const hip = new THREE.Vector3(walking ? 0 : -0.12 * c, hipY, 0);
  const up = new THREE.Vector3(Math.sin(lean), Math.cos(lean), 0);
  const fwd = new THREE.Vector3(Math.cos(lean), -Math.sin(lean), 0);
  const at3 = (o: Vec, u: number, f2: number, z: number) => o.clone().add(up.clone().multiplyScalar(u)).add(fwd.clone().multiplyScalar(f2)).add(new THREE.Vector3(0, 0, z));
  // legs
  const stride = 0.28;
  const footT = [-1, 1].map((sd, i) => {
    if (feet) return loc(feet[i]!);
    if (walking) {
      const a = ph + (i ? Math.PI : 0);
      return new THREE.Vector3(stride * Math.sin(a), 0.06 + 0.07 * Math.max(0, Math.cos(a)), sd * 0.11);
    }
    return new THREE.Vector3(0.02 + 0.12 * c, 0.06, sd * (0.11 + 0.05 * c));
  });
  const legs = [-1, 1].map((sd, i) => {
    const h = hip.clone().add(new THREE.Vector3(0, -0.02, sd * 0.1));
    const knee = reach(h, footT[i]!, 0.46, 0.44, new THREE.Vector3(1, 0.2, sd * 0.25));
    return { h, knee, foot: footT[i]! };
  });
  // torso, shoulders, neck, head
  const chest = at3(hip, 0.46, 0, 0);
  const sh = [-1, 1].map((sd) => at3(hip, 0.47, -0.01, sd * 0.2));
  const neck = at3(hip, 0.58, 0.01, 0);
  const head = at3(hip, 0.74, 0.03, 0);
  let hy = 0, hp = 0;
  if (look) {
    const d = loc(look).sub(head);
    hy = Math.max(-1, Math.min(1, Math.atan2(-d.z, d.x)));
    hp = Math.max(-0.9, Math.min(0.6, Math.atan2(d.y, Math.hypot(d.x, d.z)))) + lean * 0.6;
  }
  // arms
  const wristT = [-1, 1].map((sd, i) => {
    if (hands) {
      const h = loc(hands[i]!);
      if (flat) {
        const A = v3(flat.along).normalize().applyMatrix4(inv), N = v3(flat.n).normalize().applyMatrix4(inv);
        return h.sub(A.multiplyScalar(0.066 / s)).add(N.multiplyScalar(0.02 / s));
      }
      return h;
    }
    const a = walking ? ph + (i ? 0 : Math.PI) : 0;
    return at3(hip, 0.05, 0.05 + (walking ? 0.16 * Math.sin(a) : 0), sd * 0.24);
  });
  const arms = sh.map((sp, i) => ({ s: sp, e: reach(sp, wristT[i]!, 0.29, 0.27, new THREE.Vector3(-1, -0.4, (i ? 1 : -1) * 0.6)), w: wristT[i]! }));
  const kq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
  const close = 1 - clamp01(blink);
  return (
    <group position={at} rotation-y={yaw} scale={s}>
      {/* trousers and sandals */}
      {legs.map((l, i) => (
        <group key={i}>
          <Limb p={l.h} q={l.knee} r1={0.075} r2={0.06} m={M.pants} />
          <Limb p={l.knee} q={l.foot.clone().add(new THREE.Vector3(0, 0.03, 0))} r1={0.058} r2={0.045} m={M.pants} />
          <mesh position={[l.foot.x + 0.06, l.foot.y - 0.035, l.foot.z]} material={M.shoes} castShadow><boxGeometry args={[0.26, 0.04, 0.1]} /></mesh>
          <mesh position={[l.foot.x + 0.08, l.foot.y - 0.01, l.foot.z]} scale={[0.1, 0.03, 0.045]} material={M.skin} castShadow><sphereGeometry args={[1, 12, 8]} /></mesh>
        </group>
      ))}
      {/* the kurta: a tunic to the knee, a band collar and a placket of buttons */}
      <group position={hip.toArray()} quaternion={kq}>
        <mesh geometry={KURTA()} scale={[0.66, 1, 1]} material={M.kurta} castShadow receiveShadow />
        <mesh position={[0, 0.555, 0]} rotation-x={Math.PI / 2} material={M.trim}><torusGeometry args={[0.062, 0.014, 8, 24]} /></mesh>
        <mesh position={[0.128, 0.36, 0]} rotation-z={-0.08} material={M.trim}><boxGeometry args={[0.006, 0.22, 0.034]} /></mesh>
        {[0.3, 0.37, 0.44].map((y) => <mesh key={y} position={[0.133, y, 0]} material={M.white}><sphereGeometry args={[0.008, 8, 6]} /></mesh>)}
        <mesh position={[0.17, -0.47, 0]} material={M.trim}><boxGeometry args={[0.01, 0.05, 0.4]} /></mesh>
      </group>
      {/* arms in kurta sleeves, hands */}
      {arms.map((a, i) => elbows?.[i] ? (
        <group key={i}>
          <Limb p={a.s} q={loc(elbows[i]!)} r1={0.06} r2={0.054} m={M.kurta} />
        </group>
      ) : (
        <group key={i}>
          <Limb p={a.s} q={a.e} r1={0.06} r2={0.05} m={M.kurta} />
          <Limb p={a.e} q={a.e.clone().lerp(a.w, 0.82)} r1={0.048} r2={0.042} m={M.kurta} />
          <Limb p={a.e.clone().lerp(a.w, 0.8)} q={a.w} r1={0.03} r2={0.027} m={M.skin} joint={false} />
          {!flat && (
            <group position={a.w.toArray()}>
              <mesh position={[0, -0.05, 0]} scale={[0.03, 0.055, 0.045]} material={M.skin} castShadow><sphereGeometry args={[1, 14, 10]} /></mesh>
              <mesh position={[0.02, -0.04, (i ? 1 : -1) * 0.035]} rotation-x={(i ? -1 : 1) * 0.5} material={M.skin}><capsuleGeometry args={[0.011, 0.03, 4, 8]} /></mesh>
            </group>
          )}
        </group>
      ))}
      {/* neck and head: the face looks along +x */}
      <Limb p={neck} q={head.clone().add(new THREE.Vector3(0, -0.06, 0))} r1={0.05} r2={0.048} m={M.skin} joint={false} />
      <group position={head.toArray()} rotation-y={hy} rotation-z={hp}>
        <mesh scale={[0.1, 0.122, 0.088]} material={M.skin} castShadow><sphereGeometry args={[1, 32, 24]} /></mesh>
        {/* jaw and chin */}
        <mesh position={[0.03, -0.062, 0]} scale={[0.058, 0.045, 0.062]} material={M.skin}><sphereGeometry args={[1, 20, 14]} /></mesh>
        {/* hair: a cap over the crown, swept back, with sideburns */}
        <mesh position={[-0.012, 0.022, 0]} rotation-z={0.42} scale={[0.106, 0.118, 0.094]} material={L.cap ? M.cap : M.hair}>
          <sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        </mesh>
        {[-1, 1].map((sd) => <mesh key={`sb${sd}`} position={[0.02, -0.01, sd * 0.084]} scale={[0.022, 0.04, 0.008]} material={M.hair}><sphereGeometry args={[1, 8, 6]} /></mesh>)}
        {/* ears */}
        {[-1, 1].map((sd) => <mesh key={`e${sd}`} position={[-0.005, -0.005, sd * 0.088]} scale={[0.02, 0.032, 0.012]} material={M.skin}><sphereGeometry args={[1, 10, 8]} /></mesh>)}
        {/* eyes with irises and lids, brows */}
        {[-1, 1].map((sd) => (
          <group key={`y${sd}`} position={[0.083, 0.018, sd * 0.034]}>
            <mesh scale={[0.008, 0.011 * close + 0.001, 0.015]} material={M.white}><sphereGeometry args={[1, 12, 8]} /></mesh>
            <mesh position={[0.006, 0, 0]} scale={[0.004, 0.0072 * close + 0.0005, 0.0072]} material={M.iris}><sphereGeometry args={[1, 10, 8]} /></mesh>
            <mesh position={[0.002, 0.022, 0]} rotation-x={sd * 0.12} material={M.hair}><boxGeometry args={[0.008, 0.006, 0.03]} /></mesh>
          </group>
        ))}
        {/* nose, mouth, moustache */}
        <mesh position={[0.1, -0.012, 0]} rotation-z={-Math.PI / 2} scale={[1, 1, 0.8]} material={M.skin}><coneGeometry args={[0.014, 0.04, 10]} /></mesh>
        <mesh position={[0.097, -0.028, 0]} scale={[0.008, 0.008, 0.014]} material={M.skin}><sphereGeometry args={[1, 10, 8]} /></mesh>
        <mesh position={[0.088, -0.058, 0]} scale={[0.006, 0.006, 0.022]} material={M.lip}><sphereGeometry args={[1, 10, 8]} /></mesh>
        {L.moustache && <mesh position={[0.094, -0.042, 0]} scale={[0.008, 0.007, 0.03]} material={M.hair}><sphereGeometry args={[1, 10, 8]} /></mesh>}
      </group>
    </group>
  );
};

export { Person } from "./models";

export default {};

// ---- camera helpers for the scale -----------------------------------------------------------------------------

/** a view of the west scale at th: from `d` metres off its surface (along its normal), raised `up`, shifted `side`
 * metres along the band; looks at the scale point */
export function scaleView(th: number, d: number, up = 0.6, side = 0, fov = 38): { at: number; pos: V3; look: V3; fov: number } {
  const p = scaleAt(-1, th, SY.R, 0);
  const f = scaleFrame(th);
  return {
    at: 0,
    pos: [p[0] + f.n[0] * d + f.across[0] * side, p[1] + f.n[1] * d + up + f.across[1] * side, p[2] + f.n[2] * d + f.across[2] * side],
    look: p,
    fov,
  };
}
/** the story's shadow, running: hour angle at frame f with a visible creep (rate rad/frame) */
export const haAt = (f: number, rate = 0.0012, start = HA0) => start + rate * f;
/** the scale th where the edge's shadow is at hour angle ha */
export const thOf = (ha: number) => Math.PI / 2 - Math.abs(ha);

/** the shots along the west scale that keep the shadow edge at th the hero: "long" from lower down the arc, the band
 * curving up into the sky; "mid" a metre off the stone; "close" half a metre off, the marks big */
export function bandPose(th: number, kind: "long" | "mid" | "close" = "mid", at = 0): { at: number; pos: V3; look: V3; fov: number } {
  if (kind === "long") return { at, pos: scaleAt(-1, th + 0.16, SY.R - 2.2, -1.9), look: scaleAt(-1, th - 0.01, SY.R, 0.2), fov: 50 };
  const d = kind === "close" ? 0.7 : 1.5;
  const P = scaleAt(-1, th, SY.R, kind === "close" ? 0.05 : 0.15);
  const fr = scaleFrame(th + d * 0.012);
  const Q = scaleAt(-1, th + d * 0.03, SY.R, kind === "close" ? -0.25 : -0.55);
  return { at, pos: [Q[0] + fr.n[0] * d, Q[1] + fr.n[1] * d, Q[2] + fr.n[2] * d], look: P, fov: kind === "close" ? 40 : 44 };
}

/** the shade on the west scale from the edge to the wall deepened (a translucent dusk-blue ribbon on the marble), so a
 * wide shot reads where the shadow is and how far it has swept; `k` its strength */
export const ShadeOverlay: React.FC<{ edge: number; k: number; col?: string }> = ({ edge, k, col = "#1b2a4a" }) => {
  const n = 40;
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  if (k < 0.01) return null;
  const pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const th = edge + (Math.PI / 2 - edge) * (i / n);
    for (const s of [-1, 1]) pos.push(...scaleAt(-1, th, SY.R - 0.003, s));
  }
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color={col} transparent opacity={0.55 * Math.min(1.4, k)} depthWrite={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-3} />
    </mesh>
  );
};
