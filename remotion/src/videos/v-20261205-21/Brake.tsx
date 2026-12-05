// Brake: "Friction drags the gear toward the sleeve's speed. So what stops the sleeve barging in too early?"
// The cones pressed together, the two dials above (close). "Friction": the cones glow hot; "drags" (medium): small
// sparks, the gear's spin changes; "speed": its needle swings to the sleeve's; "stops": the sleeve edges forward, lit;
// "barging": it nudges the ring's teeth; "early": a ring of light pulses round the touching teeth.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, GEARBOX, GearboxCut, glow, ringX, Sparks3D, Stage3D, TECH } from "../../three/index";
import { BACK, Dials, FOG, gearAngle, k01, SHAFT } from "./props";

const Brake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fr = m.at("friction", 4);
  const drags = m.at("drags", 22);
  const speed = m.at("speed", 40);
  const stops = m.at("stops", 74);
  const barge = m.at("barging", 90);
  const early = m.at("early", 106);
  const x_sleeve = m.at("sleeve", 30);
  const x_what = m.at("what", 30);
  const x_toward = m.at("toward", 30);
  const end = Math.max(m.end, early + 20);
  const match = k01(f, drags, Math.max(20, speed + 24 - drags));
  const slide = 0.4 + 0.1 * k01(f, stops, Math.max(8, barge - stops)) + (f >= barge ? 0.01 * Math.sin(f * 1.7) : 0);
  const hot = 0.9 * k01(f, fr, 8) * (1 - 0.8 * k01(f, speed + 20, 20));
  const coneAt: [number, number, number] = [ringX(0.5) + 0.05, 0.43, 0.2];
  const keys = direct({}, [
    { at: 0, move: "push", look: [coneAt[0], 0.3, 0], dir: [0.35, 0.3, 0.89], from: 3.6, to: 3.2, dur: Math.max(8, drags), fov: 40 },
    { at: drags, move: "pullback", look: [0.45, 1.1, 0.3], dir: [0.45, 0.25, 0.86], from: 3.2, to: 6.8, dur: 20 },
    { at: barge, move: "push", look: [0.35, 0.7, 0.2], dir: [0.4, 0.3, 0.87], from: 6.8, to: 5.6, dur: Math.max(12, end - barge) },
  ]);
  const pulse = f >= early ? 0.5 + 0.5 * Math.abs(Math.sin((f - early) * 0.25)) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0521-brake" />
        <GearboxCut f={f} hit={[fr, stops, barge, x_sleeve, x_what, x_toward]} hitPart="ring" slide={slide} shaft={f * SHAFT} gear={gearAngle(f, drags, speed + 24)} ringLead={0.04} coneHot={hot} lay={false} caseShell={false}
          sleeveLit={f >= stops ? 0.6 : 0} ringLit={f >= barge ? 0.5 : 0} litColor={TECH.cyan} />
        <Sparks3D at={coneAt} dir={[0, 1, 0.4]} k={f >= drags && f < speed + 24 ? 0.7 : 0} f={f} seed="v0521-cone" n={18} reach={0.5} />
        <Dials gear={0.84 - 0.42 * match} sleeve={0.42} at={[0.4, 2.4, 0.6]} show={k01(f, drags, 10)} lit={f >= speed + 20 ? 1 : 0} />
        {pulse > 0.05 && (
          <mesh position={[ringX(0.5) - 0.1, 0, 0]} rotation-y={Math.PI / 2} material={glow(TECH.amber, Math.round(pulse * 10) / 10)}>
            <torusGeometry args={[GEARBOX.teethR + 0.12, 0.025, 8, 48]} />
          </mesh>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Brake;
