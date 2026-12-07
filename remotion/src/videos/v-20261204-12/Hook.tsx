// Hook: "One model: Pangaea returns, and New York hits Africa." The world map over the
// Atlantic from frame 0, every coast glowing; PANGAEA writes on; arrows on the Americas point east; the counter starts;
// a pin on New York; North America slides a step east; Africa lights and a pin drops on Morocco.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ATL, ATL_CLOSE, Arrow, Counter, NA_M, PlateMap, RED, RidingPin, SEA, between } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const md = m.at("model", 4), pg = m.at("pangaea", 10), co = m.at("returns", 20), dy = md, ny = m.at("york", 32), ri = m.at("hits", 40), af = m.at("africa", 48);
  const s = { na: m.lerp([ri, af + 20], [0, 0.18]), sa: m.lerp([ri, af + 20], [0, 0.12]), edge: 0.6 + 0.4 * m.wave(30, 1) };
  return (
    <>
      <Stage p={p} bg={SEA} vignette={0.35}>
        <View zoom={1.0 + m.wave(90, 0.008)} cy={960}>
          <PlateMap cam={between(ATL, ATL_CLOSE, m.lerp([ny - 6, m.end], [0, 1]))} s={s}>
            <MapLabel at={[-30, 58]} text="PANGAEA" size={72} k={m.pop(pg)} type={m.lerp([pg, pg + 14], [0, 1])} fill="#ffd84a" />
            <Arrow at={[-95, 40]} deg={0} k={m.pop(co)} />
            <Arrow at={[-62, -10]} deg={0} k={m.pop(co + 4)} />
            <RidingPin at={[-74, 40.7]} mv={NA_M} s={s} plate="na" k={m.pop(ny)} color={RED} />
            <MapLabel at={[-74, 47]} text="NEW YORK" size={48} k={m.pop(ny + 3)} />
            <MapLabel at={[-4, 24]} text="AFRICA" size={52} k={m.pop(af + 3)} />
          </PlateMap>
        </View>
        {m.t >= dy ? <Counter value="TODAY" label="ONE MODEL · MILLION YEARS" k={m.pop(dy)} /> : null}
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Hook;
