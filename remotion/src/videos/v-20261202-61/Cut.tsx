// "फिर {fact3} में भाषा की लाइन पर स्टेट {fact4} हिस्सों में कट गया।" The year tag stamps on "फिर"; the two bubbles slide to
// either side on "भाषा"; a red dashed cut runs along the Gujarat-Maharashtra border on "लाइन"; the state shakes on
// "स्टेट"; on "कट" it splits: the north lifts saffron, the south blue, and a board shows the count of parts.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CutLine, StateTag, type StateFx } from "../../flat/india";
import { AT, Bombay, Bubble, CountBoard, F, GJ, GJ_C, MH, MH_C, MapView, OnMap, YearTag, lerpFrame } from "./props";

type Params = { fig?: { year?: string; parts?: string } };

const Cut: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const ph = m.at("phir", 2), bh = m.at("bhasha", 16), ln = m.at("line", 26), st = m.at("state", 34), kt = m.at("kat", 48);
  const frame = lerpFrame(lerpFrame(F.mumbai, F.mid, m.lerp([0, 16], [0, 1])), F.both, m.lerp([kt - 2, kt + 20], [0, 1]));
  const split = m.lerp([kt, kt + 14], [0, 1]);
  const shake = st > 0 ? Math.sin((m.t - st) * 1.6) * 8 * m.pulse(st + 4, 12) : 0;
  const states: Record<string, StateFx> = split > 0 ? {
    [GJ]: { fill: GJ_C, paint: split, from: AT[GJ], lift: 0.7 * split },
    [MH]: { fill: MH_C, paint: split, from: AT[MH], lift: 0.7 * split },
  } : {};
  const slide = m.lerp([bh, bh + 14], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(kt + 2, 8)} cx={540 + shake}>
        <MapView frame={frame} states={states} dim={0.5}>
          <Bombay k={1 - split} lift={0.3} />
          <CutLine state={GJ} parent={MH} k={m.lerp([ln, ln + 24], [0, 1])} width={16} />
          <StateTag state={GJ} at={AT[GJ]} k={m.pop(kt + 6, 10)} size={56} dy={-30} bg={GJ_C} />
          <StateTag state={MH} at={AT[MH]} k={m.pop(kt + 10, 10)} size={56} dy={-30} bg={MH_C} />
          <OnMap at={[72.2, 22.3]}>{(x, y) => <Bubble x={x - 60 * slide} y={y - 200} w={300} h={120} k={m.pop(bh, 10)} text="ગુજરાતી" size={56} o={1 - split} />}</OnMap>
          <OnMap at={[76.0, 19.8]}>{(x, y) => <Bubble x={x + 60 * slide} y={y - 200} w={280} h={120} k={m.pop(bh + 3, 10)} text="मराठी" size={56} flip o={1 - split} />}</OnMap>
        </MapView>
      </View>
      <YearTag x={540} y={300} k={m.pop(ph, 10)} value={fg?.year ?? ""} />
      <CountBoard x={300} y={1080} k={m.pop(kt + 4, 12)} label="हिस्से" value={fg?.parts ?? ""} />
    </Stage>
  );
};

export default Cut;
