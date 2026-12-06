// "So Russia sold it to the one buyer that would keep Britain out: the United States." North America wide: on "sold"
// a SOLD stamp slams onto Alaska; on "buyer" the United States lights up to the south-east; on "keep" a barrier of
// posts rises along the border with British land; on "out" the British ships turn back south; on "States" the
// American flag spreads over Alaska.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stamp, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AK_MID, On, PMap, RU_FILL, SEA, UK_FILL, US_FILL, Warship, mixF, type LL, ChartGrain } from "./props";

const BORDER: LL[] = [[-141, 69.6], [-141, 66], [-141, 62.5], [-141, 60.3], [-137.5, 59.2], [-134.5, 58.2], [-132, 56], [-130.3, 54.8]];

const Buyer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const so = m.at("sold", 4), bu = m.at("buyer", 24), ke = m.at("keep", 44), ou = m.at("out", 60), st = m.at("states", 80);
  const f = mixF({ center: [-135, 58], scale: 1000 }, { center: [-132, 54], scale: 700 }, m.lerp([bu, st], [0, 1]));
  const usk = m.lerp([st, st + 18], [0, 1]);
  const back = m.lerp([ou, ou + 30], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <PMap f={f} colors={{
          Alaska: { fill: usk > 0.4 ? US_FILL : RU_FILL, k: 1, flag: usk > 0.4 ? "United States of America" : undefined, paint: usk > 0.4 ? usk : undefined, from: AK_MID },
          Canada: { fill: UK_FILL, k: 1 },
          "United States of America": { fill: US_FILL, k: m.lerp([bu, bu + 12], [0, 1]), trace: m.lerp([bu, bu + 26], [0, 1]), flag: "United States of America" },
        }}>
          {BORDER.map((ll, i) => <On key={i} at={ll} draw={(x, y) => {
            const k = m.lerp([ke + i * 2, ke + i * 2 + 8], [0, 1]);
            return k > 0 ? <g><rect x={x - 9} y={y - 60 * k} width={18} height={60 * k} fill="#8a5a30" stroke="#1d1a2b" strokeWidth={4} /><circle cx={x} cy={y - 60 * k} r={7} fill="#f2b134" stroke="#1d1a2b" strokeWidth={3} /></g> : null;
          }} />)}
          {[0, 1].map((i) => <On key={i} at={[-133 - i * 1.5, 52.5 - i * 1.2]} draw={(x, y) => <Warship x={x} y={y + back * 180} s={0.75} flag="United Kingdom" dir={back > 0.05 ? 1 : -1} k={1 - m.lerp([ou + 24, ou + 34], [0, 1])} t={m.t + i * 8} />} />)}
          <MapLabel at={[-112, 44]} text="UNITED STATES" size={48} k={m.pop(bu + 4)} hit={st} />
          <On at={AK_MID} draw={(x, y) => <Stamp x={x} y={y - 40} text="SOLD" size={84} k={m.pop(so)} out={st} />} />
        </PMap>
      </View>
      <ChartGrain />
    </Stage>
  );
};
export default Buyer;
