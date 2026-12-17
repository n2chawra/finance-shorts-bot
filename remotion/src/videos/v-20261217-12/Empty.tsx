// Build: "Canada and Australia are paler, and Mongolia, the emptiest nation, has just {fact3}." Three stops, each a whip
// on its word: North America, where Canada traces round in its flag and its callout drops in with its value; Australia,
// the same; on "paler" both flags melt away to the pale colour the table gives them and the callout punches; then
// Mongolia, close, tracing round in its flag between Russia and China. On "emptiest" a lone herder walks out onto the
// empty steppe, grass tufts swaying round him; on "nation" the camera eases in on him alone; on "just" a sign drops
// over him and its figure rolls up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Callout } from "../../flat/choropleth";
import { Tuft } from "../../flat/nature";
import { MapWhip } from "../../flat/whip";
import { COLORS, CountSign, DMap, MN, MONGOLIA, On, SEA, camMix, dataOf, figOf, type Cam } from "./props";

const CANADA: Cam = { center: [-98, 56], scale: 520 };
const AUSTRALIA: Cam = { center: [134, -27], scale: 760 };

const Empty: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p), fig = figOf(p);
  const ca = m.at("canada", 9), au = m.at("australia", 25), pa = m.at("paler", 46), mo = m.at("mongolia", 68), em = m.at("emptiest", 94), na = m.at("nation", 106), ju = m.at("just", 129);
  const melt = m.lerp([pa, pa + 14], [0, 1]);
  const walk = m.lerp([em, m.end], [0, 1], (x) => x);
  const herder = m.pop(em, 12, 160);
  const pale = (flag: string | undefined, from: number) => ({ fill: COLORS[0]!, flag: melt < 0.98 ? flag : undefined, trace: m.lerp([from, from + 16], [0, 1]), k: m.lerp([from, from + 8], [0.4, 1]), lift: 0.25 * (1 - melt) });
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={au} dur={12} dir={1} cut>
        {(k1) => (
          <MapWhip at={mo} dur={12} dir={-1} cut>
            {(k2) => {
              const stop = k2 >= 0.5 ? 2 : k1 >= 0.5 ? 1 : 0;
              const cam = stop === 2 ? MONGOLIA : stop === 1 ? AUSTRALIA : camMix({ center: [-97, 45], scale: 640 }, CANADA, m.lerp([0, ca + 14], [0, 1]));
              const flagged: Record<string, object> = {};
              if (stop === 0 && m.t >= ca) flagged.Canada = pale(({ flag: "Canada" }).flag, ca);
              if (stop === 1) flagged.Australia = pale(({ flag: "Australia" }).flag, au + 4);
              if (stop === 2) flagged.Mongolia = { fill: COLORS[0]!, flag: "Mongolia", trace: m.lerp([mo + 4, mo + 22], [0, 1]), k: m.lerp([mo + 4, mo + 12], [0.4, 1]), lift: 0.25 };
              return (
                <View zoom={1.03 + (stop === 2 ? 0.22 * m.lerp([na, na + 18], [0, 1]) : 0) + m.wave(80, 0.006)} cy={stop === 2 ? 960 - 60 * m.lerp([na, na + 18], [0, 1]) : 960}>
                  <DMap w={p.tl.width} h={p.tl.height} cam={cam} data={d} focus={["Mongolia"]} dim={stop === 2 ? 0.45 * m.lerp([em, em + 12], [0, 1]) : 0}
                    flagged={flagged}>
                    {stop === 0 ? <Callout name="Canada" text={d.text?.Canada} k={m.pop(ca + 4)} cardX={360} cardY={1240} size={64} /> : null}
                    {stop === 1 ? <Callout name="Australia" text={d.text?.Australia} k={m.pop(au + 8)} hit={pa} cardX={560} cardY={560} size={64} /> : null}
                    {stop === 2 ? (
                      <On at={MN} draw={(x, y) => (
                        <g>
                          {[[-230, 70], [-120, 120], [40, 140], [190, 90], [260, 150], [-300, 140]].map(([dx, dy], i) => (
                            <Tuft key={i} x={x + dx!} y={y + dy!} w={56} h={40} k={m.lerp([em + i * 2, em + 10 + i * 2], [0, 1])} t={m.t} seed={i + 1} color="#8bb05a" />
                          ))}
                          {herder > 0 ? (
                            <g transform={`translate(0 ${-Math.abs(Math.sin(m.t / 4)) * 8})`}>
                              <Char x={x - 170 + 260 * walk} y={y + 150 + (1 - herder) * 40} s={120} outfit="kurta" top="#b5452e" hair="beanie" hat="#6a3b1f" face="happy" look={[m.t > na ? -0.6 : 0.6, 0]} armR={[40, 50]} armL={[-30, 60]} blink />
                            </g>
                          ) : null}
                          <CountSign x={Math.min(Math.max(x, 300), 760)} y={y - 110} fig={fig.mn ?? ""} k={m.lerp([ju, ju + 20], [0, 1])} show={m.pop(ju - 2)} w={480} />
                        </g>
                      )} />
                    ) : null}
                  </DMap>
                </View>
              );
            }}
          </MapWhip>
        )}
      </MapWhip>
    </Stage>
  );
};
export default Empty;
