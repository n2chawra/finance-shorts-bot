// Payoff: "{fact1} में संसद ने केरल का नाम बदला, केरलम!" The camera dives to Kerala and a big year board drops with a low hit on
// "में", a seal stamps beside it on "संसद", the old name pops on "केरल", pulses on "नाम", is struck on "बदला," and Kerala
// paints gold as its new name stamps on big on "केरलम!".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { AtState, FRAMES, MapWith, NamePill, ORDER, R, Seal, YearBoard, lerpF } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as { fig?: { year?: string } }).fig?.year ?? "";
  const mn = m.at("main", 2), sn = m.at("sansad", 20), ke = m.at("kerala", 30), na = m.at("naam", 38), bd = m.at("badla", 46), km = m.at("keralam", 56);
  const f0 = lerpF(FRAMES.all, FRAMES.kerala, m.lerp([0, mn + 18], [0, 1]));
  const f = lerpF(f0, { center: FRAMES.kerala.center, scale: FRAMES.kerala.scale * 1.12 }, m.lerp([km - 2, m.end], [0, 1]));
  const gold = m.lerp([km - 2, km + 12], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01) + 0.04 * m.pulse(km + 2, 6)}>
        <MapWith f={f} t={m.t} done={ORDER} kerala={gold > 0 ? { fill: R.kerala.gold, paint: gold, lift: 0.3 + 0.6 * gold, trace: m.lerp([km, km + 24], [0, 1]) } : { fill: R.kerala.fill, lift: 0.3 }}>
          <AtState state="Kerala">{(x, y) => (
            <g>
              <YearBoard x={x + 40} y={y - 470} k={m.pop(mn, 12)} year={year} t={m.t} big glow={m.pulse(mn + 6, 12)} />
              <Seal x={x + 290} y={y - 290} k={m.pop(sn, 10)} t={m.t} />
              <NamePill x={x} y={y - 250} text={R.kerala.old} k={m.pop(ke, 12) * (1 + 0.1 * m.pulse(na, 8))} strike={m.lerp([bd, bd + 10], [0, 1])} size={60} />
              <NamePill x={x + 20} y={y - 100} text={R.kerala.neu} k={m.pop(km, 10)} stamp size={84} bg={R.kerala.gold} />
            </g>
          )}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default Payoff;
