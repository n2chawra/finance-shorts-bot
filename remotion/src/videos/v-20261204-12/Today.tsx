// "Today that ocean is still growing, a little wider every year, pushing America and Europe further apart." The counter
// flips to TODAY; ATLANTIC writes on; the ridge down the ocean's middle glows and pulses; arrows push North America west
// and Europe east and stretch apart.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ATL, Arrow, At, Counter, GOLD, PlateMap, SEA, between } from "./props";

const RIDGE: [number, number][] = [[-30, 62], [-29, 52], [-34, 42], [-38, 32], [-44, 22], [-38, 12], [-26, 2], [-14, -8], [-13, -22], [-14, -36]];

const Today: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const li = m.at("little", 44), yr = m.at("year", 56), td = m.at("today", 2), oc = m.at("ocean", 12), gr = m.at("growing", 30), am = m.at("america", 70), eu = m.at("europe", 82), ap = m.at("apart", 96);
  const ridge = m.lerp([gr, gr + 14], [0, 1]);
  const stretch = m.lerp([ap, ap + 12], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960}>
        <PlateMap cam={between(ATL, { center: [-38, 34], scale: 650 }, m.lerp([am - 6, am + 14], [0, 1]))} s={{}}>
          {ridge > 0 ? RIDGE.slice(0, Math.max(2, Math.ceil(RIDGE.length * ridge))).map((c, i, a) => i === 0 ? null : (
            <At key={i} ll={a[i - 1]!}>{(x1, y1) => <At ll={c}>{(x2, y2) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={GOLD} strokeWidth={10 + 4 * m.wave(20, 1) + 8 * m.pulse(li + 4, 8)} strokeLinecap="round" opacity={0.85} />}</At>}</At>
          )) : null}
          <MapLabel at={[-48, 30]} text="ATLANTIC" size={56} k={m.pop(oc)} />
          <Arrow at={[-58, 44]} deg={180} k={m.pop(am)} len={150 + 60 * stretch} />
          <Arrow at={[-14, 46]} deg={0} k={m.pop(eu)} len={150 + 60 * stretch} />
          <MapLabel at={[-78, 50]} text="AMERICA" size={48} k={m.pop(am + 2)} />
          <MapLabel at={[12, 54]} text="EUROPE" size={48} k={m.pop(eu + 2)} />
        </PlateMap>
      </View>
      <Counter value="TODAY" label="MILLION YEARS" k={m.pop(td) - 0.12 * m.pulse(yr + 3, 6)} />
    </Stage>
  );
};
export default Today;
