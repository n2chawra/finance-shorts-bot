// Hook: "Why did Concorde move {fact1} tons of fuel mid-flight?"
// Frame 0: the whole Concorde from ahead and above (the hero view: nose low, delta wing across the frame, fin high),
// flying over a dusk cloud sea, its skin see-through, the front tanks glowing full. "Why": it surges forward;
// "Concorde": CONCORDE writes on beside the nose; "move": the pumps light and a stream of fuel races down the belly to
// the tail while the front tanks drain; "fuel": one slow push toward the back half as the tail tank fills, the tons
// counting up beside it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, CONC, FigLabel3D, Focus, Label3D, TECH, type CamKey } from "../../three/index";
import { HERO, IllTag, k01, pose, Sky } from "./props";

type Params = { fig?: { tons?: string } };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const whyW = m.at("why", 12);
  const name = m.at("concorde", 28);
  const moved = m.at("moved", 44);
  const fuel = m.at("backwards", 76);
  const fov = 38;
  // one move: a slow drift from the start, then a push toward the tail half as "fuel" is said (one size change)
  const keys: CamKey[] = [
    { f: 0, ...pose(HERO.look, HERO.dir, HERO.d + 0.8), fov },
    { f: fuel - 4, ...pose(HERO.look, HERO.dir, HERO.d), fov },
    { f: Math.min(m.end - 2, fuel + 30), ...pose([-1.2, -0.3, 0.4], HERO.dir, HERO.d * 0.78), fov },
  ];
  const flow = k01(f, moved, 8);
  const drain = k01(f, moved + 4, Math.max(20, m.end - moved));
  const surge = k01(f, whyW, 10) * (1 - k01(f, whyW + 10, 16));
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={[whyW, name, moved, fuel]} pitch={0.03 + 0.01 * Math.sin(f / 14)} at={[0.5 * surge, 0.05 * Math.sin(f / 18), 0]} speed={0.9 + 0.5 * k01(f, whyW, 12)}
        plane={{ see: 1, front: 1 - 0.75 * drain, rear: 0.08 + 0.85 * k01(f, moved + 14, Math.max(24, m.end - moved - 14)), flow, dir: 1, dotR: 0.12,
          frontPumps: k01(f, moved, 6), rearN: f > moved + 16 ? 4 : 0, burn: 0.7 + 0.3 * k01(f, whyW, 8) }}
        overlay={<><IllTag /><SourceLine p={p} /></>}>
        <Camera3D keys={keys} seed="v1622-hook" />
        <Focus at={[0, 0, 0]} range={10} />
        <Label3D at={[0.6, -0.2, 0.4]} offset={[0, 0.2, 2.6]} text="CONCORDE" start={name} end={fuel + 2} px={70} color={TECH.white} />
        {fig.tons && <FigLabel3D fig={fig.tons} caption="tons of fuel" at={[CONC.rear[0] + 0.4, 0.3, 2.3]} start={fuel} count={22} px={110} color={TECH.amber} />}
      </Sky>
    </Freeze>
  );
};
export default Hook;
