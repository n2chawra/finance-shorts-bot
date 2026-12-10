// Hook: "A Boeing jet's toilet flushes with almost no water."
// The cut-open airliner's lavatory (medium). "Boeing": the cabin lights come up; "jet's": the lavatory light flicks on;
// "toilet": the lid lifts; "flushes": the button presses in and lights; "almost" (close on the bowl): a thin ring of
// rinse water; "water": the valve snaps and the bowl empties.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, PlaneSet, T } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const boeing = m.at("boeing", 2);
  const jets = m.at("jets", 10);
  const toilet = m.at("toilet", 18);
  const flushes = m.at("flushes", 28);
  const almost = m.at("almost", 44);
  const water = m.at("water", 60);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.55}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1022-hook" />
        <Focus at={[T[0], 0.4, T[2]]} range={2} />
        <pointLight position={[T[0], 2.0, 0.6]} intensity={0.6 + 1.4 * k01(f, jets, 6)} distance={6} color="#fff3dc" />
        <PlaneSet f={f} hit={[flushes, water]} lights={0.3 + 0.5 * k01(f, boeing, 8)} lid={k01(f, toilet, 10)} press={k01(f, flushes, 4) * (1 - k01(f, flushes + 10, 6))}
          panelLit={f >= flushes ? 0.8 : 0} rinse={f >= almost ? (f - almost) / 30 : 0} valve={f >= water ? 1 - k01(f, water + 12, 6) : 0} waste={k01(f, water, 6)} valveLit={f >= water ? 0.6 : 0} />
        <Label3D at={[T[0] + 0.45, 1.05, T[2] - 0.6]} offset={[0.4, 0.4, 0.3]} text="flush" start={flushes + 2} px={58} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
