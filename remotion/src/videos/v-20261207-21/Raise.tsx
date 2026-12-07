// Turn: "And the platforms? Here they're higher, so the body rises from {fact3} to {fact4} millimetres."
// The standard-gauge platform at Zweisimmen, the coach's door beside it (medium): "platforms": the platform's edge
// lights; "side": the low metre-gauge platform glows across the track; "higher" (close): the step up between the
// door and the edge; "body": the body glows; "raised": it rises on its bogies, the figure on the sign; "millimetres"
// (medium): the sill level with the edge, the new figure.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, GAUGE, Label3D, PanoramaCoach, Platform, sillY, Stage3D, GaugeTrack } from "../../three/index";
import { Arrow, DUSK, FOG, k01, Over, StationDressing } from "./props";

type Params = { fig?: { low?: string; high?: string } };

const Raise: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const platforms = m.at("platforms", 0);
  const side = m.at("here", 30);
  const higher = m.at("higher", 44);
  const body = m.at("body", 60);
  const raised = m.at("rises", 72);
  const mm = m.at("millimetres", 110);
  const up = k01(f, raised, Math.max(14, mm - raised));
  const door: [number, number, number] = [GAUGE.coachL / 2 - 0.9, 0, GAUGE.coachW / 2];
  const edge = GAUGE.coachW / 2 + 0.2;
  const keys = direct({}, [
    { at: 0, move: "push", look: [3.5, 1.6, 1.4], dir: [0.55, 0.32, 0.77], from: 12, to: 11.4, dur: 20, fov: 40 },
    { at: higher, move: "push", look: [door[0], 1.3, edge], dir: [0.45, 0.25, 0.86], from: 11.4, to: 7.6, dur: 18 },
    { at: mm, move: "pullback", look: [door[0] - 1, 1.6, edge], dir: [0.5, 0.3, 0.81], from: 7.6, to: 10, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={12} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0721-raise" />
        <StationDressing x0={-18} />
        <GaugeTrack half={GAUGE.wide} x0={-25} x1={25} f={f} hit={[side]} />
        <Platform len={36} height={sillY(1) - 0.01} z={edge} lit={k01(f, platforms, 10)} />
        <Platform len={36} height={sillY(0) - 0.2} z={-edge} position={[0, 0, 0]} lit={k01(f, side, 10) * (1 - k01(f, higher, 10))} />
        <PanoramaCoach f={f} hit={[body, raised, m.at("from", 90), m.at("to", 100)]} widenFront={1} raise={up} bodyLit={k01(f, body, 8) * (1 - k01(f, mm, 12))} lit={0.8} />
        <Arrow a={[door[0] + 0.9, 0.6, edge + 0.3]} b={[door[0] + 0.9, 1.9, edge + 0.3]} color={GAUGE.amber} k={k01(f, raised, 6) * (1 - k01(f, mm + 10, 8))} />
        <Label3D at={[door[0], sillY(1), edge]} offset={[0.6, 0.7, 0.4]} text="higher platform" start={higher} end={body} px={54} color="#ffd400" />
        <Label3D at={[-3, sillY(0) - 0.2, -edge - 1]} offset={[0, 0.8, 0]} text="metre-gauge side" start={side} end={higher + 4} px={52} color="#ffd400" align="center" />
        {fig.low && <FigLabel3D fig={fig.low} caption="before" at={[door[0] + 1.7, 2.5, edge + 0.4]} start={raised} end={mm} count={0} px={64} color={GAUGE.amber} />}
        {fig.high && <FigLabel3D fig={fig.high} caption="after" at={[door[0] + 1.7, 2.5, edge + 0.4]} start={mm} count={0} px={72} color={GAUGE.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Raise;
