// "Australia, Japan and Iceland touch none at all, only sea." The western Pacific framed close enough that Australia
// and Japan are big: Australia then Japan trace in their flags, each ringed by sea while the camera eases in; on
// "Iceland" a whip west to the north Atlantic where Iceland, big, traces in its flag; NONE stamps under it on "none"
// and rings of sea ripple out round its coast on "sea".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Ring, Stamp } from "../../flat/life";
import { MapWhip } from "../../flat/whip";
import { NbMap, On, SEA, camMix, dataOf } from "./props";

const PAC = { center: [137, -2] as [number, number], scale: 700 };
const PAC2 = { center: [137, -4] as [number, number], scale: 760 };
const ICE = { center: [-19, 64.2] as [number, number], scale: 2300 };
const ICE2 = { center: [-19, 64.6] as [number, number], scale: 2500 };

const Ripples: React.FC<{ x: number; y: number; r: number; t: number; from: number }> = ({ x, y, r, t, from }) => (
  <>
    {[0, 1, 2].map((i) => {
      const u = ((t - from - i * 9) % 30) / 30;
      return t >= from + i * 9 ? <Ring key={i} x={x} y={y} r={r * (1 + 0.6 * u)} k={1} color="#d6f3ff" width={6} glow={false} seed={`rp${i}${x}`} /> : null;
    })}
  </>
);

const Islands: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p);
  const au = m.at("australia", 2), ja = m.at("japan", 22), ic = m.at("iceland", 40), no = m.at("none", 56), se = m.at("sea", 80);
  const W = p.tl.width, H = p.tl.height;
  const pac = camMix(PAC, PAC2, m.lerp([0, ic], [0, 1]));
  const ice = camMix(ICE, ICE2, m.lerp([ic, m.end], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={ic} dur={14} dir={-1} cut>
        {(k) => (
          <View zoom={1.02 + m.wave(80, 0.01)}>
            {k >= 0.5 ? (
              <NbMap w={W} h={H} center={ice.center} scale={ice.scale} data={d}
                flagged={{ Iceland: { flag: "Iceland", trace: m.lerp([ic, ic + 18], [0, 1]), lift: 0.3 + 0.3 * m.pulse(no, 14) } }}>
                <MapLabel at={[-19, 67.2]} text="ICELAND" size={66} k={m.pop(ic + 2)} hit={no} />
                <On at={[-19, 64.9]} draw={(x, y) => <Ripples x={x} y={y} r={380} t={m.t} from={se - 4} />} />
                <On at={[-19, 64.9]} draw={(x, y) => <Stamp x={x} y={y + 330} text="NONE" size={92} k={m.pop(no)} hit={se} />} />
              </NbMap>
            ) : (
              <NbMap w={W} h={H} center={pac.center} scale={pac.scale} data={d}
                flagged={{
                  Australia: { flag: "Australia", trace: m.lerp([au, au + 20], [0, 1]), lift: 0.3 + 0.25 * m.pulse(au + 20, 14) },
                  Japan: { flag: "Japan", trace: m.lerp([ja, ja + 16], [0, 1]), lift: 0.3 + 0.25 * m.pulse(ja + 16, 14) },
                }}>
                <MapLabel at={[134, -34.5]} text="AUSTRALIA" size={62} k={m.pop(au + 2)} />
                <MapLabel at={[147, 38]} text="JAPAN" size={62} k={m.pop(ja + 2)} />
                <On at={[134, -25]} draw={(x, y) => <Ring x={x} y={y} r={330} ry={290} k={m.lerp([au + 16, au + 34], [0, 1])} color="#d6f3ff" width={7} seed="au" out={ic - 2} />} />
                <On at={[138, 36]} draw={(x, y) => <Ring x={x} y={y} r={210} ry={250} k={m.lerp([ja + 12, ja + 28], [0, 1])} color="#d6f3ff" width={7} seed="jp" out={ic - 2} />} />
              </NbMap>
            )}
          </View>
        )}
      </MapWhip>
    </Stage>
  );
};
export default Islands;
