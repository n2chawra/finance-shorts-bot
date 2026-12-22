// "The seller wasn't a country. The land around Hudson Bay had one owner, and its price is the strangest part."
// The hook's map and tag: on "seller" a crown and a British flag drop beside the tag, and both are struck through with a
// red cross on "country".
// The camera rises from the east over the bay: Rupert's Land paints in orange outward from the bay on "land",
// HUDSON BAY writes on across the water on "Hudson", a sign OWNER: ? drops onto the land on "owner", the price tag
// swings back in face-down (its price hidden) on "price" and twitches on "strangest", still face-down.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Sign, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Realm } from "../../flat/history";
import { FlagArt } from "../../flat/flags";
import { BAY, CA, Crown, GrowMap, ORANGE, PriceTag, RUPERT_ONLY, SEA, Track, U, camMix, At } from "./props";

const North: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sl = m.at("seller", 2), co = m.at("country", 16), la = m.at("land", 30), hu = m.at("hudson", 16), ow = m.at("owner", 34), pr = m.at("price", 52), st = m.at("strangest", 64);
  // the last beat ended close on the east: glide back out to the whole north before "seller"
  const back = m.lerp([0, sl + 8], [0, 1]);
  const cam = camMix(camMix(camMix({ center: [-73, 46.8], scale: 2450 }, { center: [-96, 62], scale: 1150 }, back), { center: [-80, 50], scale: 1300 }, m.lerp([la - 16, la + 8], [0, 1])), { center: [-88, 58], scale: 1500 }, m.lerp([la + 8, hu + 16], [0, 1]));
  const cross = m.lerp([co, co + 10], [0, 1]);
  const gone = 1 - m.lerp([la - 4, la + 6], [0, 1]);
  const paint = m.lerp([la - 2, la + 26], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.25}>
      <View zoom={1.02 + m.lerp([ow, m.end], [0, 0.12])} cy={m.lerp([ow, m.end], [960, 900])}>
        <GrowMap w={p.tl.width} h={p.tl.height} cam={cam} held={{}}>
          <Realm names={[CA]} within={RUPERT_ONLY} fill={ORANGE} opacity={0.75} k={paint} from={BAY} edge="#7a3a00" hit={ow} />
          <MapLabel at={[-86.5, 60.0]} text="HUDSON BAY" size={64} fill="#e8f6ff" k={m.pop(hu)} hit={hu} />
          <At at={[-104, 54.0]}>{(x, y) => <Sign x={x} y={y} text="OWNER: ?" h={110} pole={170} k={m.pop(ow)} hit={st} tilt={-5} color="#ffd84a" seed="owner" />}</At>
        </GrowMap>
      </View>
      {gone > 0 ? (
        <g opacity={gone}>
          <g opacity={m.lerp([sl - 2, sl + 6], [0, 1])} transform={`translate(0 ${m.lerp([sl - 2, sl + 10], [-120, 0])})`}>
            <Crown x={265} y={1300} s={230} />
            <g transform="translate(650 1150)"><rect x={-5} y={-5} width={260} height={172} fill="#1d1a2b" /><FlagArt name="United Kingdom" x={0} y={0} w={250} h={162} /></g>
          </g>
          {cross > 0 ? (
            <g stroke="#d8323c" strokeWidth={26} strokeLinecap="round">
              <line x1={130} y1={1140} x2={130 + 270 * cross} y2={1140 + 200 * cross} /><line x1={400} y1={1140} x2={400 - 270 * cross} y2={1140 + 200 * cross} />
              <line x1={630} y1={1130} x2={630 + 290 * cross} y2={1130 + 210 * cross} /><line x1={920} y1={1130} x2={920 - 290 * cross} y2={1130 + 210 * cross} />
            </g>
          ) : null}
          <PriceTag x={560} y={840} s={1.2} swing={10 * Math.sin(m.t / 11)} text="?" k={m.pop(2)} />
        </g>
      ) : null}
      <PriceTag x={640} y={1230} s={1.05} swing={12 * Math.sin(m.t / 10) + 16 * m.pulse(st + 3, 8) * Math.sin(m.t / 1.5)} flip={0.25 * m.pulse(st + 6, 10)} k={m.pop(pr)} hit={st} />
      <Track u={U.conf} steps={[]} />
    </Stage>
  );
};
export default North;
