// Payoff: "then the catapult drains their spin into the coils in {fact2} or less, and the jet is flying."
// The rotor room and the deck stacked in one cut-away at night: the three generators below, their cables running up
// through the hull to the trough under the clear deck, the jet waiting on top. "catapult": the green lamp flashes,
// the catapult fires. "drains": the blurred rotors slow sharply as light pours out of them up the cables. "spin": on
// the cables a pulse timer reads its figure. "coils": the light bursts into the coils and the blue wave races up the
// trough under the shuttle, the jet with it. "less": the shuttle reaches the bow end of the track. "jet": the Super
// Hornet tears off the deck. "flying": it leaves the bow, nose up, climbing into the night.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, cameraPose, Dots3D, FigLabel3D, Focus, glow, paintedMetal, TECH, type CamAnchor, type V3 } from "../../three/index";
import { HullCut, launchX, Rod3, RotorGen } from "../../three/Emals";
import { Box, camKeys, EMALS, IllTag, J0, Jet, k01, NightDeck, pulse, shuttleAt } from "./props";

const ROOM_Y = -15;
const GX = [-50, -40, -30];
const TOP = EMALS.deckT + EMALS.troughD; // the trough floor's depth
const cable = (x: number): [V3, V3] => [[x, ROOM_Y + 3.0, 0.4], [x, -TOP, 0.4]];
const LAMP: V3 = [-45, ROOM_Y + 4.2, -3.8];

const A: Record<string, CamAnchor> = {
  rotors: { look: [-40, ROOM_Y + 2.4, 0], dir: [0.3, 0.3, 1], d: 14 },
  coils: { look: [-30, -1.2, 0], dir: [-0.8, 0.45, 0.28], d: 20 },
  sky: { look: [EMALS.bow - 2, 3, 0], dir: [-0.45, 0.22, 1], d: 12 },
};

function up(a: V3, b: V3, n: number, f: number, speed: number): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const u = (((i / n + f * speed) % 1) + 1) % 1;
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  });
}

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const catapult = m.at("catapult", 4);
  const drains = m.at("drains", 16);
  const spin = m.at("spin", 28);
  const coils = m.at("coils", 40);
  const less = m.at("less", 66);
  const jet = m.at("jet", 76);
  const flying = m.at("flying", 84);
  const fig = ((p.beat.params as { fig?: { pulse?: string } }).fig?.pulse) ?? "";
  // the run: from the catapult's start at "coils" to the bow at "flying"
  const runF = Math.max(10, flying - coils);
  const a = (2 * (EMALS.bow - 2 - J0)) / (runF * runF);
  const g = f - coils;
  const jx = g <= runF ? J0 + launchX(g, a) : EMALS.bow - 2 + a * runF * (g - runF);
  const air = Math.max(0, g - runF);
  const jy = 0.02 * air * air + 0.15 * air;
  const S = Math.min(EMALS.x1, shuttleAt(J0 + launchX(g, a)));
  const running = f >= coils && S < EMALS.x1 - 0.1;
  // the rotors: a blur until "drains", then slowing sharply
  let ang = 0;
  for (let i = 0; i < f; i++) ang += 0.6 - 0.5 * k01(i, drains, 26);
  const blur = 1 - 0.8 * k01(f, drains + 6, 26);
  const pour = k01(f, drains, 6) * (1 - k01(f, less, 12));
  // from "flying" the camera rides along beside the jet as it leaves the bow and climbs
  const pose = cameraPose(camKeys(p, A), f);
  const tx = Math.max(0, jx - (EMALS.bow - 2)), ty = 0.7 * jy;
  const follow = [{ f: 0, pos: [pose.pos[0] + tx, pose.pos[1] + ty, pose.pos[2]] as V3, look: [pose.look[0] + tx, pose.look[1] + ty, pose.look[2]] as V3, fov: pose.fov }];
  return (
    <NightDeck f={f} X={0} flood={0.7} overlay={<IllTag />}
      deck={{ hull: false, island: true, tracks: [{ z: 0, head: running ? S + 2.5 : f >= coils ? EMALS.x1 + 3 : undefined, band: 10, field: running ? 0.8 : 0, shuttle: S, see: 1, seeX: [EMALS.x0 - 4, EMALS.x1 + 2], lamps: 0.5, hit: [coils, less] }] }}
      under={<>
        <HullCut x0={-70} x1={EMALS.bow - 4} depth={19} z={-4} levels={[ROOM_Y]} />
        <pointLight position={[-40, ROOM_Y + 4, 3]} intensity={30} distance={18} decay={1.5} color="#ffe2b8" />
        <mesh position={LAMP} material={pulse(f, catapult, 10) > 0.05 || f >= catapult ? glow("#3dff7a", 0.6 + 0.4 * pulse(f, catapult, 10)) : paintedMetal("#2c3a2f")}><sphereGeometry args={[0.35, 14, 10]} /></mesh>
        {GX.map((x, i) => (
          <group key={x}>
            <group position={[x, ROOM_Y, 0]}><RotorGen spin={ang * (1 - 0.03 * i)} blur={blur} see={0.8} charge={1 - k01(f, drains, 30)} drain={pour} f={f} hit={[catapult, drains]} /></group>
            <Rod3 a={cable(x)[0]} b={cable(x)[1]} r={0.12} material={pour > 0.05 ? glow("#bfe6ff", 0.5 + 0.5 * pour) : paintedMetal("#1d1f23")} />
            {pour > 0.02 && <Dots3D points={up(cable(x)[0], cable(x)[1], 14, f, 0.06)} color="#e6f6ff" size={0.4} bright={1.6} show={pour} />}
          </group>
        ))}
        <Box args={[34, 0.3, 8]} position={[-40, ROOM_Y - 0.15, 0]} material={paintedMetal("#4b5156")} />
      </>}>
      <Camera3D keys={follow} seed="v3122-payoff" drift={0.004} blur={0} />
      <Focus at={f < coils ? A.rotors!.look : f < flying ? A.coils!.look : [jx, jy + 2, 0]} range={f < flying ? 12 : 30} />
      <FigLabel3D fig={fig} caption="pulse to the coils" at={[-40, ROOM_Y + 5.6, 0.6]} start={spin} count={14} end={coils + 14} px={110} color={TECH.cyan} />
      <Jet f={f} x={jx} y={jy} burn={1} bar={g <= runF ? 1 : 0} gear={1 - k01(f, flying + 10, 20)} pitch={0.2 * k01(f, flying - 2, 14)} hit={[jet, flying]} wheelSpin={-Math.max(0, g) * 0.5} />
    </NightDeck>
  );
};
export default Payoff;
