// "First goes the longest border on Earth, the line between Canada and the USA." The Canada-US border: the eraser lands
// at the Pacific end; on "longest" a bright line runs the whole border; on "border" the eraser sweeps east rubbing it
// out, crumbs flying, and behind it Canada and the USA turn one colour with no line between.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { BORDER_N, Eraser, Map, Merged, Sea, SEA, SharedBorder, US, flags, mixF } from "./props";

const Rub: React.FC<{ k: number; t: number; on: boolean }> = ({ k, t, on }) => {
  const at = useAt();
  const a = at([-123, 49]), b = at([-67, 47]);
  if (!a || !b) return null;
  const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
  return (
    <g>
      {k > 0 ? <Merged names={["Canada", US]} clip={{ x0: -3000, x1: x, y0: -3000, y1: 5000 }} /> : null}
      <Eraser x={x} y={y - 50} k={1} rub={on ? 1 : 0} t={t} s={0.9} />
    </g>
  );
};

const BorderNorth: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fi = m.at("first", 2), lo = m.at("longest", 16), bo = m.at("border", 30), ca = m.at("canada", 50), us = m.at("usa", 70), pa = m.at("pacific", 90), at = m.at("atlantic", 110);
  const k = m.lerp([bo, at + 6], [0, 1]);
  const f = mixF({ center: [-116, 49], scale: 1500 }, BORDER_N, m.lerp([fi, bo], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={flags()}>
          <Sea />
          <SharedBorder a="Canada" b={US} k={m.lerp([lo, lo + 10], [0.5, 1])} width={10 + 6 * m.pulse(lo, 16)} />
          <Rub k={k} t={m.t} on={m.t >= bo - 4} />
          <MapLabel at={[-100, 56]} text="CANADA" size={58} k={1} hit={ca} />
          <MapLabel at={[-100, 41]} text="USA" size={58} k={1} hit={us} />
          <MapLabel at={[-128, 44]} text="PACIFIC" size={52} k={m.pop(pa)} fill="#e8f4fa" />
          <MapLabel at={[-66, 40]} text="ATLANTIC" size={52} k={m.pop(at)} fill="#e8f4fa" />
        </Map>
      </View>
    </Stage>
  );
};
export default BorderNorth;
