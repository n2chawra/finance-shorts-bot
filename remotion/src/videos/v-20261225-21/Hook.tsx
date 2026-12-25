// Hook: "Union Pacific's Big Boy bends in the middle," (the line runs on into Never, the same shot).
// Frame 0 (flash-forward of "curve"): close from above on the middle of the engine already on the curve, the front wheel
// set swung out sideways from under the dead-straight black boiler, lit amber. On "Pacific's" a white flash cuts to the
// hook's own run: the same close framing, the engine still on the straight. "Boy": the camera rises to the whole engine
// and tender, BIG BOY writes on over it. "bends": the front engine reaches the curve and kinks to follow it,
// tinting blue against the orange rear half; "middle": the hinge between them glows.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { aerial, Ask, BigWord, gapPoint, camKeys, CurveStage, IllTag, k01, openClock, openRun, place, pulse, V } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const { g } = openClock(p);
  const run = openRun(p);
  const flashEnd = m.at("pacific", 10);
  const boy = m.at("bigboy", 30);
  const bends = m.at("bends", 48);
  const middle = m.at("middle", 66);
  const flash = f < flashEnd;
  const s = flash ? 2 + V * f : run.s(g);
  const pl = place(s, run.r);
  const full = place(2, run.r).swing;
  const split = flash ? 0 : 0.85 * k01(f, bends, 12);
  return (
    <CurveStage hit={[bends, middle]} f={f} pl={pl} r={run.r} mood="gold"
      loco={{ split, highlight: flash ? ["frontDrivers", "leadTruck"] : f >= middle ? ["hinge"] : [], hot: flash ? 0.6 : k01(f, middle, 8) }}
      overlay={<>
        <IllTag curve />
        <BigWord text="BIG BOY" k={k01(f, boy, 14)} top={420} />
        {/* the cut out of the flash-forward */}
        <div style={{ position: "absolute", inset: 0, background: "#fff6e6", opacity: pulse(f, flashEnd, 5) * 0.85 }} />
      </>}>
      <Camera3D keys={camKeys(p, aerial(full))} seed="v2521-hook" />
      <Focus at={f < boy ? [8.5, 1.5, 0] : [2, 2, 0]} range={30} />
      {/* the open question lands on the gap on "middle" and stays through the swing beat */}
      {!flash && <Ask at={gapPoint(pl.swing)} start={middle} offset={[0, 3.2, 0]} />}
      {/* "middle": a warm light swells in the gap over the hinge, where the two halves meet */}
      <pointLight position={gapPoint(pl.swing)} intensity={60 * k01(f, middle, 8) * (flash ? 0 : 1)} distance={9} color="#ffb340" />
    </CurveStage>
  );
};
export default Hook;
