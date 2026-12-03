// "But the forest still wins: one country covering {share} of all the land on Earth." The camera pulls back to the whole
// world; the northern forest glows across the top; a crown drops onto the forest flag; the share sign drops in and
// counts; the other land dims; the forest pulses against the rest.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { AMAZON, Biome, Crown, FOREST, JUNGLE, Map, On, Pole, SAHARA, SAND, Sign, TAIGA_EU, TAIGA_NA, WORLD, mix } from "./props";

type Params = { fig?: { share?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const share = (p.beat.params as Params).fig?.share ?? "";
  const bu = m.at("but", 2), fo = m.at("forest", 8), wi = m.at("wins", 20), on = m.at("one", 30), cv = m.at("covering", 40), al = m.at("all", 70), la = m.at("land", 80), ea = m.at("earth", 92);
  const f = mix({ center: [-64, -3], scale: 820 }, { center: [30, 40], scale: 260 }, m.lerp([bu, fo + 16], [0, 1]));
  const dimRest = m.lerp([al, al + 10], [0, 0.6]);
  return (
    <>
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} lon0={15} political={0.15}>
          <g opacity={1 - dimRest}>
            <Biome id="pas" ring={SAHARA} color={SAND} k={1} texture="dune" t={m.t} />
            <Biome id="paa" ring={AMAZON} color={JUNGLE} k={1} texture="leaf" t={m.t} />
          </g>
          <Biome id="pae" ring={TAIGA_EU} color={FOREST} k={1} texture="pine" t={m.t} glow={m.lerp([fo, fo + 8], [0, 1]) * (0.6 + 0.4 * m.pulse(ea, 12)) + m.pulse(la, 12)} lift={m.lerp([fo, fo + 10], [0, 1])} />
          <Biome id="pan" ring={TAIGA_NA} color={FOREST} k={1} texture="pine" t={m.t} glow={m.lerp([fo, fo + 8], [0, 1]) * (0.6 + 0.4 * m.pulse(ea, 12))} lift={m.lerp([fo, fo + 10], [0, 1])} />
          <On at={[60, 62]} draw={(x, y) => <g>
            <Pole x={x} y={y} flag="forest" k={1} t={m.t} s={1.4} />
            <Crown x={x + 70} y={y - 250 + 60 * (1 - Math.min(1, m.pop(wi, 12)))} s={110} k={m.pop(wi, 12)} />
          </g>} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={540} y={1250} label="OF ALL LAND ON EARTH" value={countText(share, m.lerp([cv, cv + 26], [0.3, 1]))} k={m.pop(on, 12)} pulse={m.pulse(ea, 10)} w={600} />
      </svg>
    </Stage>
    <SourceLine p={p} y={260} />
    </>
  );
};
export default Payoff;
