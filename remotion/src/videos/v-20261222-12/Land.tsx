// "Ivorian orange is the land, rich and generous."
// South again to Abidjan, Côte d'Ivoire's flag flying on its pole: the camera glides back south and settles on
// "Ivorian"; its orange stripe lights from inside on "orange"; on "land" orange pours off the flag and paints the whole
// country from Abidjan outward, with a ring; on "rich" crops and trees sprout across the orange land one after another
// and a LAND stamp slams down; on "generous" flowers open on them and Ireland's flag swings in small beside the other,
// its orange at the far end, for contrast.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Glow, ImpactRing, Stage, Stamp, View, motion } from "../../flat/kit";
import { Sprout } from "../../flat/nature";
import { FlagArt } from "../../flat/flags";
import { ABIDJAN, At, CI, IE, INKC, NightMap, PoleFlag, SEA, WEST_AFRICA, camMix, type LL } from "./props";

const FIELDS: LL[] = [[-7.4, 8.6], [-5.6, 8.9], [-3.6, 8.2], [-6.6, 7.1], [-4.6, 7.3], [-7.2, 5.8], [-5.4, 6.2], [-3.4, 6.6]];

const Land: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const co = m.at("ivorian", 2), or = m.at("orange", 12), la = m.at("land", 24), ri = m.at("rich", 32), ge = m.at("generous", 42);
  const cam = camMix({ center: [-5, 20], scale: 1800 }, WEST_AFRICA, m.lerp([0, co + 12], [0, 1]));
  const W = 360, H = W / 1.5;
  const ik = m.pop(ge - 2, 10, 150);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.04 + m.lerp([la - 2, la + 14], [0, -0.04]) + m.lerp([ge - 2, ge + 14], [0, 0.1])} cy={m.lerp([ge - 2, ge + 14], [960, 900])}>
        <NightMap w={p.tl.width} h={p.tl.height} cam={cam} colors={{ [CI]: { fill: "#ff8f1c", paint: m.lerp([la - 2, la + 18], [0, 1]), from: ABIDJAN } }}>
          <At at={ABIDJAN}>{(x, y) => (
            <g>
              <ImpactRing x={x} y={y - 60} r={160} p={m.lerp([la, la + 16], [0, 1])} color="#ffc070" />
              <PoleFlag x={x - 200} y={y - 60} kind="ci" w={W} pole={520} hit={or} t={m.t} seed="landci" />
              <g transform={`translate(${x - 200} ${y - 580})`}>
                <Glow x={W / 6} y={H / 2} r={160} ry={190} color="#ffa030" o={0.85 * m.pulse(or + 8, 14)} />
              </g>
            </g>
          )}</At>
          {FIELDS.map((ll, i) => (
            <At key={i} at={ll}>{(x, y) => <Sprout x={x} y={y} h={100 + (i % 3) * 24} k={m.lerp([ri - 2 + i * 2, ri + 10 + i * 2], [0, 1])} t={m.t} seed={i + 3}
              color={i % 2 ? "#3f8f3f" : "#5aa35a"} flower={m.t > ge + i ? (i % 2 ? "#ffd84a" : "#ffffff") : undefined} />}</At>
          ))}
        </NightMap>
      </View>
      <Stamp x={560} y={1220} text="LAND" size={100} k={m.pop(ri)} rot={-10} />
      {ik > 0 ? (
        <g transform={`translate(${690} ${900 - 60 * (1 - Math.min(1, ik))}) rotate(${6 * (1 - Math.min(1, ik)) + 2 * Math.sin(m.t / 6)}) scale(${Math.min(1.05, ik)})`}>
          <rect x={-5} y={-5} width={310} height={160} fill={INKC} /><FlagArt name={IE} x={0} y={0} w={300} h={150} />
        </g>
      ) : null}
    </Stage>
  );
};
export default Land;
