// "Upstream or downstream: which country would you rather be? Follow the river back to where it starts, and ask
// again:" -> the hook. An UPSTREAM sign pops by China and a DOWNSTREAM sign by the delta; a pointer swings between them;
// the signs fold, a boat runs back up the river, the camera pulls out, the source glows and the tap lands as in frame 0.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { HookMap } from "./Hook";
import { On, SOURCE, Signpost, WIDE, mix, type Frame } from "./props";

const MID: Frame = { center: [101.5, 20.0], scale: 2100 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const up = m.at("upstream", 2), dn = m.at("downstream", 14), ra = m.at("rather", 40), fo = m.at("follow", 60), ba = m.at("back", 76), st = m.at("starts", 92), ag = m.at("again", 108);
  const f = mix(MID, WIDE, m.lerp([ba - 4, ba + 24], [0, 1]));
  const signs = 1 - m.lerp([fo - 2, fo + 10], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(90, 0.01)}>
        <HookMap t={m.t} f={f} china={1} tap={m.pop(ag, 12)} turn={m.lerp([ag + 6, ag + 26], [0, 120])} drip={m.lerp([ag + 10, ag + 16], [0, 1])} name={0} glow={m.pulse(fo + 20, 30)} pole={1 - signs}>
          <MapPin at={SOURCE} k={m.pop(st, 12)} r={30} />
          {signs > 0.01 ? (
            <g opacity={signs}>
              <On at={[100.6, 26.5]} draw={(x, y) => <Signpost x={x} y={y - 20 * m.pulse(ra + 2, 8)} w={400} text="UPSTREAM" size={48} k={m.pop(up, 11)} flag="China" />} />
              <On at={[105.6, 13.2]} draw={(x, y) => <Signpost x={x} y={y - 20 * m.pulse(ra + 12, 8)} w={420} text="DOWNSTREAM" size={44} k={m.pop(dn, 11)} flag="Vietnam" />} />
            </g>
          ) : null}
        </HookMap>
      </View>
    </Stage>
  );
};

export default Loop;
