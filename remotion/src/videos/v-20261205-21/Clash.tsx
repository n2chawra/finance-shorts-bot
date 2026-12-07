// Clash: "Shift up, and that gear spins faster than the sleeve. Teeth meeting at two speeds grind."
// The sleeve and the gear with no ring between them, two dials above (medium). "Shift": the gear's needle high;
// "faster": it swings higher; "sleeve": the sleeve's needle lower; "Teeth" (close): the two rings of teeth close in;
// "meeting": their tips touch out of step; "grind": sparks spray and the teeth glow red as they skip (medium).
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, GearboxCut, Label3D, sleeveTip, Sparks3D, Stage3D, TECH } from "../../three/index";
import { BACK, Dials, FAST, FOG, k01, SHAFT } from "./props";

const Clash: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shift = m.at("shift", 4);
  const faster = m.at("faster", 20);
  const sleeve = m.at("sleeve", 40);
  const teeth = m.at("teeth", 60);
  const meet = m.at("meeting", 72);
  const grind = m.at("grind", 96);
  const x_spins = m.at("spins", 30);
  const end = Math.max(m.end, grind + 24);
  const jitter = f >= grind ? 0.025 * Math.sin(f * 2.3) : 0;
  const slide = 0.46 + 0.28 * k01(f, teeth, Math.max(8, meet - teeth)) - jitter;
  const tip = sleeveTip(slide);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.45, 1.2, 0.3], dir: [0.45, 0.25, 0.86], from: 7.6, to: 7.0, dur: Math.max(8, teeth), fov: 40 },
    { at: teeth, move: "push", look: [tip[0], 0.45, 0.2], dir: [0.3, 0.35, 0.89], from: 7.0, to: 3.4, dur: 18 },
    { at: grind + 10, move: "pullback", look: [0.45, 1.0, 0.3], dir: [0.4, 0.28, 0.87], from: 3.4, to: 6.2, dur: Math.max(12, end - grind - 10) },
  ]);
  const hot = f >= grind ? 0.6 + 0.4 * Math.abs(Math.sin(f * 0.9)) : f >= meet ? 0.4 : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0521-clash" />
        <GearboxCut f={f} hit={[shift, meet, grind, x_spins]} hitPart="gear" slide={slide} shaft={f * SHAFT} gear={f * FAST} ring={false} lay caseShell={false}
          sleeveLit={hot} dogLit={hot} litColor={f >= grind ? "#ff4d3d" : TECH.amber} />
        <Dials gear={0.62 + 0.25 * k01(f, faster, 12)} sleeve={0.4} lit={k01(f, shift, 8)} at={[0.4, 2.5, 0.6]} show={1} />
        <Sparks3D at={tip} dir={[0.2, 0.9, 0.5]} k={f >= grind ? 1 : 0} f={f} seed="v0521-grind" n={26} reach={0.9} />
        <Label3D at={[tip[0], tip[1] + 0.2, tip[2]]} offset={[0.2, 0.9, 0.3]} text="GRIND" start={grind} px={72} color="#ff4d3d" align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Clash;
