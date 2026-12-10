// Airbag (2026-12-09, for v-20261209-22): a driver's airbag module in a steering wheel, cut open, and the crash that
// fires it. `SteeringWheel` (rim, three spokes, the hub with its cover that splits along a seam into two flaps; under
// the cover, seen through `ghost`, the folded bag and the round inflator with its igniter at the core and the gas it
// makes), `AirbagBag` (the filled bag in front of the hub, with two vent holes on its back that puff gas out as it goes
// soft), `CrashCar` (a car side-on with a see-through body, the crash sensor at the front and the wire to the wheel; it
// stops against a barrier and its front crumples) and `CrashBarrier`. Layout after IIHS's description: a crash sensor
// triggers an igniter, a propellant burns into gas that fills the bag through the cover's seam, and the bag vents as
// the occupant loads it. Illustrations, not to scale. No figures drawn here.
import React, { useMemo } from "react";
import * as THREE from "three";
import { TECH, type V3 } from "./core";
import { glow, mat, xray } from "./Proc";
import { punch } from "./Turbofan";
import { BevelGeometry } from "./Bevel";

type Group = React.JSX.IntrinsicElements["group"];
const c01 = (x: number) => Math.min(1, Math.max(0, x));
const qz = (x: number, n = 10) => Math.round(c01(x) * n) / n;

/** Shared layout (world units): the wheel's centre, its tilt back from upright, where the driver's head sits. */
export const BAG = {
  wheel: [0, 2.2, 0] as V3,
  tilt: -0.35,
  rimR: 1.0,
  hubR: 0.42,
  head: [0, 2.75, 2.5] as V3,
  fabric: "#e9e6df",
  gas: "#ffd7a0",
} as const;

/** The steering wheel, face toward +z (tilted back by BAG.tilt). `ghost` 0..1 turns the hub cover to glass so the
 * folded bag and the inflator show; `open` 0..1 splits the cover along its seam (two flaps swing out up and down);
 * `spark` 0..1 the igniter flash; `gas` 0..1 how much gas has formed round the inflator; `folded` 0..1 how much of
 * the folded bag is still in the hub; `seamLit` glows the seam; `f`/`hit` punch it on words. */
export const SteeringWheel: React.FC<Group & { ghost?: number; open?: number; spark?: number; gas?: number; folded?: number; seamLit?: number; f?: number; hit?: number | number[] }> = ({
  ghost = 0, open = 0, spark = 0, gas = 0, folded = 1, seamLit = 0, f = 0, hit, ...g
}) => {
  const gh = qz(ghost, 10);
  const cover = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#23262e", roughness: 0.55, transparent: true }), []);
  cover.opacity = 1 - 0.85 * gh;
  cover.depthWrite = gh < 0.5;
  const pk = 1 + 0.04 * punch(f, hit);
  const o = c01(open) * 1.9;
  const gasPts = useMemo(() => Array.from({ length: 40 }, (_, i) => {
    const a = i * 2.399, r = 0.21 + ((i * 37) % 23) / 23 * 0.17;
    return [Math.cos(a) * r, Math.sin(a) * r, -0.08 + ((i * 13) % 7) / 7 * 0.12] as V3;
  }), []);
  const ng = Math.round(40 * qz(gas, 10));
  return (
    <group {...g}>
      <group position={BAG.wheel} rotation={[BAG.tilt, 0, 0]} scale={pk}>
        {/* the column into the dash */}
        <mesh position={[0, 0, -0.6]} rotation={[Math.PI / 2, 0, 0]} material={mat("blackPlastic")}>
          <cylinderGeometry args={[0.16, 0.22, 1.0, 20]} />
        </mesh>
        <mesh material={mat("rubber", "#1c1d22")} castShadow>
          <torusGeometry args={[BAG.rimR, 0.09, 16, 64]} />
        </mesh>
        {[Math.PI / 2 + Math.PI, Math.PI * 0.15, Math.PI * 0.85].map((a, i) => (
          <mesh key={i} position={[Math.cos(a) * 0.68, Math.sin(a) * 0.68, -0.02]} rotation={[0, 0, a]} material={mat("blackPlastic", "#2a2c33")}>
            <BevelGeometry args={[0.62, 0.16, 0.08]} />
          </mesh>
        ))}
        {/* the hub's back shell */}
        <mesh position={[0, 0, -0.08]} rotation={[Math.PI / 2, 0, 0]} material={mat("blackPlastic", "#2a2c33")}>
          <cylinderGeometry args={[BAG.hubR, BAG.hubR * 0.9, 0.22, 36]} />
        </mesh>
        {gh > 0.05 && (
          <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={xray(TECH.cyan, 0.8 * gh)} userData={{ noClip: true }}>
            <cylinderGeometry args={[BAG.hubR + 0.01, BAG.hubR + 0.01, 0.2, 36, 1, true]} />
          </mesh>
        )}
        {/* the inflator: a round metal can with the igniter at its core */}
        <mesh position={[0, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]} material={mat("brushed")}>
          <cylinderGeometry args={[0.19, 0.19, 0.09, 28]} />
        </mesh>
        <mesh position={[0, 0, -0.01]} material={spark > 0.05 ? glow("#fff1b0", 0.4 + 0.6 * qz(spark)) : mat("copper")}>
          <sphereGeometry args={[0.05 + 0.04 * spark, 14, 10]} />
        </mesh>
        {ng > 0 && gasPts.slice(0, ng).map((p, i) => (
          <mesh key={i} position={p} material={glow(BAG.gas, 0.7)}>
            <sphereGeometry args={[0.022, 8, 6]} />
          </mesh>
        ))}
        {/* the folded bag: pleats on top of the inflator */}
        {folded > 0.02 && [0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0, 0.0 + i * 0.03]} scale={[1, 1, qz(folded)]} material={mat("clay", i % 2 ? "#d9d5cc" : BAG.fabric)}>
            <BevelGeometry args={[0.5 - i * 0.04, 0.34 - i * 0.03, 0.025]} />
          </mesh>
        ))}
        {/* the cover: two flaps hinged at the top and bottom, the seam across the middle */}
        <group position={[0, BAG.hubR * 0.92, 0.1]} rotation={[-o, 0, 0]}>
          <mesh position={[0, -BAG.hubR * 0.46, 0]} material={cover}>
            <BevelGeometry args={[BAG.hubR * 1.75, BAG.hubR * 0.9, 0.04]} />
          </mesh>
        </group>
        <group position={[0, -BAG.hubR * 0.92, 0.1]} rotation={[o, 0, 0]}>
          <mesh position={[0, BAG.hubR * 0.46, 0]} material={cover}>
            <BevelGeometry args={[BAG.hubR * 1.75, BAG.hubR * 0.9, 0.04]} />
          </mesh>
        </group>
        {seamLit > 0.05 && open < 0.05 && (
          <mesh position={[0, 0, 0.125]} material={glow(TECH.amber, 0.5 + 0.5 * qz(seamLit))}>
            <BevelGeometry args={[BAG.hubR * 1.7, 0.02, 0.01]} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** The filled bag in front of the wheel's hub: `fill` 0..1 grows it out of the hub, `soft` 0..1 lets it sag as the gas
 * leaves (and dents it where the head presses, `press` 0..1), `vent` 0..1 puffs gas out of the two holes on its back
 * (frame `f` drives the puffs), `ventLit` rings the holes. */
export const AirbagBag: React.FC<{ fill?: number; soft?: number; press?: number; vent?: number; ventLit?: number; f?: number }> = ({ fill = 1, soft = 0, press = 0, vent = 0, ventLit = 0, f = 0 }) => {
  const k = qz(fill, 20);
  if (k <= 0.01) return null;
  const s = 1 - 0.28 * qz(soft, 10);
  const R: V3 = [0.95 * k * s, 0.85 * k * s, 0.55 * k * (1 - 0.25 * qz(press, 10))];
  const fabric = mat("clay", BAG.fabric, { sheen: 0.6, roughness: 0.75 });
  const puffs = Array.from({ length: 10 }, (_, i) => {
    const u = ((f * 0.06 + i / 10) % 1);
    return { u, side: i % 2 ? 1 : -1 };
  });
  return (
    <group position={BAG.wheel} rotation={[BAG.tilt, 0, 0]}>
      <mesh position={[0, 0, 0.12 + R[2]]} scale={R} material={fabric} castShadow>
        <sphereGeometry args={[1, 40, 28]} />
      </mesh>
      {/* the vent holes on the bag's back, left and right of the hub */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * R[0] * 0.62, 0.15 * k, 0.12 + R[2] * 0.35]} rotation={[0, sd * 1.0, 0]}>
          <mesh material={ventLit > 0.05 ? glow(TECH.amber, 0.5 + 0.5 * qz(ventLit)) : mat("glossy", "#3a3a40")}>
            <torusGeometry args={[0.07 * k, 0.018, 8, 24]} />
          </mesh>
        </group>
      ))}
      {vent > 0.02 && puffs.map((p, i) => (
        <mesh key={i} position={[p.side * (R[0] * 0.62 + 0.15 + p.u * 0.9), 0.15 * k + p.u * 0.2, 0.12 + R[2] * 0.35 - p.u * 0.4]}
          material={glow(BAG.gas, Math.round(0.6 * (1 - p.u) * qz(vent) * 10) / 10 + 0.01)}>
          <sphereGeometry args={[0.04 + p.u * 0.09, 10, 8]} />
        </mesh>
      ))}
    </group>
  );
};

/** A concrete crash barrier at x = `at` (the car drives toward +x into it). */
export const CrashBarrier: React.FC<{ at?: number }> = ({ at = 2.6 }) => (
  <group>
    <mesh position={[at + 0.5, 0.75, 0]} material={mat("clay", "#9a9890")} castShadow receiveShadow>
      <BevelGeometry args={[1, 1.5, 3]} />
    </mesh>
    {[-0.9, 0, 0.9].map((z) => (
      <mesh key={z} position={[at - 0.005, 0.75, z]} material={mat("clay", "#f2c230")}>
        <BevelGeometry args={[0.01, 1.3, 0.35]} />
      </mesh>
    ))}
  </group>
);

/** A car side-on, nose toward +x, its nose at x = `x`; `crush` 0..1 shortens the crumple zone, `ghost` 0..1 turns the
 * body to an x-ray shell so the crash sensor (at the front), the wire and the steering wheel show; `sensorLit` and
 * `wire` 0..1 light them (the wire draws from the sensor back to the wheel). */
export const CrashCar: React.FC<{ x?: number; crush?: number; ghost?: number; sensorLit?: number; wire?: number; color?: string; f?: number; hit?: number | number[] }> = ({
  x = 0, crush = 0, ghost = 0, sensorLit = 0, wire = 0, color = "#c8402f", f = 0, hit,
}) => {
  const pk = 1 + 0.03 * punch(f, hit);
  const gh = qz(ghost, 10);
  const paint = useMemo(() => new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1, transparent: true }), [color]);
  paint.opacity = 1 - 0.55 * gh;
  paint.depthWrite = gh < 0.5;
  const cr = 0.55 * qz(crush, 10);
  const L = 4.2;
  const nose = x;
  const sensorP: V3 = [nose - 0.35 - cr, 0.55, 0];
  const wheelP: V3 = [nose - 2.15, 1.05, -0.35];
  const wk = qz(wire, 12);
  const wirePts: V3[] = [sensorP, [nose - 0.9 - cr, 0.45, 0], [nose - 1.7, 0.7, -0.3], wheelP];
  const curve = useMemo(() => new THREE.CatmullRomCurve3(wirePts.map((p) => new THREE.Vector3(...p))), [x, cr]);
  return (
    <group scale={[1, pk, 1]}>
      {/* body: the long lower hull (its front shortened by the crush) and the cabin */}
      <mesh position={[nose - (L - cr) / 2 - cr * 0, 0.62, 0]} scale={[1, 1, 1]} material={paint} castShadow={gh < 0.5}>
        <BevelGeometry args={[L - cr, 0.7, 1.7]} />
      </mesh>
      <mesh position={[nose - 2.4, 1.25, 0]} material={paint}>
        <BevelGeometry args={[1.9, 0.6, 1.55]} />
      </mesh>
      <mesh position={[nose - 1.55, 1.25, 0]} rotation={[0, 0, 0.6]} material={mat("glass", "#9fd6ff", { opacity: 0.4 })}>
        <BevelGeometry args={[0.5, 0.05, 1.45]} />
      </mesh>
      {gh > 0.05 && (
        <mesh position={[nose - (L - cr) / 2, 0.85, 0]} material={xray(TECH.cyan, 0.6 * gh)} userData={{ noClip: true }}>
          <boxGeometry args={[L - cr + 0.02, 1.2, 1.72]} />
        </mesh>
      )}
      {cr > 0.02 && (
        <mesh position={[nose - 0.05, 0.62, 0]} rotation={[0, 0, 0.25]} material={mat("clay", "#7d2a20")}>
          <BevelGeometry args={[0.12, 0.6, 1.6]} />
        </mesh>
      )}
      {[nose - 0.9 - cr * 0.6, nose - 3.3].map((wx, i) => [-0.85, 0.85].map((z) => (
        <mesh key={`${i}${z}`} position={[wx, 0.34, z]} rotation={[Math.PI / 2, 0, 0]} material={mat("rubber")}>
          <cylinderGeometry args={[0.34, 0.34, 0.24, 24]} />
        </mesh>
      )))}
      {/* the crash sensor and the wire to the wheel */}
      <mesh position={sensorP} material={sensorLit > 0.05 ? glow(TECH.amber, 0.5 + 0.5 * qz(sensorLit)) : mat("pcb")}>
        <BevelGeometry args={[0.16, 0.12, 0.2]} />
      </mesh>
      {wk > 0.01 && (
        <mesh material={glow(TECH.amber, 0.9)}>
          <tubeGeometry args={[curve, Math.max(2, Math.round(30 * wk)), 0.025, 6, false]} />
        </mesh>
      )}
      <group position={wheelP} rotation={[0, Math.PI / 2, 0]} scale={0.3}>
        <mesh material={mat("rubber", "#1c1d22")}><torusGeometry args={[1, 0.12, 10, 32]} /></mesh>
        <mesh material={wk >= 1 ? glow(TECH.amber, 0.8) : mat("blackPlastic")}><cylinderGeometry args={[0.42, 0.42, 0.2, 20]} /></mesh>
      </group>
    </group>
  );
};

/** The road under the crash: a dark strip with lane dashes. */
export const TestTrack: React.FC = () => (
  <group>
    <mesh position={[0, -0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat("clay", "#2a2c31")} receiveShadow>
      <planeGeometry args={[40, 8]} />
    </mesh>
    {Array.from({ length: 12 }, (_, i) => (
      <mesh key={i} position={[-14 + i * 2.4, 0.002, 1.6]} rotation={[-Math.PI / 2, 0, 0]} material={mat("clay", "#d8d3c2")}>
        <planeGeometry args={[1.2, 0.12]} />
      </mesh>
    ))}
  </group>
);
