// PlaneToilet (2026-12-10, for the airliner vacuum-toilet Short): a stainless airliner toilet bowl with its flush
// valve at the bottom, the rinse ring, the flush button on the wall panel, the vacuum pipe that runs back along the
// floor to the holding tank, the tank in the rear with its vent line out through the skin, a side cutaway of the
// airliner (cabin floor, windows, lavatory, rear hold), arrows of air going out the vent and a lavatory service
// truck. Layout follows the descriptions of airliner vacuum toilets (Gizmodo; James Kemper's 1975 patent): the
// flush opens a valve at the bottom of the bowl and the lower pressure in the pipe pulls the contents back to a
// holding tank; at altitude the difference with the outside air does it, near the ground a vacuum blower does.
// Illustrations, not to scale. No figures drawn here.
import React from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { BevelGeometry } from "./Bevel";
import { punch } from "./Turbofan";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;

/** Shared layout of the cutaway airliner (nose toward -x, floor at y = 0). */
export const LAV = {
  len: 16,
  r: 1.9,
  floorY: 0,
  /** the toilet's place on the cabin floor */
  toilet: [-3.2, 0, 0.2] as V3,
  /** the holding tank in the rear, under the floor */
  tank: [5.0, -0.42, 0] as V3,
  tankR: 0.3,
  tankLen: 1.0,
  /** where the vent leaves the skin (the belly, behind the tank) */
  vent: [6.0, -0.78, 0] as V3,
  steel: "#c8ced6",
  skin: "#e9edf2",
  water: "#7fd3ff",
  waste: "#8a6a3c",
} as const;

/** The pipe's path from the bowl's outlet down under the floor and back to the tank. */
export const PIPE: V3[] = [
  [LAV.toilet[0], LAV.floorY + 0.12, LAV.toilet[2]],
  [LAV.toilet[0], LAV.floorY - 0.2, LAV.toilet[2]],
  [LAV.toilet[0] + 0.5, LAV.floorY - 0.3, 0],
  [LAV.tank[0] - 1.4, LAV.floorY - 0.3, 0],
  [LAV.tank[0] - LAV.tankLen / 2 - 0.25, LAV.tank[1] + 0.12, 0],
];

/** A point along the pipe for u 0..1 (straight segments, by length). */
export function pipeAt(u: number, path: V3[] = PIPE): V3 {
  const seg = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i]![0], p[1] - path[i]![1], p[2] - path[i]![2]));
  const total = seg.reduce((a, b) => a + b, 0);
  let d = c01(u) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]! || i === seg.length - 1) {
      const k = seg[i]! > 0 ? Math.min(1, d / seg[i]!) : 0;
      const a = path[i]!, b = path[i + 1]!;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    }
    d -= seg[i]!;
  }
  return path[path.length - 1]!;
}

/** The vacuum toilet at its own origin (floor at y = 0, user side toward +z): a steel bowl on a shroud, a lid, the
 * valve disc in the outlet (`valve` 0..1 swings it open), the rinse ring spraying (`rinse` 0..1), the contents
 * (`waste` 0..1: 0 in the bowl, 1 gone down the outlet), and the bowl see-through with `ghost`. */
export const VacuumToilet: React.FC<Group & { valve?: number; rinse?: number; waste?: number; ghost?: number; lid?: number; f?: number; hit?: number | number[]; valveLit?: number }> = ({
  valve = 0, rinse = 0, waste = 0, ghost = 0, lid = 1, f = 0, hit, valveLit = 0, ...g
}) => {
  const k = punch(f, hit);
  const bowlGeo = React.useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      pts.push(new THREE.Vector2(0.12 + 0.36 * Math.sin(t * Math.PI / 2) ** 0.8, 0.12 + 0.48 * t));
    }
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const gh = qz(ghost, 6);
  const steel = gh > 0.05 ? xray(TECH.cyan, 0.4 + 0.4 * (1 - gh)) : mat("brushed", LAV.steel);
  const shroud = gh > 0.05 ? xray("#9fb6d0", 0.3) : mat("glossy", "#dfe3e9");
  const vl = qz(valveLit, 5);
  const w = c01(waste);
  return (
    <group {...g}>
      <group scale={1 + 0.02 * k}>
        {/* the shroud (the box the bowl sits on) */}
        <mesh position={[0, 0.3, -0.05]} material={shroud} castShadow receiveShadow>
          <BevelGeometry args={[0.8, 0.6, 0.75]} />
        </mesh>
        <mesh position={[0, 0.0, 0]} material={steel} castShadow>
          <primitive object={bowlGeo} attach="geometry" />
        </mesh>
        {/* the seat ring and the lid, hinged at the back */}
        <mesh position={[0, 0.62, 0]} rotation-x={Math.PI / 2} material={mat("glossy", "#f4f5f7")}>
          <torusGeometry args={[0.42, 0.045, 12, 40]} />
        </mesh>
        <group position={[0, 0.66, -0.42]} rotation-x={-1.45 * c01(lid)}>
          <mesh position={[0, 0, 0.42]} rotation-x={Math.PI / 2} material={mat("glossy", "#f4f5f7")}>
            <cylinderGeometry args={[0.44, 0.44, 0.04, 40]} />
          </mesh>
        </group>
        {/* the outlet and its valve disc at the bottom of the bowl */}
        <mesh position={[0, 0.06, 0]} material={mat("brushed", "#8c949e")}>
          <cylinderGeometry args={[0.13, 0.13, 0.12, 24]} />
        </mesh>
        <group position={[0.11, 0.13, 0]} rotation-z={1.3 * c01(valve)}>
          <mesh position={[-0.11, 0, 0]} material={vl > 0 ? glow(TECH.amber, Math.max(0.5, vl)) : mat("brushed", "#6b737d")}>
            <cylinderGeometry args={[0.11, 0.11, 0.025, 24]} />
          </mesh>
        </group>
        {/* the contents, sliding down to the outlet */}
        {w < 0.98 && (
          <mesh position={[0, 0.22 - 0.28 * w, 0]} scale={[1 - 0.6 * w, 0.6, 1 - 0.6 * w]} material={mat("clay", LAV.waste)}>
            <sphereGeometry args={[0.12, 16, 12]} />
          </mesh>
        )}
        {/* the rinse ring's spray: drops running down the bowl from the rim */}
        {rinse > 0.02 && Array.from({ length: 18 }, (_, i) => {
          const a = (i / 18) * Math.PI * 2;
          const d = (rinse * 1.6 + i * 0.13) % 1;
          const r = 0.4 - 0.26 * d;
          return (
            <mesh key={i} position={[Math.cos(a) * r, 0.58 - 0.42 * d, Math.sin(a) * r]} material={glow(LAV.water, 0.7)}>
              <sphereGeometry args={[0.022, 8, 6]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

/** The flush button on a wall panel (a steel plate with a round button pressed in by `press` 0..1, lit by `lit`). */
export const FlushPanel: React.FC<Group & { press?: number; lit?: number }> = ({ press = 0, lit = 0, ...g }) => (
  <group {...g}>
    <mesh material={mat("brushed", LAV.steel)} castShadow>
      <BevelGeometry args={[0.5, 0.36, 0.04]} />
    </mesh>
    <mesh position={[0, 0, 0.04 - 0.03 * c01(press)]} rotation-x={Math.PI / 2} material={lit > 0.05 ? glow(TECH.cyan, Math.max(0.5, lit)) : mat("glossy", "#2a62c9")}>
      <cylinderGeometry args={[0.1, 0.1, 0.05, 28]} />
    </mesh>
  </group>
);

/** A tube along a path of points (radius `r`), with an optional glowing slug at `slug` 0..1 and arrows flowing when
 * `flow` > 0 (`t` moves them). `ghost` makes the tube glass. */
export const VacuumPipe: React.FC<Group & { path?: V3[]; r?: number; slug?: number; flow?: number; t?: number; ghost?: number; lit?: number }> = ({
  path = PIPE, r = 0.07, slug = -1, flow = 0, t = 0, ghost = 0, lit = 0, ...g
}) => {
  const geo = React.useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.05), 160, r, 12, false), [path, r]);
  const l = qz(lit, 5);
  const m = l > 0 ? glow(TECH.cyan, Math.max(0.25, 0.5 * l)) : ghost > 0.3 ? xray("#9fd8ff", 0.6) : mat("brushed", "#9aa2ad");
  return (
    <group {...g}>
      <mesh geometry={geo} material={m} castShadow />
      {slug >= 0 && slug <= 1 && (
        <mesh position={pipeAt(slug, path)} material={glow(TECH.amber, 0.9)}>
          <sphereGeometry args={[r * 1.7, 14, 10]} />
        </mesh>
      )}
      {flow > 0.02 && Array.from({ length: 8 }, (_, i) => {
        const u = ((t / 40 + i / 8) % 1);
        return (
          <mesh key={i} position={pipeAt(u, path)} material={glow(TECH.cyan, 0.8 * flow)}>
            <sphereGeometry args={[r * 0.6, 10, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** The holding tank (a capsule tank along x with straps, a level `fill` 0..1 seen through `ghost`). */
export const HoldingTank: React.FC<Group & { fill?: number; ghost?: number; lit?: number }> = ({ fill = 0.3, ghost = 0.6, lit = 0, ...g }) => {
  const l = qz(lit, 5);
  const shell = ghost > 0.05 ? mat("glass", l > 0 ? "#ffd59a" : "#cfe0f0", { transparent: true, opacity: 0.4 }) : mat("brushed", "#aab2bc");
  const fl = c01(fill);
  return (
    <group {...g}>
      <mesh rotation-z={Math.PI / 2} material={shell} castShadow>
        <capsuleGeometry args={[LAV.tankR, LAV.tankLen, 10, 28]} />
      </mesh>
      {fl > 0.02 && (
        <mesh position={[0, -LAV.tankR + LAV.tankR * fl, 0]} rotation-z={Math.PI / 2} material={mat("clay", "#5f7f9a")}>
          <cylinderGeometry args={[LAV.tankR * 0.95 * Math.sqrt(Math.max(0.05, fl * (2 - fl))), LAV.tankR * 0.95 * Math.sqrt(Math.max(0.05, fl * (2 - fl))), LAV.tankLen * 0.98, 24]} />
        </mesh>
      )}
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation-y={Math.PI / 2} material={mat("brushed", "#59616b")}>
          <torusGeometry args={[LAV.tankR + 0.02, 0.03, 8, 32]} />
        </mesh>
      ))}
    </group>
  );
};

/** The airliner cut open along its side (nose toward -x): the skin's far half and belly, the cabin floor, windows,
 * the tail cone; `ghost` turns the near skin to glass (0 = solid white near side). */
export const AirlinerCut: React.FC<Group & { ghost?: number; lights?: number; floorGhost?: number }> = ({ ghost = 1, lights = 0.6, floorGhost = 0, ...g }) => {
  const L = LAV.len, R = LAV.r;
  const skin = mat("glossy", LAV.skin);
  const gh = qz(ghost, 6);
  const near = gh > 0.05 ? xray("#bcd4ff", 0.18 + 0.3 * (1 - gh)) : skin;
  const inner = React.useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a5361", side: THREE.BackSide, roughness: 0.7 }), []);
  return (
    <group {...g}>
      {/* the far half of the fuselage, open toward the camera */}
      <mesh position={[0, R * 0.55, 0]} rotation-z={Math.PI / 2} material={inner}>
        <cylinderGeometry args={[R, R, L, 40, 1, true, Math.PI, Math.PI]} />
      </mesh>
      {gh < 0.99 && <mesh position={[0, R * 0.55, 0]} rotation-z={Math.PI / 2} material={near}>
        <cylinderGeometry args={[R + 0.02, R + 0.02, L, 40, 1, true, 0, Math.PI]} />
      </mesh>}
      {/* nose and tail cones */}
      <mesh position={[-L / 2 - 1.2, R * 0.55, 0]} rotation-z={Math.PI / 2} material={near}>
        <coneGeometry args={[R, 2.4, 40, 1, true]} />
      </mesh>
      <mesh position={[L / 2 + 1.6, R * 0.55 + 0.4, 0]} rotation-z={-Math.PI / 2 + 0.12} material={near}>
        <coneGeometry args={[R, 3.2, 40, 1, true]} />
      </mesh>
      {/* the tail fin */}
      <mesh position={[L / 2 + 1.6, R * 0.55 + 2.4, 0]} rotation-z={-0.45} material={skin}>
        <BevelGeometry args={[1.4, 2.4, 0.12]} />
      </mesh>
      {/* the cabin floor */}
      <mesh position={[0, LAV.floorY - 0.05, 0]} material={floorGhost > 0.3 ? xray("#9fb6d0", 0.35) : mat("glossy", "#3b4250")} receiveShadow>
        <BevelGeometry args={[L, 0.1, R * 1.7]} />
      </mesh>
      {/* the windows down the far wall */}
      {Array.from({ length: 18 }, (_, i) => (
        <mesh key={i} position={[-L / 2 + 0.6 + i * 0.85, R * 0.75, -R * 0.93]} material={glow("#ffe7b0", 0.35 * lights)}>
          <BevelGeometry args={[0.28, 0.4, 0.02]} />
        </mesh>
      ))}
      {/* seats: rows of seats (cushion, back, headrest) along the floor */}
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[-1.6 + i * 0.85, 0, 0]}>
          {[-0.75, 0, 0.75].map((z) => (
            <group key={z} position={[0, 0, z]}>
              <mesh position={[0.05, 0.3, 0]} material={mat("glossy", "#2a4f8f")}><BevelGeometry args={[0.42, 0.12, 0.5]} /></mesh>
              <mesh position={[0.24, 0.68, 0]} rotation-z={-0.12} material={mat("glossy", "#2a4f8f")}><BevelGeometry args={[0.1, 0.75, 0.5]} /></mesh>
              <mesh position={[0.29, 1.08, 0]} rotation-z={-0.12} material={mat("glossy", "#e9edf2")}><BevelGeometry args={[0.11, 0.16, 0.36]} /></mesh>
              <mesh position={[0.05, 0.12, 0]} material={mat("brushed", "#7d8590")}><BevelGeometry args={[0.06, 0.24, 0.06]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      {/* the lavatory walls around the toilet */}
      <mesh position={[LAV.toilet[0] - 0.75, 1.1, 0]} material={mat("glossy", "#e7e9ee")}>
        <BevelGeometry args={[0.06, 2.2, 1.6]} />
      </mesh>
      <mesh position={[LAV.toilet[0], 1.1, -0.82]} material={mat("glossy", "#cfd5de")}>
        <BevelGeometry args={[1.5, 2.2, 0.06]} />
      </mesh>
    </group>
  );
};

/** Air leaving through the vent: arrows streaming out and back from `at` along `dir`, `k` 0..1 strength, `t` frame. */
export const VentFlow: React.FC<{ at: V3; dir?: V3; k?: number; t?: number; n?: number; color?: string }> = ({ at, dir = [0.6, -1, 0], k = 1, t = 0, n = 10, color = TECH.cyan }) => {
  if (k <= 0.02) return null;
  const l = Math.hypot(...dir);
  const d: V3 = [dir[0] / l, dir[1] / l, dir[2] / l];
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = ((t / 30 + i / n) % 1);
        const s = 1.6 * u;
        return (
          <mesh key={i} position={[at[0] + d[0] * s + 0.15 * Math.sin(i * 2.1), at[1] + d[1] * s, at[2] + d[2] * s + 0.15 * Math.cos(i * 1.7)]} material={glow(color, 0.8 * k * (1 - u))}>
            <sphereGeometry args={[0.05, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A lavatory service truck (cab, tank on the back, a hose reaching up by `hose` 0..1 to `to`), nose toward -x. */
export const ServiceTruck: React.FC<Group & { hose?: number; to?: V3 }> = ({ hose = 0, to, ...g }) => (
  <group {...g}>
    <mesh position={[-1.0, 0.65, 0]} material={mat("glossy", "#f2f3f5")} castShadow>
      <BevelGeometry args={[0.9, 1.0, 1.1]} />
    </mesh>
    <mesh position={[-1.4, 0.8, 0]} material={glow("#9fd8ff", 0.25)}>
      <BevelGeometry args={[0.05, 0.45, 0.95]} />
    </mesh>
    <mesh position={[0.4, 0.75, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#b9c0ca")} castShadow>
      <capsuleGeometry args={[0.5, 1.2, 8, 24]} />
    </mesh>
    <mesh position={[0, 0.15, 0]} material={mat("glossy", "#30343c")}>
      <BevelGeometry args={[2.6, 0.2, 1.0]} />
    </mesh>
    {[-1.0, 0.2, 0.9].map((x) => (
      <mesh key={x} position={[x, 0.1, 0.55]} rotation-x={Math.PI / 2} material={mat("rubber")}>
        <cylinderGeometry args={[0.22, 0.22, 0.16, 20]} />
      </mesh>
    ))}
    {hose > 0.02 && to && (
      <mesh position={[0.9 + (to[0] - 0.9) * 0.5 * hose, 1.0 + (to[1] - 1.0) * 0.5 * hose, (to[2]) * 0.5 * hose]}
        rotation-z={Math.atan2(to[1] - 1.0, to[0] - 0.9) - Math.PI / 2}
        material={mat("rubber", "#1d1f24")}>
        <cylinderGeometry args={[0.07, 0.07, Math.hypot(to[0] - 0.9, to[1] - 1.0, to[2]) * hose, 12]} />
      </mesh>
    )}
  </group>
);

/** The vent line from the tank's back up... down through the belly skin (a short tube), lit by `lit`. */
export const VentLine: React.FC<{ lit?: number }> = ({ lit = 0 }) => (
  <VacuumPipe path={[[LAV.tank[0] + LAV.tankLen / 2 + 0.2, LAV.tank[1], 0], [LAV.vent[0] - 0.2, LAV.tank[1] - 0.1, 0], LAV.vent]} r={0.05} lit={lit} />
);

/** A sea of clouds below a plane: soft white puffs at height `y`, drifting toward +x with `t` (frames). */
export const CloudSea: React.FC<{ y?: number; t?: number; n?: number; spread?: number; seed?: number }> = ({ y = -3, t = 0, n = 46, spread = 30, seed = 3 }) => {
  const m = mat("clay", "#eef3fb");
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const a = Math.sin(i * 12.9898 + seed) * 43758.5453;
        const r1 = a - Math.floor(a);
        const b = Math.sin(i * 78.233 + seed) * 12345.678;
        const r2 = b - Math.floor(b);
        const x = ((r1 * spread + t * 0.04) % spread) - spread / 2;
        const z = -8 + r2 * 10;
        const s = 0.9 + 1.4 * ((r1 + r2) % 1);
        return (
          <mesh key={i} position={[x, y + 0.3 * Math.sin(i), z]} scale={[s * 1.6, s * 0.6, s]} material={m}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A vacuum blower (a round fan housing with an outlet stub and a motor), `spin` turns its blades, `lit` glows it. */
export const VacuumBlower: React.FC<Group & { spin?: number; lit?: number }> = ({ spin = 0, lit = 0, ...g }) => {
  const l = qz(lit, 5);
  return (
    <group {...g}>
      <mesh rotation-x={Math.PI / 2} material={l > 0 ? xray(TECH.cyan, 0.7) : mat("brushed", "#9aa2ad")} castShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.18, 32]} />
      </mesh>
      <group rotation-z={spin} position={[0, 0, 0.02]}>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} rotation-z={(i / 8) * Math.PI * 2} position={[0, 0, 0]} material={l > 0 ? glow(TECH.cyan, 0.8) : mat("brushed", "#d0d6de")}>
            <BevelGeometry args={[0.04, 0.42, 0.06]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0, -0.22]} rotation-x={Math.PI / 2} material={mat("brushed", "#6d7580")}>
        <cylinderGeometry args={[0.16, 0.16, 0.28, 24]} />
      </mesh>
      <mesh position={[0.32, 0.1, 0]} rotation-z={Math.PI / 2} material={mat("brushed", "#8c949e")}>
        <cylinderGeometry args={[0.07, 0.07, 0.25, 16]} />
      </mesh>
    </group>
  );
};

/** Air shown as round dots in a box (centre `at`, size `size`): `n` dots (more = denser air), drifting with `t`,
 * all pushed toward `push` by `k` 0..1. */
export const AirDots: React.FC<{ at: V3; size: V3; n: number; t?: number; k?: number; push?: V3; color?: string; r?: number }> = ({ at, size, n, t = 0, k = 0, push = [0, -1, 0], color = "#bfe6ff", r = 0.035 }) => {
  const m = glow(color, 0.75);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const fx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
        const fy = ((Math.sin(i * 78.233) * 12345.678) % 1 + 1) % 1;
        const fz = ((Math.sin(i * 39.425) * 24634.6345) % 1 + 1) % 1;
        const w = 0.05 * Math.sin(t / 9 + i);
        return (
          <mesh key={i} position={[at[0] + (fx - 0.5) * size[0] + push[0] * k + w, at[1] + (fy - 0.5) * size[1] + push[1] * k, at[2] + (fz - 0.5) * size[2] + push[2] * k]} material={m}>
            <sphereGeometry args={[r, 8, 6]} />
          </mesh>
        );
      })}
    </group>
  );
};

/** A paper delivery tag on a string (card with a punched hole), `swing` angle. */
export const DeliveryTag: React.FC<Group & { swing?: number }> = ({ swing = 0, ...g }) => (
  <group {...g}>
    <group rotation-z={swing}>
      <mesh position={[0, -0.25, 0]} material={mat("rubber", "#2a2d33")}>
        <cylinderGeometry args={[0.008, 0.008, 0.5, 6]} />
      </mesh>
      <mesh position={[0, -0.85, 0]} material={mat("clay", "#e8d9b5")} castShadow>
        <BevelGeometry args={[0.9, 0.6, 0.02]} />
      </mesh>
    </group>
  </group>
);

/** The airliner seen from outside, solid (nose toward -x, same layout as AirlinerCut): a white fuselage with a row of
 * windows and a blue cheatline, nose and tail cones, the fin and tailplanes, swept wings with two engines. `see` 0..1
 * turns the skin to glass so the parts inside (drawn by the caller) show through. */
export const AirlinerBody: React.FC<Group & { see?: number }> = ({ see = 0, ...g }) => {
  const L = LAV.len, R = LAV.r, cy = R * 0.55;
  const sv = qz(see, 5);
  const skin = sv > 0.05 ? xray("#cfe3ff", 0.3 + 0.4 * (1 - sv)) : mat("glossy", LAV.skin);
  const wing = mat("glossy", "#d9dee6");
  return (
    <group {...g}>
      <mesh position={[0, cy, 0]} rotation-z={Math.PI / 2} material={skin}>
        <cylinderGeometry args={[R, R, L, 48]} />
      </mesh>
      <mesh position={[-L / 2 - 1.2, cy, 0]} rotation-z={Math.PI / 2} material={skin}>
        <sphereGeometry args={[R, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[L / 2 + 1.6, cy + 0.4, 0]} rotation-z={-Math.PI / 2 + 0.12} material={skin}>
        <coneGeometry args={[R, 3.2, 40]} />
      </mesh>
      {sv < 0.5 && Array.from({ length: 26 }, (_, i) => (
        <mesh key={i} position={[-L / 2 + 0.4 + i * 0.6, cy + 0.45, R * 0.985]} material={mat("glossy", "#1d2430")}>
          <BevelGeometry args={[0.2, 0.28, 0.04]} />
        </mesh>
      ))}
      {sv < 0.5 && (
        <mesh position={[0, cy - 0.15, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#2a5bd7")}>
          <cylinderGeometry args={[R + 0.01, R + 0.01, L, 48, 1, true, Math.PI * 0.25, Math.PI * 0.12]} />
        </mesh>
      )}
      {/* fin and tailplanes */}
      <mesh position={[L / 2 + 1.4, cy + R + 1.2, 0]} rotation-z={-0.5} material={mat("glossy", "#2a5bd7")}>
        <BevelGeometry args={[1.6, 2.6, 0.14]} />
      </mesh>
      <mesh position={[L / 2 + 1.6, cy + 0.4, 0]} material={wing}>
        <BevelGeometry args={[1.2, 0.1, 5.0]} />
      </mesh>
      {/* wings and engines */}
      {[-1, 1].map((s2) => (
        <group key={s2}>
          <mesh position={[0.6, cy - R * 0.55, s2 * 4.2]} rotation-y={s2 * 0.45} material={wing} castShadow>
            <BevelGeometry args={[2.0, 0.16, 7.0]} />
          </mesh>
          <mesh position={[-0.6, cy - R * 0.55 - 0.45, s2 * 3.0]} rotation-z={Math.PI / 2} material={mat("brushed", "#c3c8d0")}>
            <cylinderGeometry args={[0.45, 0.4, 1.6, 28]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
