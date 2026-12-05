// "Then the Mexican border, and one country now runs from the Arctic all the way to Guatemala." The US-Mexico border:
// it glows on "Mexican", the eraser rubs it out west to east on "border", Mexico joins the merged colour; on "Arctic"
// the camera pulls back over the whole continent, all one colour from the Arctic islands down; on "Guatemala" a pin drops
// at its edge and the new country's outline traces round.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, MapRoute, useAt } from "../../flat/map";
import { BORDER_N, BORDER_S, Eraser, Map, Merged, NA, Sea, SEA, SharedBorder, US, flags, mixF } from "./props";

const Rub: React.FC<{ k: number; t: number; on: boolean; show: number }> = ({ k, t, on, show }) => {
  const at = useAt();
  const a = at([-117, 32.5]), b = at([-97.2, 25.9]);
  if (!a || !b) return null;
  const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
  return (
    <g>
      <Merged names={["Canada", US]} />
      {k > 0 ? <Merged names={[US, "Mexico"]} clip={{ x0: -3000, x1: x, y0: -3000, y1: 5000 }} /> : null}
      {show > 0 ? <Eraser x={x} y={y - 50} k={show} rub={on ? 1 : 0} t={t} s={0.9} /> : null}
    </g>
  );
};

const BorderSouth: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const th = m.at("then", 2), me = m.at("mexican", 12), bo = m.at("border", 26), co = m.at("country", 40), ru = m.at("runs", 50), ar = m.at("arctic", 60), wa = m.at("way", 76), gu = m.at("guatemala", 90);
  const k = m.lerp([bo, co], [0, 1]);
  const f = mixF(mixF(BORDER_N, BORDER_S, m.lerp([th - 6, me + 4], [0, 1])), { ...NA, center: [-100, 47], scale: 760 }, m.lerp([ar - 4, ar + 22], [0, 1]));
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={flags()}>
          <Sea />
          <Rub k={k} t={m.t} on={m.t >= bo - 4 && m.t < co} show={1 - m.lerp([co, co + 10], [0, 1])} />
          <SharedBorder a={US} b="Mexico" k={(1 - m.lerp([ar - 6, ar], [0, 1])) * m.lerp([me, me + 8], [0.4, 1])} width={10 + 6 * m.pulse(me, 16)} />
          {m.t > co ? <Merged names={["Canada", US, "Mexico"]} glow={Math.max(m.pulse(co, 14), m.pulse(gu + 4, 20))} /> : null}
          <MapRoute via={[[-100, 20], [-100, 40], [-98, 60], [-95, 72]]} k={m.lerp([ru, ar + 6], [0, 1]) * (1 - m.lerp([wa, wa + 16], [0, 1]))} color="#fff3b0" width={12} dash={false} />
          <MapPin at={[-91.5, 16.0]} k={m.pop(gu)} hit={gu + 8} />
          <MapLabel at={[-90, 13.8]} text="GUATEMALA" size={50} k={m.pop(gu)} />
          <MapLabel at={[-100, 72]} text="ARCTIC" size={54} k={m.pop(ar + 6)} fill="#e8f4fa" />
        </Map>
      </View>
    </Stage>
  );
};
export default BorderSouth;
