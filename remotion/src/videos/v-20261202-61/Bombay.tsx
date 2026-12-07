// "{fact1} में ये दोनों एक ही स्टेट थे, बॉम्बे स्टेट, राजधानी मुंबई।" Close on the two states; the year tag stamps on
// "में", both pulse on "दोनों", the border melts and both fill one orange on "एक", the tag बॉम्बे स्टेट stamps on "बॉम्बे",
// the camera glides down the coast on "राजधानी" and a capital star drops on Mumbai on "मुंबई".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, BOMBAY_C, Bombay, F, GJ, GJ_C, MH, MH_C, MapView, OnMap, PlacePin, Star, YearTag, lerpFrame } from "./props";

type Params = { fig?: { year?: string } };

const BombayBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const mn = m.at("mein", 6), dn = m.at("donon", 14), ek = m.at("ek", 24), bb = m.at("bombay", 34), rj = m.at("rajdhani", 48), mu = m.at("mumbai", 56);
  const frame = lerpFrame(lerpFrame(F.mid, F.both, m.lerp([bb - 4, bb + 16], [0, 1])), F.mumbai, m.lerp([rj, mu + 10], [0, 1]));
  const merge = m.lerp([ek, ek + 16], [0, 1]);
  const states: Record<string, StateFx> = {
    [GJ]: { fill: GJ_C, lift: 0.2 + 0.6 * m.pulse(dn + 4, 12), k: 1 - merge },
    [MH]: { fill: MH_C, lift: 0.2 + 0.6 * m.pulse(dn + 4, 12), k: 1 - merge },
  };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(mn + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <Bombay k={merge} lift={0.3 + 0.4 * m.pulse(bb + 2, 10)} trace={m.lerp([bb, bb + 24], [0, 1])} />
          <StateTag state={MH} at={[75.6, 20.4]} text="बॉम्बे स्टेट" k={m.pop(bb, 10)} size={60} dy={-30} bg={BOMBAY_C} />
          <OnMap at={AT.mumbai!}>{(x, y) => <Star x={x} y={y - 10 + (1 - Math.min(1, m.pop(mu, 10))) * -220} r={50} k={m.pop(mu, 10)} />}</OnMap>
          <PlacePin at={AT.mumbai!} k={m.pop(mu + 4, 10)} name="मुंबई" t={m.t} side={1} />
        </MapView>
      </View>
      <YearTag x={540} y={330} k={m.pop(mn, 10)} value={year} />
      <SourceLine p={p} />
    </Stage>
  );
};

export default BombayBeat;
