// Trench: "वहीं से नीचे की ओर, तीन गहरी खाइयाँ काटी गईं,"
// The same hill (match), the camera lifting off the first mark to high over the slope. "नीचे": from the mark on top two
// chalk lines run out along the hilltop and down the slope, north and south, in a U open to the west; "तीन": closer
// over the hill's back corner, the three lines light one after another, north, east, south, and the rock along them
// starts to sink, carvers hammering in each line and chips thrown out; "खाइयाँ": pulled out wide again, the three
// trenches go on down, deeper and deeper, to the level the court floor will be.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { blowsOf, CamNow, camPath, Carver, ChipBurst, GlowPath, hammerAt, HillDressing, K, Kailasa, KailasaScale, KailasaWorld, k01, motion, onHill, Puff, Scar } from "./props";
import { H, TOP_MARK, TOP_X } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const NZ = 20.5, EXL = TOP_X;
/** the chalk U on the hill: north arm and south arm from the mark */
const CH_N = [...onHill([EXL, 0], [EXL, NZ], 10), ...onHill([EXL, NZ], [-41, NZ], 30).slice(1)];
const CH_S = [...onHill([EXL, 0], [EXL, -NZ], 10), ...onHill([EXL, -NZ], [-41, -NZ], 30).slice(1)];
/** each trench line on its own, lit in turn */
const LINE_N = onHill([EXL - 2, NZ], [-41, NZ], 30, 0.3);
const LINE_E = onHill([EXL, NZ - 2], [EXL, -NZ + 2], 16, 0.3);
const LINE_S = onHill([EXL - 2, -NZ], [-41, -NZ], 30, 0.3);
/** carvers along the lines: where they kneel (x, z) and the way they face (along the line, chisel down into it) */
const CREW: [number, number, number][] = [[24, NZ, Math.PI], [4, NZ, Math.PI], [EXL, 9, -Math.PI / 2], [EXL, -9, Math.PI / 2], [26, -NZ, Math.PI], [8, -NZ, Math.PI]];

const Trench: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const neeche = m.at("नीचे", 25);
  const teen = Math.max(m.at("तीन", 49), neeche + 12);
  const khai = Math.max(m.at("खाइयाँ", 65), teen + 10);
  const tr = 0.42 * k01(f, teen - 2, 16) + 0.58 * k01(f, khai - 2, Math.max(12, end - khai));
  const chalk = 1 - k01(f, teen + 6, 14);
  const pose = camPath(f, [
    K(0, [TOP_X - 4.6, TOP_MARK[1] + 2.7, -4.2], [TOP_X + 0.2, TOP_MARK[1] + 0.55, 0.1], 44),
    K(2, [-55, 80, -90], [8, 10, 2], 48, 24),
    K(teen - 2, [-50, 42, 30], [4, 18, 19], 46, 18),
    K(khai - 4, [-60, 46, 21], [12, 4, 19], 46, 20),
  ], 22, 0.02, end);
  const floorAt = (x: number, z: number) => H(x, z) * (1 - tr);
  return (
    <KailasaWorld f={f} look={pose.look} shadowBox={28} sun={[30, 17, -28]}>
      <CamNow pose={pose} />
      <KailasaScale>
        <Kailasa trench={tr} carve={0} />
        <HillDressing x={TOP_X - 1} z={0} r={9} n={60} f={f} clear={1.8} seed="tp" />
        <Scar at={TOP_MARK} normal={[0, 1, 0]} s={0.35} k={1 - k01(f, teen, 8)} />
        <GlowPath pts={CH_N} k={k01(f, neeche - 2, 18)} r={0.3} chalk opacity={chalk} />
        <GlowPath pts={CH_S} k={k01(f, neeche - 2, 18)} r={0.3} chalk opacity={chalk} />
        {/* the three trenches light in turn as they start to sink */}
        <GlowPath pts={LINE_N} k={k01(f, teen - 2, 8)} r={0.9} opacity={1 - k01(f, khai + 4, 12)} color="#ffb04a" f={f} hit={teen - 2} />
        <GlowPath pts={LINE_E} k={k01(f, teen + 4, 6)} r={0.9} opacity={1 - k01(f, khai + 4, 12)} color="#ffb04a" f={f} hit={teen + 4} />
        <GlowPath pts={LINE_S} k={k01(f, teen + 10, 8)} r={0.9} opacity={1 - k01(f, khai + 4, 12)} color="#ffb04a" f={f} hit={teen + 10} />
        {CREW.map(([x, z, yaw], i) => {
          const y = floorAt(x, z);
          const tip: V3 = [x + Math.cos(yaw) * 0.75, y + 0.1, z - Math.sin(yaw) * 0.75];
          const per = 18 + (i % 3) * 3, ph = i * 5;
          const on = f >= teen - 6;
          return (
            <group key={i}>
              <Carver feet={[x, y, z]} yaw={yaw} tip={tip} swing={on ? hammerAt(f, per, ph) : 1.2} crouch={0.95} tilt={1.1} shirt={i % 2 ? "#e8dcc2" : "#d4c6a6"} cloth={i % 2 ? "#a83c25" : "#d9a33a"} />
              {on && <ChipBurst f={f} at={tip} hits={blowsOf(teen - 6, end, per, ph)} n={5} dir={[0, 1, 0]} spread={1.2} speed={2.4} floor={y} size={0.08} seed={`tr${i}`} />}
              {/* the dust of each blow: what shows the work from up here */}
              {on && blowsOf(teen - 6, end, per, ph).map((h) => <Puff key={h} f={f} at={tip} hit={h} size={1.8} len={30} col="#d6c8ae" />)}
            </group>
          );
        })}
      </KailasaScale>
    </KailasaWorld>
  );
};
export default Trench;
