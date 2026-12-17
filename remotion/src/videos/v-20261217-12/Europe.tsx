// Build: "Europe runs darker: Britain is more crowded than China." A whip west from Mongolia lands on western Europe,
// pale; on "darker" its colours sweep in, deep oranges and reds; on "Britain" the camera eases in once onto it as it
// traces round in its flag and lifts, its big callout dropping in with its value; on "crowded" a crowd of people
// streams onto it from the Channel and packs it; on "China" a second callout swings in from the east edge (its leader
// runs off the frame towards China), paler and smaller than Britain's, which punches.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Callout } from "../../flat/choropleth";
import { CountryDots } from "../../flat/people";
import { MapWhip } from "../../flat/whip";
import { DMap, KmTile, SEA, camMix, dataOf } from "./props";

const WIDE = { center: [6, 50] as [number, number], scale: 1150 };
const UKC = { center: [0.5, 52.5] as [number, number], scale: 1700 };

const Europe: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const da = m.at("darker", 29), br = m.at("britain", 49), cr = m.at("crowded", 71), ch = m.at("china", 89);
  // China's square kilometre holds its share of Britain's people (both values from the table, never typed here)
  const share = Number(d.values.China ?? 0) / Math.max(1, Number(d.values["United Kingdom"] ?? 1));
  const cam = camMix(WIDE, UKC, m.lerp([br - 4, br + 18], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={0} dur={12} dir={-1}>
        <View zoom={1.03 + m.wave(80, 0.006)}>
          <DMap w={p.tl.width} h={p.tl.height} cam={cam} data={d} fill={m.lerp([da - 4, da + 16], [0.12, 1])} sweep="east"
            focus={["United Kingdom"]} dim={0.35 * m.lerp([br, br + 12], [0, 1])}
            flagged={m.t >= br ? { "United Kingdom": { flag: "United Kingdom", trace: m.lerp([br, br + 16], [0, 1]), k: m.lerp([br, br + 8], [0.4, 1]), lift: 0.3 + 0.1 * m.pulse(cr + 10, 10) } } : {}}>
            <CountryDots name="United Kingdom" n={90} k={m.lerp([cr, cr + 18], [0, 1])} from={[2, 49.5]} r={8} t={m.t * 2} />
            <Callout name="United Kingdom" text={d.text?.["United Kingdom"]} k={m.pop(br + 6)} hit={ch + 4} cardX={330} cardY={330} size={66} />
            <KmTile x={650} y={330} s={170} k={m.lerp([cr, cr + 12], [0, 1])} fill={m.lerp([cr + 6, cr + 20], [0, 1])} />
            <KmTile x={760} y={1230} s={170} k={m.lerp([ch + 4, ch + 16], [0, 1])} fill={m.lerp([ch + 10, ch + 22], [0, 1]) * share} />
            <Callout name="China" text={d.text?.China} at={[45, 46]} k={m.pop(ch, 12, 160)} cardX={760} cardY={1010} size={56} color="#f3c26b" />
          </DMap>
        </View>
      </MapWhip>
    </Stage>
  );
};
export default Europe;
