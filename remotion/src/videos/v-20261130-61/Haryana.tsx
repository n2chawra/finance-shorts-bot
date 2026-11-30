// "{fact1} में दक्षिण का हिंदी बोलने वाला हिस्सा कटकर बना हरियाणा।" Close on old Punjab, the year tag stamps on "में"; the
// south pulses on "दक्षिण"; a हिंदी bubble pops on "हिंदी"; the cut runs and the south lifts off on "कटकर" as the camera
// eases back; green brushes in on "बना"; its tag pops on "हरियाणा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { CutLine, StateTag, StateUnion, type StateFx } from "../../flat/india";
import { AT, Bubble, CH, F, HR, HR_C, MapView, OldPunjab, OnMap, PB, YearTag, lerpFrame } from "./props";

type Params = { fig?: { year?: string } };

const Haryana: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const mn = m.at("mein", 8), dk = m.at("dakshin", 14), hi = m.at("hindi", 24), kk = m.at("katkar", 44), bn = m.at("bana", 58), hy = m.at("haryana", 64);
  const back = m.lerp([kk, kk + 26], [0, 1]);
  const frame = lerpFrame(lerpFrame(F.old, F.hr, 0.45), F.old, back);
  const split = m.t >= kk + 10;
  const states: Record<string, StateFx> = split
    ? { [HR]: { fill: HR_C, lift: m.lerp([kk + 10, kk + 22], [0, 0.8]), paint: m.lerp([bn, bn + 16], [0.15, 1]), from: AT[HR] } }
    : {};
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(kk + 2, 7) + 0.02 * m.pulse(hy + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OldPunjab parts={split ? [PB, CH] : [PB, HR, CH]} />
          {split ? null : <StateUnion names={[HR]} fill="#fff6d6" k={0.55 * m.pulse(dk + 6, 10)} />}
          <CutLine state={HR} parent={PB} k={m.lerp([kk - 30, kk + 8], [0.35, 1])} />
          <YearTag at={[77.2, 30.2]} k={m.pop(mn, 10)} value={year} dy={-330} />
          <StateTag state={HR} k={m.pop(hy, 12)} size={54} dy={-20} />
          <StateTag state={PB} at={[75.2, 30.5]} k={1} size={44} dy={-40} />
          <OnMap at={[76.6, 29.0]}>{(x, y) => <Bubble x={x + 140} y={y - 230} w={300} h={130} k={m.pop(hi, 10)} text="हिंदी" o={1 - m.lerp([bn, bn + 10], [0, 1])} />}</OnMap>
        </MapView>
      </View>
      <SourceLine p={p} />
    </Stage>
  );
};

export default Haryana;
