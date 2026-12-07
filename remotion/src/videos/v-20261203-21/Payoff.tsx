// Payoff: "So nobody has to pull a brake. The rope's own pull is the only thing holding it off."
// The whole car on the studio stage (wide), its ends in the teeth: "nobody": the camera circles the empty car;
// "brake": the ends glow in the teeth; "rope's" (medium): a new rope ties on and pulls; "pull": the spring bows;
// "only": the rope glows as the one link; "holding": the ends ease back off the teeth; "off" (close): the gap, held.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, ELEV, ElevatorCar, glow, HoistRope, Label3D, ropeTie, springShape, Stage3D, TECH, ToothRail } from "../../three/index";
import { STUDIO, k01 } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const brake = m.at("brake", 16);
  const ropes = m.at("rope's", 30);
  const pull = m.at("pull", 40);
  const only = m.at("all", 52);
  const holding = m.at("held", 62);
  const off = m.at("off", 74);
  const end = Math.max(m.end, off + 16);
  const sq = k01(f, pull, Math.max(10, off - pull));
  const tie = ropeTie(sq);
  const top = ELEV.h + 0.2;
  const { span } = springShape(sq);
  const ropeIn = k01(f, ropes, 10);
  const ropeBottom = 6.5 - (6.5 - tie[1]) * ropeIn;
  const keys = direct({}, [
    { at: 0, move: "orbit", center: [0, 1.8, 0], radius: 8, height: 2.4, from: -0.06, to: 0.02, dur: Math.max(10, ropes), fov: 38 },
    { at: ropes, move: "push", look: [0, top + 0.4, 0], dir: [0.3, 0.35, 0.89], to: 4.6, dur: Math.max(10, off - ropes) },
    { at: off, move: "push", look: [ELEV.railX - 0.2, top, 0], dir: [0.25, 0.2, 0.95], to: 2.2, dur: Math.max(10, end - off) },
  ]);
  const ends = k01(f, brake, 6) * (1 - k01(f, holding, 10));
  const gap = k01(f, off - 4, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={STUDIO} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#03050b", near: 8, far: 24 }}>
        <Camera3D keys={keys} seed="v120321-payoff" />
        <ToothRail side={-1} y0={-0.2} height={5.5} lit={0.6 * ends} litAt={top} />
        <ToothRail side={1} y0={-0.2} height={5.5} lit={0.6 * ends} litAt={top} />
        <ElevatorCar squeeze={sq} lit={0.3 * k01(f, pull, 8)} />
        {ropeIn > 0 && <HoistRope top={[0, 7, 0]} bottom={[0, ropeBottom, 0]} taut={f >= only ? 0.4 + 0.6 * k01(f, only, 6) : 0.2} />}
        {ends > 0 && [-1, 1].map((s) => (
          <mesh key={s} position={[s * (span + 0.14), top, 0]} material={glow(TECH.amber, 0.6 * ends)}><sphereGeometry args={[0.12, 12, 10]} /></mesh>
        ))}
        {gap > 0 && (
          <mesh position={[(span + 0.19 + ELEV.railX - 0.09) / 2, top, 0.1]} material={glow(TECH.cyan, 0.9 * gap)}>
            <boxGeometry args={[Math.max(0.01, ELEV.railX - 0.09 - span - 0.19), 0.03, 0.03]} />
          </mesh>
        )}
        <Label3D at={[0, 5.2, 0]} offset={[0.8, 0.2, 0]} text="the rope's pull" start={only} end={end + 10} px={60} color={TECH.amber} align="center" />
        <Label3D at={[span + 0.2, top, 0]} offset={[0.2, -0.7, 0.2]} text="brake held off" start={holding + 4} end={end + 10} px={58} color={TECH.cyan} align="center" />
        <Label3D at={[0, 0.2, 0]} offset={[-1.2, -0.5, 0.4]} text="no one aboard" start={4} end={brake + 10} px={56} color={TECH.white} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Payoff;
