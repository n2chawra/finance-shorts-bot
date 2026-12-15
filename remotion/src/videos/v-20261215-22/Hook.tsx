// Hook: "SpaceX's biggest booster doesn't land on legs."
// Frame 0: the whole steel booster dropping toward the tower at night on its lit middle engines, the arms open beside
// it (medium on "hero"). "SpaceX's": its name writes on; "biggest": the flames flare; "booster": the camera glides
// down a little to its base and parks (still medium); "land": ghost landing legs fold out under it; "legs": the legs
// turn red and fold away: no legs, only flames.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type CamAnchor } from "../../three/index";
import { GhostLegs, glideKeys, HERO, HERO_LOW, IllTag, k01, pulse, Pad } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sx = m.at("spacex", 2);
  const big = m.at("biggest", 10);
  const booster = m.at("booster", 18);
  const land = m.at("land", 30);
  const legs = m.at("legs", 40);
  // falling, braking: fast at first, slowing as the flames flare (ease out)
  const y = 17 - 5.6 * k01(f, 0, m.end + 20, (t) => 1 - (1 - t) * (1 - t));
  const A: Record<string, CamAnchor> = { hero: HERO, low: HERO_LOW };
  const unfold = k01(f, land, 14) * (1 - k01(f, legs + 6, 14));
  const red = k01(f, legs, 6);
  return (
    <Freeze frame={f}>
      <Pad f={f} at={[0, y, 0]} tilt={0.012 * Math.sin(f / 17)} close={0} engines="centre" plume={1 + 0.5 * pulse(f, big + 4, 12) + 0.3 * pulse(f, legs + 4, 12)} gimbal={0.12 * Math.sin(f / 11)} hit={[big, legs]} towerHit={land}
        overlay={<><IllTag /><SourceLine p={p} /></>}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end)} seed="v1522-hook" />
        <Focus at={[0, y + 4, 0]} range={16} />
        <pointLight position={[0, 1, 0]} intensity={200 + 300 * pulse(f, big + 4, 14) + 200 * k01(f, land, 10)} distance={30} color="#ffb060" />
        <GhostLegs y={y} unfold={unfold} red={red} on={k01(f, land, 6) * (1 - k01(f, legs + 10, 12))} />
        <Label3D at={[0.9, y + 7.5, 0.9]} offset={[1.2, 0.8, 0.6]} text="SpaceX" start={sx} end={m.end + 30} px={76} color={TECH.white} />
      </Pad>
    </Freeze>
  );
};
export default Hook;
