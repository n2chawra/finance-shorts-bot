// Loop: "So split them all again, and Brazil lets go of Africa." The whole world with the three blocks: on "split" they
// crack back into their countries (the borders draw back in), on "again" the colours drain to plain; on "Brazil" the
// camera slides back to the South Atlantic with Brazil green; on "Africa" Brazil's green pulls back across the ocean off
// Angola: the hook's picture, ready to merge again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Breakout } from "../../flat/studied2";
import { AR, BLOCK_COL, CrownSign, Map, PT, SATL, SEA, SP, WORLD, block, mixF } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sp = m.at("split", 2), ag = m.at("again", 12), br = m.at("brazil", 24), af = m.at("africa", 36);
  const drain = m.lerp([ag, ag + 12], [1, 0]);
  const f = mixF(WORLD, SATL, m.lerp([br - 4, af + 8], [0, 1]));
  const colors = {
    ...block(SP, BLOCK_COL.spanish!, m.t, {}, true, { k: drain }),
    ...block(AR, BLOCK_COL.arabic!, m.t, {}, true, { k: drain }),
    ...block(PT.filter((n) => n !== "Brazil" && n !== "Angola"), BLOCK_COL.portuguese!, m.t, {}, true, { k: drain }),
    Brazil: { fill: BLOCK_COL.portuguese!, k: 1, trace: m.lerp([br, br + 12], [0, 1]), traceColor: "#ffffff", flag: "Brazil" },
    Angola: { fill: BLOCK_COL.portuguese!, k: Math.max(m.lerp([af, af + 14], [1, 0.25]) * (m.t >= ag ? 1 : 1), 0) },
  };
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.012)}>
        <Map f={f} colors={colors} political={m.lerp([sp, sp + 12], [0.04, 0.24])}>
          <Breakout names={SP} start={sp} dur={14} fill={BLOCK_COL.spanish!} out={ag + 8} />
          <Breakout names={AR} start={sp + 3} dur={14} fill={BLOCK_COL.arabic!} out={ag + 10} />
          <Breakout names={PT.filter((n) => n !== "Brazil")} start={sp + 6} dur={14} fill={BLOCK_COL.portuguese!} out={ag + 12} />
          <MapLabel at={[-52, -12]} text="BRAZIL" size={70} hit={br} k={m.lerp([br - 2, br + 6], [0, 1])} />
          <MapLabel at={[17.5, -12.5]} text="ANGOLA" size={56} hit={af} k={m.lerp([af - 2, af + 6], [0, 1])} />
        </Map>
      </View>
      <CrownSign t={m.t} k={m.lerp([af - 4, af + 8], [0, 1])} />
    </Stage>
  );
};
export default Loop;
