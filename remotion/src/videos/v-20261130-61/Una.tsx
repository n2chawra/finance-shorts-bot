// "ऊना कस्बे के साथ {fact3} गाँव भी हिमाचल में चले गए।" Close at the foot of the hills: a town pin for ऊना drops on "ऊना";
// little houses pop round it on "कस्बे"; on "गाँव" a counter board stamps on and huts dot the land; on "चले" the town and
// the huts slide up into blue Himachal as the camera eases back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { type StateFx } from "../../flat/india";
import { AT, CH, CountBoard, F, HP, HP_C, HR, HR_C, Hut, MapView, OldPunjab, OnMap, PB, PlacePin, lerpFrame } from "./props";

type Params = { fig?: { villages?: string } };
const HUTS: [number, number][] = [[75.95, 31.25], [76.15, 31.15], [76.4, 31.2], [76.05, 31.55], [76.55, 31.35], [75.85, 31.45], [76.3, 31.0], [76.6, 31.1]];
const HOUSES: [number, number][] = [[76.2, 31.5], [76.34, 31.44], [76.25, 31.38]];

const Una: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const villages = (p.beat.params as Params).fig?.villages ?? "";
  const un = m.at("una", 2), ks = m.at("kasbe", 10), gn = m.at("gaon", 28), ch = m.at("chale", 44);
  const back = m.lerp([ch, ch + 24], [0, 1]);
  const frame = lerpFrame(lerpFrame(lerpFrame(F.hills, F.una, 0.35), F.una, 0.6), F.una, back);
  const slide = m.lerp([ch, ch + 18], [0, 1]);
  const dy = -slide * 0.3; // degrees north, up into Himachal
  const states: Record<string, StateFx> = { [HR]: { fill: HR_C, lift: 0.3 }, [HP]: { fill: HP_C, lift: 0.3 + 0.4 * m.pulse(ch + 14, 10) } };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.04 + m.wave(80, 0.01) + 0.03 * m.pulse(gn + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OldPunjab parts={[PB, CH]} />
          <g data-probe="skip">
            {HUTS.map(([lo, la], i) => (
              <OnMap key={i} at={[lo, la - dy]}>{(x, y) => <Hut x={x} y={y} s={54} k={m.pop(gn + 2 + i * 2, 10)} roof={i % 2 ? "#b5532f" : "#8f4a7a"} />}</OnMap>
            ))}
            {HOUSES.map(([lo, la], i) => (
              <OnMap key={`h${i}`} at={[lo, la - dy]}>{(x, y) => <Hut x={x} y={y} s={70} k={m.pop(ks + i * 3, 10)} roof="#d9a23a" />}</OnMap>
            ))}
          </g>
          <PlacePin at={[AT.una![0], AT.una![1] - dy]} k={m.pop(un, 10)} name="ऊना" t={m.t} side={1} />
          <OnMap at={[75.5, 32.4]}>{(x, y) => <CountBoard x={x} y={y - 120} k={m.pop(gn, 10)} label="गाँव" value={villages} pulse={m.pulse(gn + 8, 10)} />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Una;
