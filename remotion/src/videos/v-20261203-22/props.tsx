// Shared bits for v-20261203-22 (how Marconi's 1901 signal crossed the Atlantic): backdrops, an eased cue, the globe
// turned so the North Atlantic faces the camera, and the two stations on it.
import React from "react";
import { Easing } from "remotion";
import { cue, Globe, onSphere, type V3 } from "../../three/index";

export const SPACE = { top: "#050a1c", bottom: "#010208", glow: "rgba(80,140,255,0.12)" };
export const STORM = { top: "#5d6c82", bottom: "#1a222e", glow: "rgba(200,215,235,0.18)" };
export const LAMP = { top: "#2a2016", bottom: "#070504", glow: "rgba(255,190,110,0.18)" };
export const DUSK = { top: "#3a2a44", bottom: "#0a0810", glow: "rgba(255,150,90,0.2)" };
export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);
export const R = 3;
/** the globe turns so this longitude faces the camera (+z) */
export const MID_LON = -29;
export const at = (lat: number, lon: number, r = R): V3 => onSphere(r, lat, lon - MID_LON);
export const POLDHU = at(50.03, -5.26);
export const SIGNAL_HILL = at(47.57, -52.68);
/** the outward normal at a point on the globe */
export const up = (p: V3): V3 => { const l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l]; };

/** The globe with the Atlantic facing +z (the land table is in true longitudes, so the group is turned). */
export const AtlanticGlobe: React.FC<{ lit?: number }> = ({ lit = 0 }) => (
  <group rotation-y={(MID_LON * Math.PI) / 180 * -1}>
    <Globe r={R} lit={lit} />
  </group>
);

/** A small station marker standing on the globe at p: a post and a glowing cap. */
export const Pin: React.FC<{ p: V3; color: string; on: number; h?: number }> = ({ p, color, on, h = 0.22 }) => {
  const n = up(p);
  return (
    <group>
      <mesh position={[p[0] + n[0] * h / 2, p[1] + n[1] * h / 2, p[2] + n[2] * h / 2]}>
        <sphereGeometry args={[0.035 + 0.04 * on, 12, 10]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
};

export default { SPACE, STORM, LAMP, DUSK, R };

/** Plank lines on a wall of w × h (world units), facing +z: dark seams so a wall never reads as an empty slab. */
export const Planks: React.FC<{ w: number; h: number; position?: V3; n?: number }> = ({ w, h, position = [0, 0, 0], n = 10 }) => (
  <group position={position}>
    {Array.from({ length: n }, (_, i) => (
      <mesh key={i} position={[0, -h / 2 + ((i + 1) * h) / (n + 1), 0]}>
        <boxGeometry args={[w, 0.025, 0.01]} />
        <meshStandardMaterial color="#2a1a10" roughness={1} />
      </mesh>
    ))}
  </group>
);
