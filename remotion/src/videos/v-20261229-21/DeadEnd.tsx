// DeadEnd: "That's rare. Most military cargo planes open only at the back, so whatever drives in reverses out."
// A generic rear-loading military cargo jet drawn as a blue x-ray on a dark blueprint apron, seen from above and behind
// the right side. "rare": the x-ray jet draws in, its nose shut; "military": a military truck drives up its rear ramp;
// "only": the one rear door glows cyan and the front of the bay turns into a red wall; "back": the camera moves up the
// bay as the truck reaches the wall and stops with a jolt; "reverses": its white reversing lamps blink and it backs all
// the way down the bay and out, a dashed arrow pointing back the way it came.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, Stage3D, TECH } from "../../three/index";
import { Galaxy, GAL } from "../../three/Galaxy";
import { ArmyTruck } from "../../three/Convoy";
import { Easing, Freeze } from "remotion";
import { anchors, DashPath, IllTag, k01, keys, onRamps, pose } from "./props";

const DeadEnd: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rare = m.at("rare", 2);
  const military = m.at("military", 14);
  const only = m.at("only", 30);
  const back = m.at("back", 46);
  const reverses = m.at("reverses", 60);
  const end = p.beat.frames;
  // the truck: from behind the jet up the rear ramp to the shut front wall, a jolt, then all the way back out
  const wallX = GAL.front - 1.0 - 3.6;
  const x = keys(f, [[military - 4, -34], [back + 4, wallX], [reverses + 2, wallX], [end, -30]], (t) => t);
  const jolt = Math.max(0, 1 - Math.abs(f - back - 6) / 5);
  // sealed jet: standing (not knelt), only the tail open
  const rp = onRamps(x, 0);
  const A = anchors(0);
  const blink = f > reverses ? (Math.floor((f - reverses) / 6) % 2 === 0 ? 1 : 0.2) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={{ reflect: true, grid: true }} bloom={0.6} dof={0.05} blur={0.5} light={0.8} keyFrom={[40, 60, 40]} shadowBox={50}
        overlay={<IllTag top={250} text="MOST MILITARY CARGO JETS" />}>
        <Camera3D keys={[pose(A.ghost!, 2.1, 0), pose(A.ghost!, 1.95, back - 12), { ...pose(A.front!, 1, Math.min(end - 2, back + 46)), ease: Easing.inOut(Easing.cubic) }]} seed="v2921-dead" />
        <Focus at={f < back ? A.ghost!.look : A.front!.look} range={30} />
        <Galaxy f={f} kneel={0} sealed ghost={k01(f, rare - 4, 10) > 0.3 ? 1 : 0} aft={1} aftRamp={1} wall={k01(f, only, 10)} aftSeam={k01(f, only - 2, 8) * (1 - 0.5 * k01(f, back, 20))} hit={[only]} />
        <group position={[x - 0.15 * jolt, rp.y, 0]} rotation-z={rp.pitch}>
          <ArmyTruck roll={x} reverse={blink} brake={jolt > 0 || f > back + 6 ? 1 : 0} />
        </group>
        <Label3D at={[GAL.front - 1.0, GAL.floorY + 2.5, 0]} offset={[2, 4, 3]} text="DEAD END" start={only + 4} px={54} color="#ff6a5a" dot={0.15} />
        <Label3D at={[GAL.rearX - 3, 1.5, 0]} offset={[-3, 4, 3]} text="ONLY DOOR" start={only + 2} end={reverses + 30} px={50} color="#5fe3ff" dot={0.15} />
        <DashPath pts={[[wallX - 4, GAL.floorY + 3.6, 0], [GAL.rearX - 14, 3.6, 0]]} k={k01(f, reverses + 2, 30)} f={-f} color="#ffffff" w={0.45} />
        <Label3D at={[x - 3.4, rp.y + 1.1, 0]} offset={[-2, 2.5, 2.5]} text="REVERSE" start={reverses + 4} px={50} color={TECH.white} dot={0.1} />
      </Stage3D>
    </Freeze>
  );
};
export default DeadEnd;
