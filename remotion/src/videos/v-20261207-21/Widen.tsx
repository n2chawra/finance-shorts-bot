// Build: "Guide rails push the two sides apart, from {fact1} millimetres to {fact2}."
// The front bogie seen head-on on the ramp, the coach ghosted over it (medium): "then": the guide rails glow;
// "push": the wheels press on them; "sides" (close): the two half-frames slide apart under the transom, a bracket
// between the wheels widening; "from": the narrow width on the sign; "to" (medium): the wide width lands.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Bracket3D, Camera3D, ChangeRamp, direct, FigLabel3D, GAUGE, gaugeAt, GaugeBogie, halfGauge, Stage3D, TECH } from "../../three/index";
import { FOG, k01, Over, STEEL } from "./props";

type Params = { fig?: { start?: string; end?: string } };

const Widen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const then = m.at("guide", 0);
  const push = m.at("push", 14);
  const sides = m.at("sides", 24);
  const from = m.at("from", 40);
  const to = m.at("to", 70);
  const mm2 = m.at("fig_mid", to + 30);
  const wide = m.at("fig_end", to + 40);
  const go = k01(f, sides, Math.max(12, to - sides));
  const bx = -GAUGE.slide - 0.3 + 0.3 * k01(f, 0, sides) + 2 * GAUGE.slide * go;
  const h = halfGauge(gaugeAt(bx));
  const keys = direct({}, [
    { at: 0, move: "push", look: [bx, 0.8, 0], dir: [1, 0.32, 0.22], from: 6.6, to: 6.2, dur: 20, fov: 40 },
    { at: sides, move: "push", look: [bx, 0.5, 0], dir: [1, 0.25, 0.12], from: 6.2, to: 4.0, dur: 18 },
    { at: to, move: "pullback", look: [bx, 0.9, 0], dir: [1, 0.35, 0.25], from: 4.0, to: 6.6, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STEEL} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0721-widen" />
        <ChangeRamp f={f} hit={[then, m.at("guide", 6)]} support={0.5} unlockRail={0.4} guide={k01(f, then, 10)} shed={false} />
        <GaugeBogie f={f} hit={[push, sides, m.at("apart", 32), to, mm2, wide]} position={[bx, 0, 0]} spin={bx * 2.6} widen={gaugeAt(bx)} unlock={1} carried={1}
          wheelLit={k01(f, push, 8) * 0.3 * (1 - k01(f, to, 10))} />
        <Bracket3D from={[bx + 0.6, 0.15, -h]} to={[bx + 0.6, 0.15, h]} side={[0, -1, 0]} start={sides} color={TECH.white} />
        {fig.start && <FigLabel3D fig={fig.start} caption="millimetres" at={[bx + 0.6, 0.35, -1.15]} start={from} end={to} count={0} px={70} color={GAUGE.amber} />}
        {fig.end && <FigLabel3D fig={fig.end} caption="millimetres" at={[bx + 0.6, 0.35, -1.15]} start={to} count={0} px={78 + 8 * Math.max(0, 1 - Math.abs(f - wide) / 6)} color={GAUGE.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Widen;
