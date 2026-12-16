// Lift: "Like a seesaw, its weight balances on one point, where the lift of its wing pushes up."
// The hook's hero view (the whole plane from ahead and above, over the cloud sea). "Like": the plane rocks nose down,
// nose up, like a seesaw (a curved arrow at the nose swings with it, rings pulse at the pivot), and slowly settles; "weight": an amber weight drops onto the fuselage and WEIGHT writes on;
// "balances": the rocking stops dead on it; "point": a ring opens round that one point; "lift": a blue line runs across
// the wing under it and two blue arrows rise off the wing; "wing": the delta wing lights blue. One slow push in.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CONC, Focus, Label3D, type CamKey } from "../../three/index";
import { OTHER, IllTag, k01, LiftBar, NoseArc, PointRing, pose, pulse, Sky } from "./props";

const Lift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const like = m.at("like", 10);
  const weight = m.at("weight", 46);
  const bal = m.at("balances", 54);
  const point = m.at("point", 79);
  const lift = m.at("lift", 105);
  const wing = m.at("wing", 120);
  // the seesaw: a slow rock about the middle, damped, stopped dead once it "balances"
  const t = Math.max(0, f - like);
  const settle = 1 - k01(f, bal, 14);
  const rock = f < like ? 0 : 0.22 * Math.sin(t / 9) * Math.exp(-t / 90) * settle;
  const X = CONC.liftSub;
  const fov = 38;
  const keys: CamKey[] = [
    { f: 0, ...pose(OTHER.look, OTHER.dir, OTHER.d), fov },
    { f: weight - 4, ...pose(OTHER.look, OTHER.dir, OTHER.d), fov },
    { f: weight + 40, ...pose([X + 0.4, -0.3, 0], OTHER.dir, OTHER.d * 0.8), fov },
  ];
  return (
    <Freeze frame={f}>
      <Sky f={f} hit={[like, weight, bal, lift]} pitch={0.02 + rock} high speed={0.9}
        plane={{ cg: k01(f, weight - 2, 10), cgX: X, onTop: 1, markerScale: 2.0, wingLit: k01(f, wing, 12), burn: 0.7 }}
        inPlane={<>
          <LiftBar x={X} k={k01(f, lift - 2, 14)} lit={pulse(f, lift + 8, 10)} f={f} />
          <PointRing x={X} k={k01(f, point, 24)} y={0.9} />
          {/* the seesaw read from above: a curved arrow at the nose swings down and up with the rock, a pivot ring at the middle */}
          <NoseArc k={Math.min(1, Math.abs(rock) / 0.12)} color={rock < 0 ? "#ff6a4a" : "#59ff8a"} up={rock > 0} x={4.0} />
          {f >= like && f < bal + 10 && <PointRing x={X} k={((f - like) % 24) / 24} y={0.9} color="#ffffff" grow={0.8} />}
        </>}
        overlay={<IllTag />}>
        <Camera3D keys={keys} seed="v1622-lift" />
        <Focus at={[X, 0, 0]} range={10} />
        <Label3D at={[X, 1.2, 0]} offset={[0, 0.4, -2.4]} text="WEIGHT" start={weight + 4} px={60} color={CONC.colors.cg} />
        <Label3D at={[X + 0.2, -0.1, -1.0]} offset={[1.6, 0.2, -1.6]} text="LIFT" start={lift + 6} px={60} color={CONC.colors.lift} />
      </Sky>
    </Freeze>
  );
};
export default Lift;
