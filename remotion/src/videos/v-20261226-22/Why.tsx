// Why: "Why change shape at all? Because a carrier needs two jets in one:"
// Low over the sea, the jet from above and behind. "change": its wings start to swing; "shape": they flick from swept
// to wide open; "carrier" (wide): a US carrier's deck slides in under the jet, its angled landing lane and island
// below; "jets": the one jet splits into two over the deck, one with its wings wide (LAND SLOW), one swept (FLY FAST).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { A, camKeys, Carrier, DeckStage, IllTag, Jet, k01, lerp, travel } from "./props";

const DECK_Y = -44;
const AN: Record<string, CamAnchor> = {
  ...A,
  why: { look: [-2.5, 0, 0.4], dir: [-0.5, 1, 0.32], d: 50 },
  deck: { look: [-8, -14, 3], dir: [-0.5, 1, 0.3], d: 50 },
};

const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const change = m.at("change", 17);
  const shape = m.at("shape", 28);
  const carrier = m.at("carrier", 67);
  const jets = m.at("jets", 94);
  const sweep = lerp(lerp(68, 52, k01(f, change, 12)), 20, k01(f, shape, 12, (t) => 1 - Math.pow(1 - t, 3)));
  // the carrier steams in from far ahead through the haze from the first frame and settles under the jet on "carrier"
  // (the carrier's middle is 150 m ahead of its stern: the stern passes under the jet on the word)
  const io = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const cx = lerp(470, 150, k01(f, carrier - 44, 44, io)) - 150 * k01(f, carrier, 45, (t) => 1 - Math.pow(1 - t, 2)) - 0.15 * f;
  const split = k01(f, jets, 18, (t) => 1 - Math.pow(1 - t, 3));
  const s = travel(f + 500, 1.4);
  return (
    <DeckStage f={f} at={[cx, DECK_Y, 6]} s={s} carrier={<Carrier f={f} />} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, AN)} seed="v2622-why" />
      <Focus at={f < carrier ? AN.why!.look : AN.deck!.look} range={30} />
      {split < 0.02 ? (
        <Jet f={f} sweep={sweep} burn={0.3} gear={0} hit={[change, shape, carrier]} pitch={0.01 * Math.sin(f / 21)} />
      ) : (
        <>
          <Jet f={f} at={[lerp(0, 2.5, split), 0, lerp(0, -10.5, split)]} sweep={20} burn={0.1} gear={1} hit={[jets]} />
          <Jet f={f} at={[lerp(0, -2.5, split), 0, lerp(0, 10.5, split)]} sweep={lerp(20, 68, split)} burn={0.9} gear={0} hit={[jets]} />
        </>
      )}
      <Label3D at={[2.5, 0.5, -10.5]} offset={[-3, 2, -3]} text="LAND SLOW" sub="wings wide" start={jets + 6} px={56} color={TECH.cyan} dot={0.1} />
      <Label3D at={[-2.5, 0.5, 10.5]} offset={[-6, 2, 2]} text="FLY FAST" sub="wings swept" start={jets + 10} px={56} color={TECH.amber} dot={0.1} />
    </DeckStage>
  );
};
export default Why;
