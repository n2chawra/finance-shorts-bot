// "ग्रीनलैंड, भारत का बस {gl_pct} है। चारों तरफ़ भारत बचा रहता है।" Greenland settles on India on its name; India's border
// traces bright on "भारत"; the share board stamps on "बस" with a low hit; the uncovered parts of India pulse all round on
// "चारों"; the camera eases back on "बचा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { ALL_INDIA, Board, F, GreenlandLift, IndiaView, SAFFRON, lerpFrame } from "./props";

type Params = { fig?: { pct?: string } };
const STATES = Object.keys(ALL_INDIA(""));

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pct = (p.beat.params as Params).fig?.pct ?? "";
  const gl = m.at("greenland", 2), bh = m.at("bharat", 10), bs = m.at("bas", 16), ch = m.at("charon", 40), bc = m.at("bacha", 50);
  const frame = lerpFrame(lerpFrame(F.india, F.close, m.lerp([bs, bs + 16], [0, 0.7])), F.india, m.lerp([bc, bc + 20], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(bs + 2, 8)}>
        <IndiaView frame={frame} dim={0.5} t={m.t}>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.2 + 0.5 * m.pulse(ch + 4, 14)} trace={m.lerp([bh, bh + 24], [0, 1])} />
          <g transform={`translate(0 ${-8 * m.pulse(gl + 2, 10)})`}><GreenlandLift k={1} /></g>
        </IndiaView>
      </View>
      <Board x={540} y={330} k={m.pop(bs, 10)} label="भारत का कितना?" value={pct} bg="#d00c33" w={600} pulse={m.pulse(bs + 8, 10)} />
    </Stage>
  );
};

export default Payoff;
