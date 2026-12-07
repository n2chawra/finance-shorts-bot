// "Peru's highways climb over the Andes, then end at jungle river ports, far short of it." The camera pulls back from
// Iquitos to all of Peru; highways draw out from Lima along the coast and climb east over the snowy Andes; each stops
// at a red cross on a jungle river (Pucallpa, Yurimaguas); dashed gaps light up between the road ends and Iquitos.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { AMAZON, COAST, City, EndMark, IQUITOS, LIMA, LIMA_ROAD, MARANON, Map, NORTH_HWY, On, PEAKS, PERU, PUCALLPA, PlanRoad, River, Road, YURIMAGUAS, mix } from "./props";
import { HOOK_WIDE } from "./Hook";
import { Peak } from "./Peak";

const Roads: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const hw = m.at("highways", 4), cl = m.at("climb", 18), an = m.at("andes", 30), en = m.at("end", 44), ri = m.at("river", 58), sh = m.at("short", 72);
  const f = mix(HOOK_WIDE, PERU, m.lerp([0, cl + 6], [0, 1]));
  const coast = m.lerp([hw, cl], [0, 1]);
  const climb = m.lerp([cl - 2, en + 2], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)} cx={540 + m.lerp([sh, m.end], [0, 30])}>
        <Map f={f} colors={{ Peru: { fill: "#d91023", k: 0.12, trace: 1, flag: "Peru" } }}>
          <River pts={AMAZON} t={m.t} width={9} />
          <River pts={MARANON} t={m.t} width={7} />
          {PEAKS.map((pk, i) => <On key={i} at={pk} draw={(x, y) => <Peak x={x} y={y} s={46} k={m.pop(cl + i * 3, 12)} />} />)}
          <Road pts={COAST} k={coast} width={11} />
          <Road pts={LIMA_ROAD} k={climb} width={11} glow={m.pulse(en + 6, 14)} />
          <Road pts={NORTH_HWY} k={climb} width={11} glow={m.pulse(en + 6, 14)} />
          <MapPin at={PUCALLPA} k={m.pop(ri, 12)} r={20} color="#2f6fb0" />
          <MapPin at={YURIMAGUAS} k={m.pop(ri + 5, 12)} r={20} color="#2f6fb0" />
          <On at={PUCALLPA} draw={(x, y) => <EndMark x={x + 34} y={y + 6} s={50} k={m.pop(en, 10)} />} />
          <On at={YURIMAGUAS} draw={(x, y) => <EndMark x={x + 34} y={y + 6} s={50} k={m.pop(en + 4, 10)} />} />
          <PlanRoad pts={[PUCALLPA, [-73.9, -6.2], IQUITOS]} k={m.lerp([sh - 4, sh + 20], [0, 1])} width={7} glow={m.pulse(sh + 22, 16)} />
          <PlanRoad pts={[YURIMAGUAS, [-74.6, -4.6], IQUITOS]} k={m.lerp([sh, sh + 22], [0, 1])} width={7} glow={m.pulse(sh + 24, 16)} />
          <On at={IQUITOS} draw={(x, y) => <City x={x} y={y} s={70} lights={1} t={m.t} />} />
          <MapLabel at={[IQUITOS[0], IQUITOS[1] + 0.9]} text="IQUITOS" size={52} />
          <MapLabel at={[LIMA[0] + 1.6, LIMA[1] - 0.1]} text="LIMA" size={52} k={m.pop(hw, 12)} type={m.lerp([hw, hw + 10], [0, 1])} />
          <On at={LIMA} draw={(x, y) => <circle cx={x} cy={y} r={16} fill="#ffffff" stroke="#1d1a2b" strokeWidth={5} />} />
          <MapLabel at={[-77.6, -10.6]} text="ANDES" size={54} k={m.pop(an, 12)} type={m.lerp([an, an + 14], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Roads;
