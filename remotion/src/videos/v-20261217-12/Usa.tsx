// Build: "And America? Just {fact4} per square kilometre." A whip west to North America: on "America" the US traces
// round in its flag over the white of that flag (pale, the way the table colours it); on "just" the camera eases in
// once as a counter sign drops on it and rolls up to the figure; on "kilometre" a square-kilometre tile draws itself on
// the plains with only a few people in it, and people pop up far apart across the country, looking around at the
// empty space between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Tuft } from "../../flat/nature";
import { Char } from "../../flat/cast";
import { CountryDots } from "../../flat/people";
import { MapWhip } from "../../flat/whip";
import { CountSign, DMap, KmTile, NORTH_AMERICA, On, SEA, US, camMix, dataOf, figOf } from "./props";

const Usa: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = dataOf(p), fig = figOf(p);
  const am = m.at("america", 12), ju = m.at("just", 33), km = m.at("kilometre", 84);
  const cam = camMix({ center: [-97, 41], scale: 560 }, NORTH_AMERICA, m.lerp([ju - 4, ju + 20], [0, 1]));
  return (
    <>
      <Stage p={p} bg={SEA} vignette={0.3}>
        <MapWhip at={0} dur={12} dir={-1}>
          <View zoom={1.04 + m.wave(80, 0.006)}>
            <DMap w={p.tl.width} h={p.tl.height} cam={cam} data={d}
              flagged={{ [US]: { fill: "#f4f1e8", flag: "United States of America", trace: m.lerp([am, am + 18], [0, 1]), k: m.lerp([am, am + 8], [0.4, 1]), lift: 0.3 } }}>
              <CountryDots name={US} n={14} k={m.lerp([km - 6, km + 16], [0, 1])} r={12} color="#fff6c8" t={m.t} seed="far" />
              <On at={[-100, 38.5]} draw={(x, y) => {
                // a glass dropped below the map onto one square kilometre of the plains: two people, far apart
                const o = m.pop(km - 2, 12, 160), R = 190 * Math.min(1.04, o), cx = 540, cy = 1210;
                if (o <= 0.01) return null;
                return (
                  <g>
                    <line x1={x} y1={y} x2={cx} y2={cy - R} stroke={INK} strokeWidth={12} strokeLinecap="round" />
                    <line x1={x} y1={y} x2={cx} y2={cy - R} stroke="#ffd84a" strokeWidth={5} strokeLinecap="round" />
                    <circle cx={x} cy={y} r={13} fill="#ffd84a" stroke={INK} strokeWidth={4} />
                    <defs><clipPath id="usLens"><circle cx={cx} cy={cy} r={R} /></clipPath></defs>
                    <circle cx={cx + 10} cy={cy + 14} r={R} fill={INK} opacity={0.35} />
                    <g clipPath="url(#usLens)">
                      <rect x={cx - R} y={cy - R} width={R * 2} height={R * 2} fill="#c9dd8f" />
                      {[[-120, -60], [90, -110], [-40, 120], [130, 70], [0, -10], [-140, 60]].map(([dx, dy], i) => (
                        <Tuft key={i} x={cx + dx!} y={cy + dy!} w={46} h={30} k={1} t={m.t} seed={i + 3} color="#7fa64a" />
                      ))}
                      <KmTile x={cx} y={cy} s={260} k={m.lerp([km + 2, km + 14], [0, 1])} fill={0} />
                      <g transform={`translate(${cx - 95} ${cy + 95}) scale(${m.pop(km + 8)}) translate(${-(cx - 95)} ${-(cy + 95)})`}><Char x={cx - 95} y={cy + 95} s={84} top="#3a7fd5" face="neutral" look={[1, 0]} blink armR={[30, 60]} /></g>
                      <g transform={`translate(${cx + 95} ${cy + 10}) scale(${m.pop(km + 12)}) translate(${-(cx + 95)} ${-(cy + 10)})`}><Char x={cx + 95} y={cy + 10} s={84} top="#e8453c" hair="cap" face="happy" look={[-1, 0.3]} blink armL={[-40, 40]} /></g>
                    </g>
                    <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={20} />
                    <circle cx={cx} cy={cy} r={R * 0.95} fill="none" stroke="#ffffff" strokeWidth={5} opacity={0.6} />
                  </g>
                );
              }} />
              <On at={[-98, 39]} draw={(x, y) => <CountSign x={Math.min(Math.max(x, 340), 740)} y={Math.max(y - 60, 480)} fig={fig.us ?? ""} k={m.lerp([ju, ju + 24], [0, 1])} show={m.pop(ju - 2)} hit={km} />} />
            </DMap>
          </View>
        </MapWhip>
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Usa;
