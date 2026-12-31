// Loop: "That's why, out on this deck,"
// Back on the Ford's bow at night, the Super Hornet at the catapult's start. "why": its afterburners light. "deck": the
// camera comes in close beside its nose as it starts to race down the bone-dry slot, the plates under it turning
// clear and the blue coils lit under the slot: the last frame is the hook's first (the same run, `runState(G0)`).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { Crew, runState } from "./Hook";
import { camKeys, G0, IllTag, J0, Jet, JET_A, k01, NightDeck } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const why = m.at("why", 6);
  const deck = m.at("deck", 24);
  // the run is timed back from the beat's last frame, which is the hook's frame 0 (g = G0)
  const g = G0 + 1 - (p.beat.frames - f);
  const s = runState(Math.max(0, g));
  const see = k01(f, deck - 4, 8);
  const tr = s.deck.tracks[0]!;
  const moving = g > 0;
  return (
    <NightDeck f={f} X={moving ? s.X : J0} overlay={<IllTag />}
      deck={{ tracks: [{ ...tr, see, head: moving || see > 0.5 ? tr.head : undefined, field: tr.field * see, hit: [why, deck] }] }}
      under={<Crew f={f} crouch={1} point={1} />}>
      <Camera3D keys={camKeys(p, JET_A)} seed="v3122-hook" drift={0.004} />
      <Focus at={f < deck ? [0, 1, 0] : JET_A.run!.look} range={f < deck ? 30 : 20} />
      <Jet f={f} burn={0.2 + 0.8 * k01(f, why, 6)} bar={1} pitch={0.004} hit={[why]} wheelSpin={-Math.max(0, g) * 0.4} />
    </NightDeck>
  );
};
export default Loop;
