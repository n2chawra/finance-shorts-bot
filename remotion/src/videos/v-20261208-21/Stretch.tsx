// Build: "Why? Its body is {fact1} inches longer than the MAX it came from, so its tail swings lower."
// The MAX Ten beside the shorter MAX on the runway, noses lined up, at true relative length (wide): "why": the
// shorter one rolls in; "longer" (medium): the extra section lights amber with its figure; "tail"/"swings": both
// noses lift together and the longer tail sweeps lower; "lower": it stops just above the tarmac.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, DesertRidge, direct, FigLabel3D, JET, Label3D, MaxJet, Runway, Stage3D, TECH } from "../../three/index";
import { DUSK, FOG, k01, Over } from "./props";

type Params = { fig?: { stretch?: string } };
const GAP = 10.5;

const Stretch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const why = m.at("why", 0);
  const body = m.at("body", 10);
  const longer = m.at("longer", 40);
  const came = m.at("came", 60);
  const tail = m.at("tail", 80);
  const lower = m.at("lower", 100);
  const pitch = 0.13 * k01(f, tail, Math.max(16, lower - tail + 6));
  const inX = -6 * (1 - k01(f, why, 20));
  const shortX = (JET.long - JET.short) / 2 + inX;
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.5, 0.4, -GAP / 2], dir: [-0.25, 0.75, 0.62], from: 27, to: 26, dur: 20, fov: 40 },
    { at: longer, move: "push", look: [0.6, 0.6, -0.5], dir: [-0.15, 0.55, 0.82], from: 26, to: 11, dur: 18 },
    { at: lower, move: "push", look: [-4, 0.4, -1], dir: [-0.45, 0.25, 0.86], from: 11, to: 12, dur: 14 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={16} fog={{ ...FOG, far: 90 }} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0821-stretch" />
        <DesertRidge />
        <Runway len={120} lit={0.5} />
        <Runway len={120} lit={0.5} position={[0, 0.001, -GAP]} />
        <MaxJet pitch={pitch} stretchLit={k01(f, longer, 8)} tailLit={k01(f, lower, 6)} f={f} hit={[body, longer, m.at("swings", 90)]} />
        <MaxJet len={JET.short} position={[shortX, 0, -GAP]} pitch={pitch} ghost={0.3 + 0.5 * k01(f, came, 8)} f={f} hit={[came]} />
        {fig.stretch && <FigLabel3D fig={fig.stretch} caption="inches longer" at={[JET.xc + 1.4, 1.9, 0]} start={longer} count={14} px={72} color={JET.amber} />}
        <Label3D at={[shortX - 4, 1.4, -GAP]} offset={[0, 0.8, 0]} text="MAX Nine" start={came} px={52} color={TECH.white} align="center" />
        <Label3D at={[-4.4, 0.6, 0]} offset={[0, -0.9, 0.6]} text="tail swings lower" start={lower} px={52} color={JET.red} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Stretch;
