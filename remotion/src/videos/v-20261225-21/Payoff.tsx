// Payoff: "Union Pacific's fix: a ball joint in the steam pipe, like the one in your shoulder, swivelling each time the
// front engine swings."
// Close under the smokebox at the gap on the moonlit line, the steam pipe cut open in glass. "fix": the cracked pipe
// fades and a new pipe draws in across the gap. "ball" (close on the joint): the round two-piece casting on its boiler
// end glows green. "pipe": steam flows through it in a bright line. "shoulder": a glass shoulder's ball and socket
// turns beside it, the same shape. "swivelling": the engine runs into a curve and the ball turns in its socket, no
// steam escaping. "swings" (medium from under): the line turns the other way, the front engine swings across and the
// jointed pipe follows it, steam still flowing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, type CamAnchor } from "../../three/index";
import { pipeEnds, ShoulderGhost, SteamPipe } from "../../three/BigBoyRoute";
import { camKeys, CurveStage, IllTag, k01, KINK, place, route, V } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fix = m.at("fix", 10);
  const ball = m.at("ball", 30);
  const pipe = m.at("pipe", 50);
  const shoulder = m.at("shoulder", 80);
  const swivelling = m.at("swivelling", 110);
  const swings = m.at("swings", 160);
  const s = (x: number) => -KINK + V * (x - swivelling);
  const R = route(s(swings) + KINK);
  const pl = place(s(f), R);
  const pe = pipeEnds(pl.swing);
  const pe0 = pipeEnds(0);
  const A: Record<string, CamAnchor> = {
    gap: { look: [(pe0.ball[0] + pe0.chest[0]) / 2, 2.0, 1.7], dir: [0.3, 0.3, 1], d: 12 },
    // close is half of d: 7 m away the ball filled the frame as a green glare (2026-12-25 animator)
    joint: { look: [pe0.ball[0] - 0.6, pe0.ball[1] + 0.4, pe0.ball[2]], dir: [0.2, 0.25, 1], d: 14 },
    under: { look: [12, 1.7, 1.2], dir: [0.45, 0.12, 1], d: 15 },
  };
  const fade = k01(f, fix, 10);
  return (
    <CurveStage hit={[ball, swings]} f={f} pl={pl} r={R} mood="night" dof={0.4}
      loco={{ xray: 0, split: 0.6, headlight: 1, steam: 0.1 }}
      pipe={{ draw: k01(f, fix + 4, 14), flow: k01(f, pipe, 14), ball: 0.3 * k01(f, ball, 8), open: k01(f, swivelling - 6, 10) }}
      overlay={<IllTag curve />}>
      <Camera3D keys={camKeys(p, A)} seed="v2521-payoff" />
      <Focus at={pe.ball} range={6} />
      {/* the cracked rigid pipe of the last beat, fading out */}
      {fade < 1 && <SteamPipe swing={0.06} rigid crack={1} f={f} opacity={1 - fade} />}
      <Label3D at={pe.ball} offset={[-1.3, 1.3, 1.3]} text="BALL JOINT" start={ball + 2} px={60} color="#39ff6a" />
      {/* the shoulder beside it: the same ball and socket, turning with the pipe */}
      <group position={[pe0.ball[0] - 2.0, pe0.ball[1] + 1.3, pe0.ball[2] + 1.0]} scale={1.3} rotation-y={0.4}>
        <ShoulderGhost k={k01(f, shoulder, 10)} turn={0.25 + pl.swing * 2.2 + 0.15 * Math.sin((f - shoulder) / 14) * (1 - k01(f, swivelling, 8))} />
      </group>
      <Label3D at={[pe0.ball[0] - 2.0, pe0.ball[1] + 1.7, pe0.ball[2] + 1.0]} offset={[-0.4, 1.0, 0.6]} text="YOUR SHOULDER" start={shoulder + 4} end={swings} px={50} color="#bfe9ff" />
    </CurveStage>
  );
};
export default Payoff;
