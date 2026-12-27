// Grab: "Its hook snags the wire, and both ends race out of the deck behind it,"
// The same deck, opening on the hook's last framing (match). "hook": push in on the hook dragging the middle of the
// wire forward, the V getting longer. "snags": the nose dips as the wire bites and the hook arm flashes. "ends": the
// camera swings to the port slot: the wire's end races away from it toward the jet, the purchase cable streaming out
// of the slot behind it (glowing, dots running along it). "race": the cable out of the far slot lights too. "deck": the
// slots fall away behind the running jet. "behind": the "?" over the dark slot swells: where does the cable go?
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Dots3D, Focus, type CamAnchor } from "../../three/index";
import { camKeys, DECK, DECK_A, DeckWorld, flowDots, HOOK_LEN, HOOK_W, IllTag, Jet, k01, pulse, WIRE, WIRE_X } from "./props";
import { arrestState, SlotQuestion, spanAnchor, terminalW } from "./Hook";

const Grab: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hook = m.at("hook", 18);
  const snags = m.at("snags", 26);
  const ends = m.at("ends", 66);
  const race = m.at("race", 75);
  const deck = m.at("deck", 107);
  const behind = m.at("behind", 115);
  const s = arrestState(HOOK_LEN + f);
  const slot: [number, number, number] = [WIRE_X - s.X, DECK.wireY, -DECK.endZ];
  const A: Record<string, CamAnchor> = {
    ...DECK_A,
    /** the hook's last framing (its "stops" word lands at about frame 92) */
    leg2: spanAnchor(arrestState(142).X, 6),
    /** close on the hook snagging the wire, the jet's tail and nozzles big over it */
    leg3: { look: [HOOK_W[0] + 2.5, 0.8, -0.8], dir: [-0.6, 0.62, -0.55], d: 30 },
    /** the port slot and the cable coming out of it toward the jet: placed where the slot is at "ends" */
    /** the port slot with the cable racing out of it, the leg running up the frame to the hook */
    slot: spanAnchor(arrestState(HOOK_LEN + ends + 60).X, 6, 0.3),
  };
  const T = terminalW(s.X);
  const Tf = terminalW(s.X, 1);
  const pitch = -0.035 + 0.02 * pulse(f, snags, 12) - 0.03 * k01(f, snags, 8) * (1 - k01(f, snags + 20, 20));
  const lit = k01(f, ends, 8);
  return (
    <DeckWorld f={f} X={s.X} deck={{ catchWire: WIRE, hookAt: s.hookAt, wireLit: 1, cableLit: 0.4 + 0.6 * lit }} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, A)} seed="v2721-grab" />
      <Focus at={f < ends ? HOOK_W : A.slot!.look} range={40} />
      <Jet f={f} hook={1} hookLit={0.3 + 0.7 * pulse(f, snags, 12)} pitch={pitch} burn={0.4} hit={[hook, snags]} wheelSpin={-(HOOK_LEN + f) * 0.5} />
      {/* the purchase cable streaming out of each slot toward its terminal */}
      {lit > 0.02 && <Dots3D points={flowDots([slot, T], f, 18, 0.05)} color="#bff3ff" size={0.38} bright={1.8} show={lit} />}
      {k01(f, race, 8) > 0.02 && <Dots3D points={flowDots([[slot[0], slot[1], DECK.endZ], Tf], f, 18, 0.05, 3)} color="#bff3ff" size={0.38} bright={1.8} show={k01(f, race, 8)} />}
      <SlotQuestion X={s.X} start={-20} k={k01(f, behind, 10) + 0.3 * k01(f, deck, 10)} />
    </DeckWorld>
  );
};
export default Grab;
