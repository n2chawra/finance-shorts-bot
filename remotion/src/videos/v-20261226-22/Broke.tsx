// Broke: "In {fact7} years, it broke just {fact6} times, and both crews landed."
// A carrier deck at sea at dawn, a service log board standing by the landing area, a Tomcat coming in over the stern.
// "years": the years figure ticks up on the board; "broke": a cracked-shaft icon lights on the board in red;
// "times" (close on the board): the failures figure lands beside it, small; "crews": two crew helmets light up on the
// board; "landed" (medium on the jet): its hook catches the third wire and it stops on the deck.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, glow, Label3D, mat, paintedMetal, plastic, steel, TECH, type CamAnchor, type V3 } from "../../three/index";
import { A, Box, CARRIER, camKeys, Carrier, DeckStage, IllTag, Jet, k01, lanePoint, lerp, pulse, TOMCAT } from "./props";

type Params = { fig?: { years?: string; failures?: string } };

const BOARD: V3 = [-104, 0, 18];
const FACE = Math.atan2(-0.45, -1); // the board turned to face port and aft
const LANE = (CARRIER.angle * Math.PI) / 180;
/** the jet's origin `u` metres along the lane (the wires are 38..74 m in), its wheels on the deck past the touchdown */
const jetAt = (u: number): V3 => {
  const p = lanePoint(u);
  return [p[0], -TOMCAT.groundY + Math.max(0, 36 - u) * 0.06, p[2]];
};
const STOP_U = 72;

const Broke: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const years = m.at("years", 23);
  const broke = m.at("broke", 40);
  const times = m.at("times", 57);
  const crews = m.at("crews", 87);
  const landed = m.at("landed", 97);
  // in over the stern, wheels down past the first wires, the hook into the third wire on "landed", stopped soon after
  const u = f < landed ? lerp(-6, STOP_U - 8, f / Math.max(1, landed)) : STOP_U - 8 + 8 * k01(f, landed, 16, (t) => 1 - Math.pow(1 - t, 3));
  const at = jetAt(u);
  const pitch = u < 36 ? 0.07 : 0.03 * (1 - k01(f, landed, 10));
  const AN: Record<string, CamAnchor> = {
    ...A,
    deck: { look: [-112, 3, 6], dir: [-0.2, 0.5, -1], d: 40 },
    board: { look: [BOARD[0], 6.2, BOARD[2]], dir: [-0.45, 0.2, -1], d: 30 },
    jet: { look: [jetAt(STOP_U)[0], 2, jetAt(STOP_U)[2]], dir: [-0.7, 0.45, -0.8], d: 34 },
  };
  const crack = k01(f, broke, 8);
  const helm = k01(f, crews, 8);
  const board = (
    <group position={[BOARD[0], 0, BOARD[2]]} rotation-y={FACE}>
      {[-2.3, 2.3].map((x) => <mesh key={x} position={[x, 2, 0]} material={steel("#7d838a")}><cylinderGeometry args={[0.12, 0.12, 4, 10]} /></mesh>)}
      <Box args={[5.6, 4.6, 0.25]} radius={0.06} position={[0, 6.2, 0]} material={mat("glossy", "#141a22")} castShadow />
      <Box args={[5.6, 0.9, 0.27]} radius={0.04} position={[0, 8.05, 0]} material={paintedMetal("#e2b93a")} />
      {/* the cracked crossover shaft: two halves with a red gap */}
      <group position={[-1.3, 5.5, 0.2]} scale={0.6 + 0.4 * crack}>
        <mesh position={[-0.55, 0, 0]} rotation-z={Math.PI / 2 + 0.06} material={crack > 0.05 ? glow("#ffd0a0", 0.5) : steel("#a8aeb5")}><cylinderGeometry args={[0.22, 0.22, 1.0, 18]} /></mesh>
        <mesh position={[0.6, -0.05, 0]} rotation-z={Math.PI / 2 - 0.1} material={crack > 0.05 ? glow("#ffd0a0", 0.5) : steel("#a8aeb5")}><cylinderGeometry args={[0.22, 0.22, 1.0, 18]} /></mesh>
        {crack > 0.05 && <mesh material={glow("#ff3030", 0.6 + 0.4 * crack + 0.3 * pulse(f, broke + 4, 8))}><boxGeometry args={[0.12, 0.6, 0.3]} /></mesh>}
      </group>
      {/* the figures painted on the board's face (they turn with it and never float over the deck) */}
      {fig.years && <FigLabel3D fig={fig.years} caption="years at sea" at={[-1.25, 6.9, 0.16]} face="front" height={1.25} start={years} count={20} color={TECH.white} />}
      {fig.failures && <FigLabel3D fig={fig.failures} caption="shaft failures" at={[-1.25, 4.55, 0.16]} face="front" height={0.95} start={times} count={6} color="#ff7a6a" />}
      {/* two crew helmets */}
      {[0.9, 1.9].map((x, i) => (
        <group key={x} position={[x, 5.4, 0.25]} scale={0.7 + 0.3 * helm}>
          <mesh material={helm > 0.05 ? glow(i ? "#9dffbe" : "#bfffd2", 0.5 + 0.4 * helm) : plastic("#d9d5c6", true)}><sphereGeometry args={[0.36, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} /></mesh>
          <mesh position={[0, -0.05, 0.25]} scale={[0.9, 0.45, 0.5]} material={mat("glossy", "#1b2430", { roughness: 0.1 })}><sphereGeometry args={[0.3, 16, 12]} /></mesh>
        </group>
      ))}
    </group>
  );
  // where things on the board sit in the world
  const onBoard = (x: number, y: number): V3 => [BOARD[0] + x * Math.cos(FACE), y, BOARD[2] - x * Math.sin(FACE)];
  return (
    <DeckStage f={f} dawn at={[0, 0, 0]} s={f * 0.3} carrier={<Carrier f={f} board={null} wireDip={f > landed ? k01(f, landed, 16) : 0} />} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      {board}
      <Camera3D keys={camKeys(p, AN)} seed="v2622-broke" />
      <Focus at={f < times ? AN.deck!.look : f < landed ? AN.board!.look : AN.jet!.look} range={20} />
      <Jet f={f} at={at} yaw={LANE} pitch={pitch} sweep={20} gear={1} hook={1} burn={f < landed ? 0.3 : 0.05} stab={-3} hit={[landed]} />
      <Label3D at={onBoard(1.4, 4.9)} offset={[0.4, -1.2, 0]} text="BOTH CREWS" sub="landed safely" start={crews + 2} end={landed + 6} px={50} color="#9dffbe" dot={0.04} />
    </DeckStage>
  );
};
export default Broke;
