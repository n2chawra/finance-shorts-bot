// Hook: "डबल-डेकर मालगाड़ी, तार से टकराती क्यों नहीं?"
// Frame 0 (flash-forward from the reach beat): close on an engine roof under a wire hung far too high, its ordinary
// arm rising and stopping short, a yellow gap bar and a spark flickering in the open gap. On "मालगाड़ी" the story
// starts: close on the top box of a two-high stack rolling forward, the live wire a hand above its roof; "तार": a
// blue glint races along the wire; "टकराती": the camera glides back along the roofs as a yellow gap bar lights
// between each roof and the wire down the train; "नहीं": a big "?" lands in the first gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { ArcSparks, ContainerTrain, FreightEngine, GapBar, pantoTop, QuestionMark } from "../../three/daylight/freight";
import { Cam, FR, HIGH_WIRE, HOOK_END, HOOK_HEAD, HOOK_V, k01, OPEN_DRIFT, ride, STACK_TOP, wagonX, World } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const train = m.at("मालगाड़ी", 18);
  const taar = m.at("तार", 59);
  const takrati = m.at("टकराती", 72);
  const nahin = m.at("नहीं", 93);
  if (f < train) {
    const eh = 40;
    const px = eh - FR.engineLen / 2 - 5;
    const up = 0.55 + 0.45 * k01(f, 0, Math.max(6, train * 0.6));
    const top = pantoTop(HIGH_WIRE, up, false);
    const flick = up > 0.95 ? 0.5 + 0.5 * Math.sin(f * 2.3) : 0.3;
    const pose = ride(f, [{ at: 0, pos: [-4.2, 6.9, 7.6], look: [-15.4, 5.9, 0], fov: 46 }], eh, 10);
    return (
      <World f={f + 900} look={pose.look} wire={HIGH_WIRE} thick={0.09} every={45}>
        <Cam pose={pose} />
        <FreightEngine head={eh} wire={HIGH_WIRE} up={up} spark={flick * 0.5} />
        <GapBar x={px + 0.1} z={0.75} y0={top + 0.05} y1={HIGH_WIRE - 0.05} k={1} w={0.22} />
        <ArcSparks at={[px + 0.1, HIGH_WIRE - 0.25, 0]} age={(f % 9) * 2} k={flick * 0.6} n={10} />
        <QuestionMark at={[px + 1.3, (top + HIGH_WIRE) / 2, 1.0]} k={1} s={0.6} t={f} />
      </World>
    );
  }
  const head = HOOK_HEAD + HOOK_V * f;
  const anchor = wagonX(head, 0);
  const close = { at: train, pos: [3.2, STACK_TOP + 0.85, 4.6] as [number, number, number], look: [-1.8, STACK_TOP + 0.4, 0] as [number, number, number], fov: 40 };
  const backKey = { ...HOOK_END, at: takrati, pos: [HOOK_END.pos[0] + 20.6 + FR.engineLen + FR.gap + FR.wagonLen / 2, HOOK_END.pos[1], HOOK_END.pos[2]] as [number, number, number], look: [HOOK_END.look[0] + 20.6 + FR.engineLen + FR.gap + FR.wagonLen / 2, HOOK_END.look[1], HOOK_END.look[2]] as [number, number, number] };
  const wider = { at: takrati, pos: [4.6, STACK_TOP + 1.6, 7.4] as [number, number, number], look: [-4, STACK_TOP + 0.2, 0] as [number, number, number], fov: 44 };
  void backKey;
  const pose = ride(f, [close, wider], anchor, 20);
  const front0 = anchor + FR.box.len / 2;
  void OPEN_DRIFT;
  return (
    <World f={f} look={pose.look} wire={HIGH_WIRE} thick={0.09} every={45}
      glint={k01(f, taar - 2, 6)} glintX={front0 - 2 - ((f - taar) * 1.6) % 70}>
      <Cam pose={pose} />
      <Punch f={f} hit={nahin} at={[anchor, STACK_TOP, 0]} amt={0.01}>
        <ContainerTrain head={head} roll={head} n={9} wire={HIGH_WIRE} up={1} long power={0.4} topEdge={(i) => (i === 0 ? k01(f, train, 8) : 0)} />
      </Punch>
      <GapBar x={anchor - 1.5} z={0} y0={STACK_TOP + 0.03} y1={HIGH_WIRE - 0.04} k={k01(f, train + 4, 8)} w={0.5} />
      {[1, 2, 3, 4, 5].map((i) => (
        <GapBar key={i} x={wagonX(head, i) + 4.2} z={0} y0={STACK_TOP + 0.03} y1={HIGH_WIRE - 0.04} k={k01(f, takrati + i * 3, 7)} w={0.55} />
      ))}
      <QuestionMark at={[anchor - 0.6, STACK_TOP + 0.45, 1.3]} k={k01(f, train + 6, 8)} s={0.7 + 0.25 * k01(f, nahin, 7)} t={f} />
    </World>
  );
};
export default Hook;
