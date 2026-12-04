// "The Americas slide back east, until New York presses against the coast of Africa." Both Americas glow at the edge
// and slide east as plates, the Atlantic shrinking behind them; the New York pin rides the coast; it bumps into Africa
// with a jolt and the two pins sit side by side.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, driftPoint } from "../../flat/map";
import { Counter, NA_M, NY, PlateMap, RED, SEA, between } from "./props";

const Americas: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const tn = m.at("then", 0), am = m.at("americas", 4), sl = m.at("slide", 12), ea = m.at("east", 22), ny = m.at("york", 44), pr = m.at("presses", 56), af = m.at("africa", 76);
  const cl = m.at("closing", 30);
  const k = m.lerp([sl, pr + 4], [0, 1]);
  const s = { af: 1, na: k, sa: k, edge: m.lerp([am, am + 8], [0, 1]) };
  const jolt = m.pulse(pr + 4, 6);
  const nyNow = driftPoint(NY, NA_M.from, NA_M.future, k);
  const cam = between({ center: [-40, 22], scale: 520 }, { center: [-16, 28], scale: 760 }, m.lerp([ny - 4, pr + 10], [0, 1]));
  return (
    <Stage p={p} bg={"#3a7a90"} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01) + jolt * 0.02} cy={960}>
        <PlateMap cam={cam} s={s}>
          <MapPin at={nyNow} k={1 + 0.3 * m.pulse(ny + 4, 8)} color={RED} />
          <MapLabel at={[nyNow[0], nyNow[1] + 5]} text="NEW YORK" size={46} k={1} />
          <MapLabel at={[2, 18]} text="AFRICA" size={54} k={m.pop(af)} />
          {m.t < pr ? <MapLabel at={[-35, 18]} text="ATLANTIC" size={52} k={m.lerp([cl, pr], [1, 0.01])} /> : null}
        </PlateMap>
      </View>
      <Flash k={jolt * 0.25} />
      <Counter value="ROUGHLY" label="ONE MODEL" k={0.85 + 0.15 * m.pop(tn)} />
    </Stage>
  );
};
export default Americas;
