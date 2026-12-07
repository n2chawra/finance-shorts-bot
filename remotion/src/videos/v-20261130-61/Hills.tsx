// "ऊपर कांगड़ा और शिमला के पहाड़ गए हिमाचल को। और क्या गया?" The camera glides north on "ऊपर"; pins drop on "कांगड़ा" and
// "शिमला"; snow peaks rise on "पहाड़" as it pushes in; blue brushes across Himachal from the Punjab side on "हिमाचल";
// on "क्या" it eases back and a question mark pops over the plains at the foot of the hills.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, CH, F, HP, HP_C, HR, HR_C, MapView, OldPunjab, OnMap, PB, Peak, PlacePin, Question, lerpFrame } from "./props";

const PEAKS: [number, number][] = [[76.6, 32.5], [77.3, 32.3], [77.9, 31.7], [77.6, 32.8], [76.9, 31.9], [78.2, 31.3]];

const Hills: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const up = m.at("upar", 2), kg = m.at("kangra", 8), sh = m.at("shimla", 20), ph = m.at("pahad", 28), hm = m.at("himachal", 36), ky = m.at("kya", 54);
  const glide = m.lerp([up, up + 22], [0, 1]);
  const push = m.lerp([ph, ph + 20], [0, 1]) - m.lerp([ky, ky + 20], [0, 1]);
  const frame = lerpFrame(lerpFrame(F.old, F.hills, glide), lerpFrame(F.hills, F.una, 0.35), Math.max(0, push) * 0.6);
  const states: Record<string, StateFx> = {
    [HR]: { fill: HR_C, lift: 0.3 },
    [HP]: { fill: HP_C, paint: m.lerp([hm, hm + 18], [0, 1]), from: [76.5, 31.5], lift: 0.4 * m.lerp([hm, hm + 12], [0, 1]) },
  };
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(hm + 2, 7)}>
        <MapView frame={frame} states={m.t >= hm ? states : { [HR]: states[HR]! }} dim={0.5}>
          <OldPunjab parts={[PB, CH]} />
          <g data-probe="skip">
            {PEAKS.map((ll, i) => (
              <OnMap key={i} at={ll}>{(x, y) => <Peak x={x} y={y} s={70 + (i % 3) * 14} k={m.lerp([ph + i * 2, ph + i * 2 + 10], [0, 1])} />}</OnMap>
            ))}
          </g>
          <PlacePin at={AT.kangra!} k={m.pop(kg, 10)} name="कांगड़ा" t={m.t} side={-1} />
          <PlacePin at={AT.shimla!} k={m.pop(sh, 10)} name="शिमला" t={m.t} side={1} />
          <StateTag state={HP} at={[77.6, 32.1]} k={m.pop(hm + 8, 12)} size={52} dy={-60} />
          <OnMap at={[75.9, 31.3]}>{(x, y) => <Question x={Math.max(170, x - 40)} y={y - 40} k={m.pop(ky, 10)} r={80} />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Hills;
