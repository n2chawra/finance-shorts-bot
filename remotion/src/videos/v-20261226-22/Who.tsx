// Who: "So who picks the shape, second by second? A computer on board."
// The turn: high over the clouds at dusk, the jet from ahead and to the right, the canopy and the crew in it. "picks":
// the crew sit still as the wings twitch a little back and forth; "shape": the skin behind the cockpit and over the
// middle turns see-through; "second": the wings jerk a few degrees further back on their own; "computer" (close): the Central Air Data Computer behind the rear seat lights up, its face
// glowing, named; "board": a wire glows from it back toward each wing's actuator.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, Label3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { A, camKeys, IllTag, Jet, k01, SkyStage, TOMCAT, tomcatPoint } from "./props";

export const wire = (side: 1 | -1, sweep: number): V3[] => {
  const c = TOMCAT.cadc, a = tomcatPoint(side > 0 ? "actuatorR" : "actuatorL", sweep);
  return [[c[0] - 0.17, c[1] - 0.05, c[2]], [2.2, 0.45, side * 0.3], [0.6, 0.3, side * 0.6], [-0.4, 0.2, side * 1.0], [a[0], 0.2, a[2]]];
};

/** the canopy and its two still crew from above and ahead, the wings behind them (the intake out of the way) */
const AN: Record<string, CamAnchor> = { ...A, cockpit: { look: [2.6, 0.7, 0], dir: [0.75, 1.15, -0.55], d: 20 } };

const Who: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const picks = m.at("picks", 12);
  const shape = m.at("shape", 23);
  const second = m.at("second", 45);
  const computer = m.at("computer", 80);
  const board = m.at("board", 99);
  const twitch = f >= picks ? 2.2 * Math.sin((f - picks) / 8) * Math.exp(-Math.max(0, f - picks - 40) / 30) : 0;
  const sweep = 40 + twitch + 5 * k01(f, second, 8, (t) => 1 - Math.pow(1 - t, 3)) - 2 * k01(f, second + 10, 14) + 6 * k01(f, board, 20);
  const ghost = k01(f, shape, 10);
  const lit = k01(f, computer, 8);
  const wk = k01(f, board, 16);
  return (
    <SkyStage f={f} dusk speed={1.0} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, AN)} seed="v2622-who" />
      <Focus at={f < computer ? AN.cockpit!.look : A.cadc!.look} range={f < computer ? 8 : 3} />
      <Jet f={f} sweep={sweep} ghost={ghost} cadc={lit} actLit={0.8 * wk} burn={0.4} gear={0} hit={[picks, second, computer, board]} pitch={0.006 * Math.sin(f / 13)}>
        <GlowLine points={wire(1, sweep)} color={TOMCAT.colors.cadc} width={5} k={wk} dashed flow={f * 0.05} />
        <GlowLine points={wire(-1, sweep)} color={TOMCAT.colors.cadc} width={5} k={wk} dashed flow={f * 0.05} />
      </Jet>
      <Label3D at={tomcatPoint("canopy")} offset={[0.8, 1.2, 1.4]} text="?" sub="hands still" start={picks} end={computer - 2} px={80} color={TECH.amber} dot={0.05} />
      <Label3D at={TOMCAT.cadc} offset={[0.3, 0.55, 0.45]} text="AIR DATA COMPUTER" sub="behind the rear seat" start={computer + 2} px={52} color={TOMCAT.colors.cadc} dot={0.03} />
    </SkyStage>
  );
};
export default Who;
