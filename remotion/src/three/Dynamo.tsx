// Dynamo: the pieces of an electricity-generation story (2026-11-30, for v-20261130-22): Faraday's copper disc
// between a horseshoe magnet's poles (HorseshoeMagnet, FaradayDisc), a needle meter (Meter3D), a wall socket
// (WallSocket), a power-station generator cut open (GeneratorCut) and power lines (PowerLine). Pure functions of
// their props; no clocks or randomness.
import React from "react";
import { glow, mat } from "./Proc";
import { TECH, type V3 } from "./core";
import { BevelGeometry } from "./Bevel";

type Group = React.JSX.IntrinsicElements["group"];
const qz = (x: number, n = 10) => Math.round(Math.min(1, Math.max(0, x)) * n) / n;

export const DYNAMO = { red: "#d0312d", north: "#ff4d4d", south: "#3d8bff", copper: "#d9894f", brass: "#c9a24a", wood: "#6b4a2f" } as const;

/** A horseshoe magnet lying flat: its two pole tips at x = 0, z = ±gap/2 (y = 0), the arms running back along
 * -x to the bend. `glow` 0..1 lights the pole faces (north red, south blue). */
export const HorseshoeMagnet: React.FC<Group & { gap?: number; length?: number; thick?: number; glow?: number }> = ({ gap = 0.5, length = 1.6, thick = 0.26, glow: g = 0, ...rest }) => {
  const r = gap / 2 + thick / 2;
  const k = qz(g);
  return (
    <group {...rest}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[-length / 2 + 0.08, 0, s * r]} material={mat("glossy", DYNAMO.red)} castShadow>
            <BevelGeometry args={[length - 0.16, thick, thick]} />
          </mesh>
          <mesh position={[0.06, 0, s * r]} material={k > 0 ? glow(s > 0 ? DYNAMO.north : DYNAMO.south, Math.max(0.3, k)) : mat("brushed", "#d6dbe3")}>
            <BevelGeometry args={[0.12, thick * 1.02, thick * 1.02]} />
          </mesh>
        </group>
      ))}
      <mesh position={[-length + 0.08, 0, 0]} rotation-x={Math.PI / 2} rotation-z={Math.PI / 2} material={mat("glossy", DYNAMO.red)} castShadow>
        <torusGeometry args={[r, thick / 2, 12, 24, Math.PI]} />
      </mesh>
    </group>
  );
};

/** Faraday's disc: a copper disc of radius `r` standing upright (axle along z), its centre at (0, r + lift, 0),
 * on an axle held by two wooden posts on a base; a crank on the front end, a brass contact on the rim's lowest
 * point and one on the axle. `angle` turns it; `rim` 0..1 glows the copper; `contacts` 0..1 lights the contacts. */
export const FaradayDisc: React.FC<Group & { r?: number; lift?: number; angle?: number; rim?: number; contacts?: number }> = ({ r = 1, lift = 0.35, angle = 0, rim = 0, contacts = 0, ...g }) => {
  const cy = r + lift;
  const c = qz(contacts);
  const copper = rim > 0.05 ? mat("copper", DYNAMO.copper, { emissive: "#ff8a3d", emissiveIntensity: Math.round(rim * 10) / 10 * 0.8 }) : mat("copper", DYNAMO.copper);
  return (
    <group {...g}>
      {/* base and posts */}
      <mesh position={[0, 0.05, 0]} material={mat("clay", DYNAMO.wood)} receiveShadow castShadow><BevelGeometry args={[r * 2.6, 0.1, 0.9]} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, cy / 2 + 0.05, s * 0.32]} material={mat("clay", DYNAMO.wood)} castShadow><BevelGeometry args={[0.12, cy, 0.08]} /></mesh>
      ))}
      {/* axle */}
      <mesh position={[0, cy, 0.05]} rotation-x={Math.PI / 2} material={mat("brushed")}><cylinderGeometry args={[0.035, 0.035, 0.9, 12]} /></mesh>
      {/* the disc, turning */}
      <group position={[0, cy, 0]} rotation-z={angle}>
        <mesh rotation-x={Math.PI / 2} material={copper} castShadow><cylinderGeometry args={[r, r, 0.035, 64]} /></mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} rotation-z={(i / 8) * Math.PI * 2} position={[0, 0, 0.02]} material={mat("clay", "#8a4b25")}>
            <BevelGeometry args={[r * 1.9, 0.012, 0.004]} />
          </mesh>
        ))}
        {/* the crank: an arm and a handle on the axle's front end */}
        <mesh position={[0.18, 0, 0.45]} material={mat("brushed")}><BevelGeometry args={[0.36, 0.04, 0.04]} /></mesh>
        <mesh position={[0.34, 0, 0.55]} rotation-x={Math.PI / 2} material={mat("clay", DYNAMO.wood)}><cylinderGeometry args={[0.035, 0.035, 0.2, 10]} /></mesh>
      </group>
      {/* sliding contacts: one pressing on the rim's lowest point, one on the axle */}
      <mesh position={[0.08, lift - 0.02, 0.07]} rotation-z={0.5} material={c > 0 ? glow(TECH.amber, Math.max(0.4, c)) : mat("gold", DYNAMO.brass)}><BevelGeometry args={[0.3, 0.025, 0.05]} /></mesh>
      <mesh position={[0.12, cy - 0.06, 0.12]} rotation-z={0.6} material={c > 0 ? glow(TECH.amber, Math.max(0.4, c)) : mat("gold", DYNAMO.brass)}><BevelGeometry args={[0.28, 0.025, 0.05]} /></mesh>
    </group>
  );
};

/** A brass needle meter facing +z: a round case, a scale arc, a needle at `needle` 0..1 (0 = rest at the left). */
export const Meter3D: React.FC<Group & { needle?: number; r?: number; lit?: number }> = ({ needle = 0, r = 0.45, lit = 0, ...g }) => {
  const a = 0.9 - 1.8 * Math.min(1, Math.max(0, needle));
  return (
    <group {...g}>
      <mesh rotation-x={Math.PI / 2} material={mat("gold", DYNAMO.brass)} castShadow><cylinderGeometry args={[r, r, 0.12, 40]} /></mesh>
      <mesh position={[0, 0, 0.062]} material={mat("white", "#f3ead6")}><circleGeometry args={[r * 0.88, 40]} /></mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const t = 0.9 - (1.8 * i) / 8;
        return (
          <mesh key={i} position={[Math.sin(-t) * r * 0.7, Math.cos(t) * r * 0.7 - r * 0.25, 0.066]} rotation-z={t} material={mat("blackPlastic")}>
            <BevelGeometry args={[0.012, 0.07, 0.004]} />
          </mesh>
        );
      })}
      <group position={[0, -r * 0.25, 0.07]} rotation-z={a}>
        <mesh position={[0, r * 0.36, 0]} material={lit > 0.05 ? glow(TECH.amber, qz(0.5 + 0.5 * lit)) : mat("blackPlastic", "#202020")}><BevelGeometry args={[0.018, r * 0.72, 0.006]} /></mesh>
      </group>
      <mesh position={[0, -r * 0.25, 0.072]} material={mat("gold", DYNAMO.brass)}><circleGeometry args={[0.035, 16]} /></mesh>
    </group>
  );
};

/** A wall socket plate facing +z (two slots and an earth hole), with a plug and cord when `plug`. */
export const WallSocket: React.FC<Group & { plug?: boolean; lit?: number }> = ({ plug = true, lit = 0, ...g }) => (
  <group {...g}>
    <mesh material={mat("white", "#eef0f2", { roughness: 0.35 })} castShadow><BevelGeometry args={[0.7, 0.7, 0.06]} /></mesh>
    <mesh position={[0, 0, 0.032]} material={lit > 0.05 ? glow(TECH.amber, qz(0.3 + 0.5 * lit)) : mat("white", "#d6d9de")}><circleGeometry args={[0.24, 32]} /></mesh>
    {[-0.07, 0.07].map((x) => <mesh key={x} position={[x, 0.03, 0.034]} material={mat("blackPlastic")}><BevelGeometry args={[0.025, 0.09, 0.004]} /></mesh>)}
    <mesh position={[0, -0.09, 0.034]} material={mat("blackPlastic")}><circleGeometry args={[0.025, 12]} /></mesh>
    {plug && (
      <group position={[0, 0, 0.1]}>
        <mesh material={mat("blackPlastic", "#2a2d33")} castShadow><BevelGeometry args={[0.26, 0.3, 0.14]} /></mesh>
        <mesh position={[0, -0.35, 0.02]} material={lit > 0.05 ? glow(TECH.amber, qz(0.3 + 0.7 * lit)) : mat("blackPlastic", "#2a2d33")}><BevelGeometry args={[0.05, 0.45, 0.05]} /></mesh>
      </group>
    )}
  </group>
);

/** A power-station generator cut open, its shaft along z: a ring of `coils` copper coils (the stator) in a half
 * casing, a rotor with `poles` magnet poles (north red, south blue) turning at `angle`. `coil(i)` 0..1 lights a
 * coil; `open` 0..1 lifts the casing's top half away. */
export const GeneratorCut: React.FC<Group & { r?: number; length?: number; coils?: number; poles?: number; angle?: number; coil?: (i: number) => number; open?: number; poleGlow?: number }> = ({
  r = 2, length = 3, coils = 18, poles = 2, angle = 0, coil, open = 1, poleGlow = 0.6, ...g
}) => {
  const ri = r * 0.62;
  const caseMat = mat("brushed", "#7f8a99");
  return (
    <group {...g}>
      {/* the casing: bottom half always, top half lifting away */}
      <mesh rotation-x={Math.PI / 2} material={caseMat} castShadow receiveShadow>
        <cylinderGeometry args={[r, r, length, 48, 1, true, Math.PI / 2, Math.PI]} />
      </mesh>
      {open < 0.98 && (
        <mesh position={[0, open * r * 1.6, 0]} rotation-x={Math.PI / 2} material={caseMat} castShadow>
          <cylinderGeometry args={[r, r, length, 48, 1, true, -Math.PI / 2, Math.PI]} />
        </mesh>
      )}
      {/* stator coils round the inside */}
      {Array.from({ length: coils }, (_, i) => {
        const t = (i / coils) * Math.PI * 2;
        const k = qz(coil ? coil(i) : 0);
        return (
          <group key={i} position={[Math.cos(t) * r * 0.82, Math.sin(t) * r * 0.82, 0]} rotation-z={t}>
            <mesh material={k > 0.05 ? glow("#ffb06b", Math.max(0.35, k)) : mat("copper", DYNAMO.copper)}>
              <BevelGeometry args={[r * 0.26, r * 0.22, length * 0.92]} />
            </mesh>
          </group>
        );
      })}
      {/* rotor: a core with its poles */}
      <group rotation-z={angle}>
        <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#5b6370")}><cylinderGeometry args={[ri * 0.7, ri * 0.7, length * 0.9, 32]} /></mesh>
        {Array.from({ length: poles }, (_, i) => {
          const t = (i / poles) * Math.PI * 2;
          const n = i % 2 === 0;
          return (
            <mesh key={i} position={[Math.cos(t) * ri * 0.82, Math.sin(t) * ri * 0.82, 0]} rotation-z={t} material={glow(n ? DYNAMO.north : DYNAMO.south, qz(poleGlow))}>
              <BevelGeometry args={[ri * 0.34, ri * 0.7, length * 0.86]} />
            </mesh>
          );
        })}
      </group>
      {/* the shaft out of both ends */}
      <mesh rotation-x={Math.PI / 2} material={mat("brushed")}><cylinderGeometry args={[r * 0.08, r * 0.08, length * 2.2, 16]} /></mesh>
    </group>
  );
};

/** Power lines: pylons every `span` along x from x0 to x1, three sagging wires; `pulse(u)` 0..1 glows a wire
 * at u (0..1 along the line). */
export const PowerLine: React.FC<Group & { x0?: number; x1?: number; span?: number; h?: number; pulse?: (u: number) => number }> = ({ x0 = -20, x1 = 20, span = 8, h = 4, pulse, ...g }) => {
  const n = Math.max(1, Math.round((x1 - x0) / span));
  const pts = (z: number, y: number): V3[] => {
    const out: V3[] = [];
    for (let i = 0; i <= n * 8; i++) {
      const x = x0 + ((x1 - x0) * i) / (n * 8);
      const local = ((i % 8) / 8);
      out.push([x, y - Math.sin(Math.PI * local) * 0.5, z]);
    }
    return out;
  };
  return (
    <group {...g}>
      {Array.from({ length: n + 1 }, (_, i) => (
        <group key={i} position={[x0 + i * ((x1 - x0) / n), 0, 0]}>
          <mesh position={[0, h / 2, 0]} material={mat("brushed", "#6c7480")}><BevelGeometry args={[0.18, h, 0.18]} /></mesh>
          <mesh position={[0, h, 0]} material={mat("brushed", "#6c7480")}><BevelGeometry args={[0.1, 0.1, 1.6]} /></mesh>
        </group>
      ))}
      {[-0.7, 0, 0.7].map((z) => {
        const p = pts(z, h - 0.05);
        return p.slice(1).map((b, i) => {
          const a = p[i]!;
          const u = i / (p.length - 1);
          const k = qz(pulse ? pulse(u) : 0);
          const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
          return (
            <mesh key={`${z}-${i}`} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation-z={Math.atan2(b[1] - a[1], b[0] - a[0])}
              material={k > 0.05 ? glow(TECH.amber, Math.max(0.3, k)) : mat("blackPlastic", "#2d3138")}>
              <BevelGeometry args={[len, 0.03, 0.03]} />
            </mesh>
          );
        });
      })}
    </group>
  );
};

