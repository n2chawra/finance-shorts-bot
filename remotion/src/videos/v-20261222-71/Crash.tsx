// Crash: "ऊपर वाला कंटेनर आम लाइन पर होता, तो सीधा तार में घुस जाता।"
// The what-if on the hook's own train, from the hook's last view: "ऊपर": the top box's roof edge lights; "आम": from
// the side, riding with the box, the camera shows where the live wire ramps down its masts to an ordinary line's height, level with the top
// box's middle; "सीधा": close at the nose of the top box as it rolls straight at the sloping wire; "घुस": its front
// corner catches the wire: sparks burst, the wire is dragged forward and glows, and the train shudders to a stop.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { ArcSparks, ContainerTrain, GapBar, LineCatenary, QuestionMark, WirePath } from "../../three/daylight/freight";
import { Punch } from "../../three/daylight/howrah";
import { Cam, camAt, FR, HIGH_WIRE, HOOK_END, HOOK_DRIFT_END, HOOK_V, k01, OPEN_DRIFT, STACK_TOP, World } from "./props";

/** where the top box's front corner meets the sloping wire */
const XC = 100;
/** the ramp from the raised wire down to an ordinary line's, across the contact point */
const R0 = XC - 3.05, R1 = XC + 4.95;
const wireAt = (x: number) => (x <= R0 ? HIGH_WIRE : x >= R1 ? FR.normalWire : HIGH_WIRE + ((FR.normalWire - HIGH_WIRE) * (x - R0)) / (R1 - R0));

const Crash: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const upar = m.at("ऊपर", 10);
  const aam = m.at("आम", 39);
  const seedha = m.at("सीधा", 72);
  const ghus = m.at("घुस", 90);
  // the train rolls until its top box meets the wire, then shoves on a little and stops
  const tf = Math.min(f, ghus) + Math.min(8, Math.max(0, f - ghus)) * 0.25 * (1 - Math.max(0, f - ghus) / 16);
  const front = XC - HOOK_V * (ghus - tf);
  const head = front + 22.4;
  const px = head - FR.engineLen / 2 - 5;
  const hitK = k01(f, ghus, 3);
  const push = Math.max(0, front - XC);
  const drop = k01(f, aam, 20);
  const lowW = HIGH_WIRE + (FR.normalWire - HIGH_WIRE) * drop;
  const wire: [number, number][] = f < ghus
    ? [[-400, HIGH_WIRE], [R0, HIGH_WIRE], [R1, lowW], [900, lowW]]
    : [[-400, HIGH_WIRE], [R0, HIGH_WIRE], [front + 0.04, STACK_TOP + 0.05 + 0.12 * hitK], [R1 + push * 0.6, FR.normalWire], [900, FR.normalWire]];
  // frame 0 is the hook's last view of this train (its head where it stood then, the hook's drift taken off);
  // "आम": the camera swings out to a side view riding with the box: the engine ahead slips under the low wire, the
  // stack behind it stands taller than the wire; "सीधा": it lands beside the contact point and holds
  const h0 = XC + 22.4 - HOOK_V * ghus;
  const back = OPEN_DRIFT * HOOK_DRIFT_END;
  const pose = camAt(f, [
    { at: 0, pos: [front - 6.1 + 4.6, STACK_TOP + 1.6, 7.4], look: [front - 6.1 - 4, STACK_TOP + 0.2, 0], fov: 44 },
    { at: Math.max(6, upar), pos: [front + 9, 7.6, 9.5], look: [front + 4, 6.0, 0], fov: 50 },
    { at: seedha, pos: [XC + 1.2, 7.1, 10], look: [XC - 1.6, 6.4, 0], fov: 48 },
  ], 20);
  const hot = hitK * (1 - 0.6 * k01(f, ghus + 16, 10));
  return (
    <World f={f + 140} look={pose.look} wire={null}>
      <Cam pose={pose} />
      <LineCatenary x0={R0 - 45 * 12} x1={R0} every={45} wire={HIGH_WIRE} mastH={9.2} noWire />
      <LineCatenary x0={R1} x1={R1 + 45 * 12} every={45} wire={FR.normalWire} mastH={7.1} noWire />
      <WirePath pts={wire} thick={0.085} hot={hot} hotX={front} hotR={4} />
      <Punch f={f} hit={ghus} at={[front - 6, 4, 0]} amt={0.012}>
        <ContainerTrain head={head} roll={head} n={6} wire={wireAt(px)} up={1} long power={0.4}
          topEdge={(i) => (i === 0 ? k01(f, upar, 8) * (1 - 0.5 * k01(f, ghus, 6)) : 0)} />
      </Punch>
      <GapBar x={front - 7.6} z={0} y0={STACK_TOP + 0.03} y1={HIGH_WIRE - 0.04} k={1 - k01(f, aam, 10)} w={0.5} />
      <QuestionMark at={[front - 6.7, STACK_TOP + 0.45, 1.3]} k={1 - k01(f, aam, 10)} s={0.95} t={f} />
      <ArcSparks at={[front, STACK_TOP + 0.05, 0]} age={f - ghus} k={0.8} n={40} scale={1.2} />
      <ArcSparks at={[front, STACK_TOP + 0.05, 0.2]} age={f - ghus - 12} k={0.6} n={24} scale={1.0} />
    </World>
  );
};
export default Crash;
