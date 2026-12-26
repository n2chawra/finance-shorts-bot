// Wide: "spread wide, {fact3} feet across, it floats in slow enough to land on a pitching deck,"
// Behind the jet on final approach to the carrier, gear and hook down. "spread": its wings swing out to full spread;
// "across": a glowing tape stretches from wingtip to wingtip with the span figure on it; "floats" (wide): the jet
// sinks gently toward the landing lane; "slow": its nose lifts and the stabilators tilt; "pitching": the deck tilts up and down on the swell; "deck": the hook swings
// down toward the wires.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, FigLabel3D, Focus, TECH, type CamAnchor, type V3 } from "../../three/index";
import { SpanTape } from "../../three/Tomcat";
import { A, CARRIER, camKeys, Carrier, DeckStage, IllTag, Jet, k01, lanePoint, lerp, pulse, tomcatPoint, travel } from "./props";

type Params = { fig?: { span?: string } };

const AN: Record<string, CamAnchor> = {
  ...A,
  approach: { look: [5, -1.2, 0], dir: [-1, 0.4, 0.08], d: 44 },
  deck: { look: [22, -6, 0], dir: [-1, 0.5, 0.1], d: 46 },
};
const LANE_A = -(CARRIER.angle * Math.PI) / 180;

const Wide: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const spread = m.at("spread", 2);
  const across = m.at("across", 51);
  const floats = m.at("floats", 76);
  const slow = m.at("slow", 100);
  const pitching = m.at("pitching", 123);
  const deck = m.at("deck", 135);
  const sweep = lerp(46, 20, k01(f, spread, 18, (t) => 1 - Math.pow(1 - t, 3)));
  // the deck comes toward the jet and up to it (the jet sinks), the lane's touchdown point ahead of it
  const dx = lerp(150, 70, f / Math.max(1, m.end)) - 25 * k01(f, floats, 60);
  const dy = lerp(-20, -15, f / Math.max(1, m.end)) + 7 * k01(f, floats, 60);
  const pitch = 0.045 * k01(f, pitching - 6, 12) * Math.sin((f - pitching + 6) / 8);
  const touch = lanePoint(70);
  const tL = tomcatPoint("tipL", sweep), tR = tomcatPoint("tipR", sweep);
  const mid: V3 = [(tL[0] + tR[0]) / 2, 0.6, 0];
  return (
    <DeckStage f={f} at={[dx, dy, 0]} pitch={pitch} s={travel(f, 0.5)} overlay={<><IllTag /><SourceLine p={p} y={250} /></>}
      carrier={<group rotation-y={LANE_A}><group position={[-touch[0], 0, -touch[2]]}><Carrier f={f} /></group></group>}>
      <Camera3D keys={camKeys(p, AN)} seed="v2622-wide" />
      <Focus at={[0, 0, 0]} range={40} />
      <Jet f={f} sweep={sweep} gear={1} hook={0.35 + 0.65 * k01(f, deck, 14)} burn={0.05} pitch={0.06 + 0.05 * k01(f, slow, 14) + 0.01 * Math.sin(f / 17)} stab={-2 - 6 * k01(f, slow, 10)} hit={[spread, floats, deck]}>
        <SpanTape a={tL} b={tR} k={k01(f, across - 4, 14)} w={0.45} tick={1} f={f} hit={[across + 10]} lit={0.7 + 0.3 * pulse(f, across + 12, 8)} />
      </Jet>
      {fig.span && <FigLabel3D fig={fig.span} caption="feet across" at={[mid[0], 2.4, mid[2]]} start={across + 6} count={14} px={96} color={TECH.cyan} />}
    </DeckStage>
  );
};
export default Wide;
