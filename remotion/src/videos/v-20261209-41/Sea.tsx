// Sea (3D, dusk): the Pacific off Anacapa Island where the jet went down; rings spreading on the water, a piece of the
// navy fin afloat under a searchlight, search boats sweeping their lamps, the toll on a plate. No people in the water,
// nothing graphic. Mode payoff only.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, DisasterStage, Focus, glow, Ocean, oceanHeight, Ship, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, moments, Over, Readout, RED } from "./ui";

type Pose = { pos: V3; look: V3; fov: number };
const WIDE: Pose = { pos: [0, 3.2, 14], look: [0, 0, -2], fov: 48 };
const MED: Pose = { pos: [1.2, 1.6, 6.5], look: [0, 0.1, 0], fov: 46 };
const MED2: Pose = { pos: [-1.0, 1.5, 6.0], look: [0.2, 0.1, -0.5], fov: 46 };
const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

/** A searchlight beam from a boat's bridge, swinging by `ang`. */
const Beam: React.FC<{ at: V3; ang: number; k: number }> = ({ at, ang, k: o }) => (
  <group position={at} rotation-y={ang}>
    <mesh position={[1.6, -0.35, 0]} rotation-z={Math.PI / 2 + 0.22}>
      <coneGeometry args={[0.45, 3.2, 20, 1, true]} />
      <meshBasicMaterial color="#fff3c8" transparent opacity={0.16 * o} depthWrite={false} side={2} />
    </mesh>
    <mesh material={glow("#fff6d8", 1.4 * o)}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
  </group>
);

const Sea: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);
  const keys = [k(WIDE, 0), k(WIDE, Math.min(e("hold"), 40) - 3), k(MED, Math.min(e("hold"), 40) + 12), k(MED, e("people") - 3), k(MED2, e("people") + 16), k(MED2, end + 10)];
  const rings = cue(t, e("Nothing"), 4);
  const fin = cue(t, e("tail"), 10);
  const lamps = cue(t, e("people") - 4, 8);
  const sweep = Math.sin(t / 18) * 0.5 * (1 - cue(t, e("killed"), 10));
  const finY = oceanHeight(0.4, 0.3, t, { amp: 0.08 }) + 0.02;
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.6} shadowBox={10} light={0.7}
      backdrop={{ top: "#1b2440", bottom: "#d98a5a" }} fog={{ color: "#4a4f6a", near: 10, far: 45 }} vignette={0.5} bloom={0.8}
      overlay={
        <Over t={t}>
          <Chip t={t} at={-60} text="OFF ANACAPA ISLAND · DUSK" top={300} size={44} />
          <Chip t={t} at={e("hold")} text="NO BACKUP" top={395} size={56} color={RED} border={RED} />
          <Readout x={70} y={500} label="ON BOARD · ALL KILLED" k={cue(t, e("people") - 8, 6)} value={countText(fig("toll"), 1)} color={RED} t={t} hit={e("people")} />
          <Chip t={t} at={e("tail")} text="FIN SECTION" top={760} size={44} color={AMBER} border={AMBER} />
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={[0, 0.1, 0]} range={8} />
      <directionalLight position={[-8, 3, -10]} intensity={0.9} color="#ffb27a" />
      <ambientLight intensity={0.35} color="#6a7aa8" />
      <Ocean frame={t} size={80} waves={{ amp: 0.08, length: 3.4 }} color="#20364f" />
      {/* the island, low on the horizon */}
      <mesh position={[-9, -0.4, -22]} scale={[9, 1.6, 3]}><sphereGeometry args={[1, 24, 12]} /><meshStandardMaterial color="#2a2733" roughness={1} /></mesh>
      {/* rings spreading where it went down */}
      {[0, 1, 2].map((i) => {
        const r = 0.3 + ((t * 0.02 + i * 0.6) % 1.8) * rings * 1.6;
        return (
          <mesh key={i} position={[0, 0.06, 0]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[r, r + 0.05, 48]} />
            <meshBasicMaterial color="#cfd8e6" transparent opacity={0.45 * rings * (1 - r / 3.5)} />
          </mesh>
        );
      })}
      {/* a piece of the navy fin afloat */}
      {fin > 0.01 ? (
        <group position={[0.4, finY - 0.3 * (1 - fin), 0.3]} rotation={[0.25, 0.6 + 0.05 * Math.sin(t / 20), 0.15 * Math.sin(t / 16)]}>
          <mesh castShadow><boxGeometry args={[1.1, 0.06, 0.7]} /><meshStandardMaterial color="#0b2c55" roughness={0.5} metalness={0.2} /></mesh>
          <mesh position={[0.3, 0.035, 0]}><boxGeometry args={[0.4, 0.01, 0.5]} /><meshStandardMaterial color="#1b6f8a" roughness={0.5} /></mesh>
        </group>
      ) : null}
      {/* search boats with lamps */}
      {[[-3.2, -2.5, 0.6], [3.4, -4, 2.6]].map(([x, z, r], i) => (
        <group key={i} position={[x!, oceanHeight(x!, z!, t, { amp: 0.08 }) - 0.05, z!]} rotation-y={r!}>
          <Ship hull="ferry" length={1.8} livery={{ hull: "#eef1f4", band: "#c4302b", super: "#f4f4f2", funnel: "#eef1f4" }} seed={`boat${i}`} />
          {[-0.25, 0.35].map((dx, j) => (
            <group key={j} position={[dx, 0.42, (j ? -0.12 : 0.12)]}>
              <mesh position={[0, 0.07, 0]}><capsuleGeometry args={[0.035, 0.08, 4, 8]} /><meshStandardMaterial color="#ff7a1a" roughness={0.6} /></mesh>
              <mesh position={[0, 0.15, 0]}><sphereGeometry args={[0.03, 10, 8]} /><meshStandardMaterial color="#f2d2b0" roughness={0.7} /></mesh>
              <mesh position={[0.06, 0.12, 0]} material={glow("#fff6d8", 1.2 * (0.4 + 0.6 * lamps))}><sphereGeometry args={[0.018, 8, 6]} /></mesh>
            </group>
          ))}
          <Beam at={[0.2, 0.55, 0]} ang={(i ? -1 : 1) * (0.4 + sweep) + (i ? Math.PI : 0)} k={0.4 + 0.6 * lamps} />
        </group>
      ))}
    </DisasterStage>
  );
};
export default Sea;
