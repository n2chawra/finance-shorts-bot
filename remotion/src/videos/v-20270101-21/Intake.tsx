// Intake: "The lift was hiding under the belly, where its {fact4} engines breathe through one huge intake, split by a sharp wedge,"
// From behind, below and outboard, the whole bomber seen from beneath: the six nozzles near, the long grey intake box
// running forward under the white wing to its mouths. "hiding": the camera settles under the belly; "engines" (medium
// on the box): the six nozzles light one after another as the count writes on; "breathe": air streams in from ahead
// and vanishes into the mouths; "intake": the box lights along its length; "wedge" (a cut with a flash, close on the
// mouths from ahead): the splitter wedge between them glows gold and the stream parts round it, half into each mouth.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, IntakeFlow, TECH, valPoint, type CamAnchor, type WordCam } from "../../three/index";
import { glideKeys, IllTag, k01, Sky } from "./props";

type Params = { fig?: { engines?: string } };

const Intake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const engines = m.at("engines", 30);
  const breathe = m.at("breathe", 44);
  const intake = m.at("intake", 60);
  const wedge = m.at("wedge", 90);
  const burnN = Math.round(6 * k01(f, engines, 18));
  const noz = valPoint("nozzles");
  // behind, below and outboard: the six nozzles near, the long box running forward to the mouths; a cut on "wedge" to
  // ahead and below, close on the two mouths and the wedge between them
  const anchors: Record<string, CamAnchor> = {
    belly: { look: [-1.6, -0.5, 0], dir: [-0.8, -0.5, 0.7], d: 8 },
    nozzles: { look: [-5.4, -0.45, 0], dir: [-0.8, -0.45, 0.7], d: 9 },
    wedge: { look: [0.6, -0.35, 0], dir: [1, -0.4, 0.6], d: 15 },
  };
  const own = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const cams = { ...p, beat: { ...p.beat, params: { ...p.beat.params, camera: own.map((c) => (c.at === "wedge" ? { ...c, move: "cut" as const } : c)) } } } as SceneProps;
  return (
    <Freeze frame={f}>
      <Sky f={f} speed={2.2}
        plane={{ droop: 1, burnN, burn: 0.9, intakeLit: 0.7 * k01(f, intake, 10) * (1 - 0.5 * k01(f, wedge, 10)), wedgeLit: k01(f, wedge, 8), trail: 0.4 }} hit={[engines, wedge]}
        overlay={<><IllTag /><div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${0.45 * Math.max(0, 1 - Math.abs(f - wedge) / 4)})` }} /></>}>
        <IntakeFlow f={f} k={0.35 + 0.65 * k01(f, breathe - 4, 14)} n={110} size={0.04} split={k01(f, wedge, 10)} />
        <Camera3D keys={glideKeys(cams, m.at, anchors, m.end, 30)} seed="v0121-intake" />
        <Focus at={f < wedge ? anchors.nozzles!.look : anchors.wedge!.look} range={14} />
        {fig.engines && <FigLabel3D fig={fig.engines} caption="ENGINES" at={[noz[0] + 0.6, noz[1] - 1.0, 1.6]} start={engines} end={wedge - 2} count={12} px={90} color={TECH.amber} />}
      </Sky>
    </Freeze>
  );
};
export default Intake;
