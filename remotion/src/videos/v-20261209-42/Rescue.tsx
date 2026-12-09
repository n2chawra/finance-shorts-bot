// Rescue (3D, night): the Golden Ray lying on its port side in the sound, its red bottom plating above the water; rescuers
// in hi-vis kneel on it under lamps, a torch cuts a ring through the plating near the stern, the plate drops away and light
// shines out; a rescue boat alongside. Mode payoff only. Nobody hurt on screen.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, CAR_CARRIER, CarCarrier, cue, DisasterStage, Focus, glow, Ocean, Rescuers, Ship, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, GREEN, moments, Over, Readout } from "./ui";

type Pose = { pos: V3; look: V3; fov: number };
const SX = -CAR_CARRIER.L / 2 + 1.6;
const TOP_Y = CAR_CARRIER.B / 2;
const MED: Pose = { pos: [SX + 2.0, 1.3, 4.4], look: [SX, 0.3, 0], fov: 46 };
const CLOSE: Pose = { pos: [SX + 0.7, 0.45, 2.0], look: [SX, 0.2, 0.45], fov: 44 };
const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

const Rescue: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const cut = cue(t, e("inside"), Math.max(12, e("got") - e("inside")), (x) => x);
  const sparks = t > e("inside") && t < e("got") ? 0.6 + 0.4 * Math.abs(Math.sin(t / 2)) : 0;
  const open = cue(t, e("got"), 10);
  const keys = [k(MED, 0), k(MED, e("trapped") - 3), k(CLOSE, e("trapped") + 12), k(CLOSE, e("alive") - 3), k(MED, e("alive") + 14), k(MED, end + 10)];
  return (
    <DisasterStage look="storm" floor={false} dof={0.7} shadowBox={8} light={0.55}
      backdrop={{ top: "#0d1420", bottom: "#2a3646" }} fog={{ color: "#1c2533", near: 10, far: 40 }} vignette={0.5} bloom={0.9}
      overlay={
        <Over t={t}>
          <Chip t={t} at={-60} text="ON THE HULL · NIGHT" top={300} size={44} />
          <Readout x={70} y={395} label="ENGINEERS TRAPPED · HOURS" k={cue(t, e("trapped") - 6, 6)} value={countText(figOf(p, "hours"), 1)} color={AMBER} t={t} hit={e("trapped")} />
          <Chip t={t} at={e("got")} text="ALL FOUR RESCUED" top={640} size={52} color={GREEN} border={GREEN} />
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.015} />
      <Focus at={[SX, TOP_Y, 0.3]} range={5} />
      <ambientLight intensity={0.3} color="#7484a0" />
      <directionalLight position={[3, 8, 6]} intensity={0.5} color="#a8b8d8" />
      <pointLight position={[SX + 0.4, TOP_Y + 0.8, 0.9]} intensity={2.2} color="#fff0c8" distance={4} />
      <pointLight position={[SX, 0.2, 0.75]} intensity={3 * sparks + 2.5 * open} color={open > 0.5 ? "#ffe9b0" : "#ffb060"} distance={2.5} />
      <Ocean frame={t} size={60} waves={{ amp: 0.05, length: 3 }} color="#16263a" />
      {/* the hull on its port side: its bottom faces the camera (+z), the starboard side is the top */}
      <group position={[0, -0.25, 0]}>
        <CarCarrier heel={-Math.PI / 2} hole={Math.min(1, cut + open)} sparks={sparks} seed="golden" />
      </group>
      {/* the cut plate falling away, light from inside */}
      {open > 0.02 ? (
        <mesh position={[SX, 0.2 - open * 0.7, 0.47 + open * 0.3]} rotation-x={open * 1.2}>
          <circleGeometry args={[0.13, 24]} /><meshStandardMaterial color="#7a2320" side={2} />
        </mesh>
      ) : null}
      {open > 0.02 ? <mesh position={[SX, 0.2, 0.465]} material={glow("#fff1c0", 1.4 * open)}><circleGeometry args={[0.12, 24]} /></mesh> : null}
      <Rescuers spots={[[SX - 1.3, 0, -0.7], [SX - 0.8, 0, -1.0], [SX + 1.4, 0, -0.9]]} height={0.24} enterAt={-200} position={[0, TOP_Y - 0.25, 0.1]} />
      {/* a rescue boat alongside with its lamp */}
      <group position={[SX + 2.4, 0, 2.6]} rotation-y={0.4}>
        <Ship hull="ferry" length={1.6} livery={{ hull: "#eef1f4", band: "#c4302b", super: "#f4f4f2", funnel: "#eef1f4" }} seed="rb" />
        <mesh position={[0.3, 0.6, 0]} material={glow("#fff6d8", 1.4)}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
      </group>
    </DisasterStage>
  );
};
export default Rescue;
