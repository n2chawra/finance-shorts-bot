// "More than {fact4} of the planet is ocean, so most countries flip onto water." The whole world: the sea ripples and
// darkens on "planet", a sign on the Pacific counts up to the ocean share on "ocean", then India, Mexico and Japan flip
// one after another onto open sea on "most", rings spreading where each lands on "water".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { Sign } from "../../flat/life";
import { Antipode, antipodeAt } from "../../flat/antipode";
import { FILL, GeoMap, HOME, On, SEA, Splash, camMix, figOf, inOut, linear, mixHex } from "./props";

const WIDE = { center: [20, 8] as [number, number], scale: 175 };
const CLOSER = { center: [-12, -8] as [number, number], scale: 232 };
// all three land in open sea inside the closer frame: Mexico in the Indian Ocean, Japan in the South Atlantic,
// Pakistan in the South Pacific
const FLIP = ["Mexico", "Japan", "Pakistan"];

const Ocean: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p);
  const mr = m.at("more", 0), pl = m.at("planet", 20), oc = m.at("ocean", 34), so = m.at("so", 46), cs = m.at("countries", 60), mo = m.at("most", 54), wa = m.at("water", 90);
  const cam = camMix(WIDE, CLOSER, m.lerp([so - 4, cs + 6], [0, 1], linear));
  const center = cam.center, scale = cam.scale;
  const gap = Math.max(6, (wa - cs) / 3);
  return (
    <>
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(pl, 14)}>
        <GeoMap w={p.tl.width} h={p.tl.height} center={center} scale={scale} sea={mixHex(SEA, "#2f78a8", m.lerp([pl - 12, oc + 6], [0, 1], inOut) * (1 - 0.5 * m.lerp([so, cs + 10], [0, 1], inOut)))}>
          {FLIP.map((n, i) => {
            const at = cs + i * gap;
            const land = antipodeAt(HOME[n]!, 1);
            return (
              <React.Fragment key={n}>
                <Antipode name={n} k={m.lerp([at, at + 18], [0, 1], inOut)} fill={FILL[n]} flag={n} ghost={m.lerp([at, at + 8], [0, 1])} hit={at + 18} />
                <On at={land} draw={(x, y) => <Splash x={x} y={y} r={150} t={m.t} from={at + 18} />} />
              </React.Fragment>
            );
          })}
        </GeoMap>
      </View>
      {/* the sign stands over Europe, below the source line, big enough to read the share as it counts */}
      <Sign x={540} y={660} text={`${countText(fig.ocean ?? "", m.lerp([mr + 2, oc], [0, 1]))} OCEAN`} size={92} w={640} h={170} pole={130} k={m.pop(mr)} hit={oc} />
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Ocean;
