// "Then comes the Nile, flowing north out of Sudan, straight through the sand." Wide over Egypt and northern Sudan: the
// blue river draws itself up the map from Khartoum, NILE writes beside it, ripples run north, a north arrow flows along
// it; on "Sudan" Sudan traces with its flag; on "sand" green banks spread along both sides through the desert.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { Dunes, EG_FILL, Green, Map, NILE, NILE_EG, River, Sea, SEA, SUDAN_F, mixF } from "./props";

const Arrow: React.FC<{ k: number; hit: number }> = ({ k, hit }) => {
  const at = useAt();
  const a = at([33.6, 24.2]), b = at([33.6, 28.6]);
  return a && b ? <FlowArrow from={[a[0] + 70, a[1]]} to={[b[0] + 70, b[1]]} k={k} width={46} hit={hit} /> : null;
};

const Nile: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ni = m.at("nile", 4), fl = m.at("flowing", 20), no = m.at("north", 36), sd = m.at("sudan", 50), sa = m.at("sand", 80);
  const f = mixF(SUDAN_F, { center: [31.4, 25.8], scale: 4200 }, m.lerp([sa - 10, sa + 30], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={{ Egypt: { fill: EG_FILL, k: 1 }, Sudan: { fill: "#d9a35b", k: m.lerp([sd, sd + 10], [0.3, 1]), trace: m.lerp([sd, sd + 24], [0, 1]), flag: "Sudan" } }}>
          <Sea />
          <Dunes t={m.t} o={0.8} />
          <Green k={m.lerp([sa, sa + 24], [0, 1])} path={NILE_EG.slice(3)} w={26} />
          <River path={NILE} k={m.lerp([ni - 6, fl + 20], [0.05, 1])} w={11 + 4 * m.pulse(fl, 14)} t={m.t * (m.t > fl ? 2 : 1)} />
          <Arrow k={m.lerp([no, no + 14], [0, 1])} hit={no + 14} />
          <MapLabel at={[30.6, 23.8]} text="NILE" size={62} k={m.pop(ni)} hit={fl} fill="#bfe6ff" />
          <MapLabel at={[29.3, 18.6]} text="SUDAN" size={56} k={m.pop(sd)} />
          <MapLabel at={[28.6, 27.0]} text="EGYPT" size={56} k={m.pop(ni + 6)} />
        </Map>
      </View>
    </Stage>
  );
};
export default Nile;
