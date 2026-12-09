// CarCarrier (2026-12-09, for v-20261209-42 Golden Ray): a pure car and truck carrier: a tall, slab-sided box hull with
// a rounded bluff bow, the bridge across the top at the bow, a funnel casing aft and a stern ramp; white above a dark red
// bottom. Bow +x, waterline y = 0, origin at the waterline amidships. Units: CAR_CARRIER.L long.
//   - `heel` (radians, + rolls to starboard, the +z side going down; negative rolls to port) rolls the whole ship about its keel line at midships;
//   - `see` 0..1 fades the starboard (+z) side to show the car decks inside (rows of cars, deck above deck) and the
//     ballast tanks in the double bottom; `ballast` 0..1 fills them blue, `ballastHot` 0..1 tints them red (too little);
//   - `hole` 0..1 draws a cut ring into the bottom plating near the stern, starboard of the keel (the rescue cut); `sparks`.
// Pure function of its props; seeded car colours; no figures. Illustration, not to scale.
import React, { useMemo } from "react";
import * as THREE from "three";
import { random } from "remotion";
import { glow } from "../Proc";
import { useDLook } from "./look";

export const CAR_CARRIER = { L: 8, B: 1.3, H: 1.75, D: 0.45, DECKS: 10 } as const;
const { L, B, H, D, DECKS } = CAR_CARRIER;
const cl = (x: number) => Math.min(1, Math.max(0, x));
const CAR_COLS = ["#d9dde2", "#1d2026", "#9c1f24", "#e9e7e1", "#2f4f7f", "#7d8288", "#b9b2a4"];

/** The hull's plan: a box with a rounded bluff bow and a squared stern. */
function planShape(): THREE.Shape {
  const s = new THREE.Shape();
  const x0 = -L / 2, x1 = L / 2, b = B / 2;
  s.moveTo(x0, -b);
  s.lineTo(x1 - 0.9, -b);
  s.bezierCurveTo(x1 - 0.3, -b, x1, -b * 0.55, x1, 0);
  s.bezierCurveTo(x1, b * 0.55, x1 - 0.3, b, x1 - 0.9, b);
  s.lineTo(x0, b);
  s.closePath();
  return s;
}

export type CarCarrierProps = { heel?: number; see?: number; ballast?: number; ballastHot?: number; hole?: number; sparks?: number; seed?: string };

export const CarCarrier: React.FC<CarCarrierProps> = ({ heel = 0, see = 0, ballast = 1, ballastHot = 0, hole = 0, sparks = 0, seed = "golden" }) => {
  const { paint } = useDLook();
  const shape = useMemo(() => planShape(), []);
  const upper = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: H, bevelEnabled: false, curveSegments: 18 });
    g.rotateX(-Math.PI / 2);
    return g;
  }, [shape]);
  const lower = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: false, curveSegments: 18 });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -D, 0);
    return g;
  }, [shape]);
  const sideM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f3f3ef", roughness: 0.55, metalness: 0.1, transparent: true }), []);
  sideM.opacity = 1 - 0.85 * cl(see);
  sideM.depthWrite = see < 0.5;
  const cars = useMemo(() => {
    const out: { x: number; y: number; z: number; c: string }[] = [];
    for (let d = 0; d < DECKS - 1; d++) for (let i = 0; i < 16; i++) for (const z of [-0.35, 0, 0.35]) {
      const k = `${seed}${d}-${i}-${z}`;
      out.push({ x: -L / 2 + 0.5 + i * 0.42, y: 0.02 + (d * H) / DECKS, z, c: CAR_COLS[Math.floor(random(k) * CAR_COLS.length)]! });
    }
    return out;
  }, [seed]);
  const tank = ballastHot > 0.02 ? new THREE.Color("#2f7fd0").lerp(new THREE.Color("#ff3b30"), cl(ballastHot)) : new THREE.Color("#2f7fd0");
  return (
    <group rotation-x={heel}>
      {/* the white box hull above the waterline (its starboard side fades when `see`) */}
      <mesh geometry={upper} material={sideM} castShadow receiveShadow />
      {/* the red bottom below the waterline */}
      <mesh geometry={lower} material={paint("body", "#7a2320")} castShadow />
      {/* a thin dark boot-top band at the waterline and a deck-edge stripe */}
      <mesh position={[-0.45, 0.04, 0]}><boxGeometry args={[L - 0.9, 0.08, B + 0.01]} /><meshStandardMaterial color="#1b1e24" roughness={0.6} /></mesh>
      <mesh position={[-0.45, H - 0.06, 0]}><boxGeometry args={[L - 0.9, 0.06, B + 0.012]} /><meshStandardMaterial color="#1f4e8c" roughness={0.5} /></mesh>
      {/* hull plate seams and the rows of ventilation openings along the upper sides */}
      {[-1, 1].map((sd) => (
        <group key={`side${sd}`}>
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={`seam${i}`} position={[-L / 2 + 0.35 + i * 0.5, H * 0.45, sd * (B / 2 + 0.004)]}><boxGeometry args={[0.012, H * 0.9, 0.004]} /><meshStandardMaterial color="#c9ccd0" roughness={0.7} /></mesh>
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <mesh key={`vent${i}`} position={[-L / 2 + 0.7 + i * 0.52, H - 0.28, sd * (B / 2 + 0.006)]}><boxGeometry args={[0.22, 0.12, 0.006]} /><meshStandardMaterial color="#3a4047" roughness={0.6} /></mesh>
          ))}
          {Array.from({ length: 3 }, (_, i) => (
            <mesh key={`door${i}`} position={[-L / 2 + 1.6 + i * 2.2, 0.42, sd * (B / 2 + 0.006)]}><boxGeometry args={[0.4, 0.3, 0.006]} /><meshStandardMaterial color="#b9bec4" roughness={0.6} /></mesh>
          ))}
          <mesh position={[L / 2 - 1.9, H * 0.62, sd * (B / 2 + 0.006)]}><boxGeometry args={[1.6, 0.16, 0.004]} /><meshStandardMaterial color="#1f4e8c" roughness={0.5} /></mesh>
        </group>
      ))}
      {/* the weather deck's painted surface with its plate seams */}
      <mesh position={[-0.45, H + 0.004, 0]} receiveShadow><boxGeometry args={[L - 0.95, 0.008, B - 0.04]} /><meshStandardMaterial color="#6f7d72" roughness={0.8} /></mesh>
      {Array.from({ length: 13 }, (_, i) => (
        <mesh key={`dseam${i}`} position={[-L / 2 + 0.4 + i * 0.5, H + 0.01, 0]}><boxGeometry args={[0.012, 0.004, B - 0.06]} /><meshStandardMaterial color="#4f5a52" roughness={0.8} /></mesh>
      ))}
      <mesh position={[-0.45, H + 0.01, 0]}><boxGeometry args={[L - 1.0, 0.004, 0.02]} /><meshStandardMaterial color="#e3c04a" roughness={0.6} /></mesh>
      {/* deck fittings on the weather deck */}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={`fit${i}`} position={[-L / 2 + 1.6 + i * 0.75, H + 0.04, (i % 2 ? 0.3 : -0.3)]} material={paint("steel", "#aeb4ba")} castShadow><boxGeometry args={[0.2, 0.08, 0.14]} /></mesh>
      ))}
      {/* the bridge across the top at the bow, its window band and wings */}
      <group position={[L / 2 - 1.15, H, 0]}>
        <mesh material={paint("body", "#f6f6f2")} castShadow><boxGeometry args={[0.5, 0.26, B * 0.98]} /></mesh>
        <mesh position={[0.252, 0.05, 0]}><boxGeometry args={[0.01, 0.08, B * 0.9]} /><meshStandardMaterial color="#1a2330" roughness={0.1} metalness={0.4} /></mesh>
        <mesh position={[0.1, 0.17, 0]} material={paint("steel", "#d8dadd")}><cylinderGeometry args={[0.015, 0.015, 0.22, 8]} /></mesh>
      </group>
      {/* the funnel casing aft */}
      <mesh position={[-L / 2 + 1.0, H + 0.18, 0]} material={paint("body", "#f6f6f2")} castShadow><boxGeometry args={[0.36, 0.36, 0.5]} /></mesh>
      <mesh position={[-L / 2 + 1.0, H + 0.38, 0]}><boxGeometry args={[0.37, 0.06, 0.51]} /><meshStandardMaterial color="#1f4e8c" roughness={0.5} /></mesh>
      {/* the stern ramp, folded up */}
      <mesh position={[-L / 2 - 0.02, 0.55, -0.25]} rotation-y={0.5} material={paint("steel", "#9aa1a8")}><boxGeometry args={[0.04, 0.8, 0.45]} /></mesh>
      {/* inside: car decks and cars, the double bottom's ballast tanks */}
      {see > 0.02 ? (
        <group>
          {Array.from({ length: DECKS }, (_, d) => (
            <mesh key={d} position={[-0.45, (d * H) / DECKS, 0]}><boxGeometry args={[L - 0.95, 0.015, B * 0.96]} /><meshStandardMaterial color="#6f767d" roughness={0.7} transparent opacity={cl(see)} /></mesh>
          ))}
          {cars.map((c, i) => (
            <mesh key={i} position={[c.x, c.y + 0.035, c.z]}><boxGeometry args={[0.3, 0.07, 0.15]} /><meshStandardMaterial color={c.c} roughness={0.4} metalness={0.3} transparent opacity={cl(see)} /></mesh>
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <group key={`t${i}`} position={[-L / 2 + 0.9 + i * 1.05, -D + 0.04, 0]}>
              <mesh><boxGeometry args={[0.95, D - 0.08, B * 0.9]} /><meshStandardMaterial color="#38424c" roughness={0.6} transparent opacity={0.5 * cl(see)} /></mesh>
              <mesh position={[0, -(D - 0.08) / 2 + ((D - 0.08) * cl(ballast)) / 2, 0]}>
                <boxGeometry args={[0.93, (D - 0.08) * Math.max(0.02, cl(ballast)), B * 0.88]} />
                <meshStandardMaterial color={tank} roughness={0.2} transparent opacity={0.85 * cl(see)} emissive={tank} emissiveIntensity={0.35} />
              </mesh>
            </group>
          ))}
        </group>
      ) : null}
      {/* the rescue cut on the bottom plating near the stern */}
      {hole > 0.02 ? (
        <group position={[-L / 2 + 1.6, -D - 0.006, B / 2 - 0.2]} rotation-x={Math.PI / 2}>
          <mesh material={glow(sparks > 0.5 ? "#fff2b0" : "#ff9a3c", 1.2 * cl(hole))}><torusGeometry args={[0.13, 0.012, 6, 32, Math.PI * 2 * cl(hole)]} /></mesh>
          {sparks > 0.02 ? Array.from({ length: 10 }, (_, i) => (
            <mesh key={i} position={[0.1 * Math.cos(i), 0.1 * Math.sin(i) - 0.05 * sparks * random(`${seed}s${i}`), -0.06 * sparks]} material={glow("#ffd27a", 1.5 * sparks)}>
              <sphereGeometry args={[0.008, 6, 4]} />
            </mesh>
          )) : null}
        </group>
      ) : null}
    </group>
  );
};
