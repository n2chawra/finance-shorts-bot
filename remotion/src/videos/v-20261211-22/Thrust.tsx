// Thrust: "Floating, it can't push off the water. So two big propellers on its back blow it forward."
// Animator (2026-12-11): 3/4 from behind and above, the whole craft hanging on its cushion (medium on "stern3q").
// "Floating": it hangs, drifting; "push": air ripples out under the skirt, nothing grips the water; "water": it slides
// sideways; "two": both ducts light; "propellers" (close on "rudderNear", the cabin roof still behind them): they spin
// up to a blur; "blow": a jet of air streams back out of each duct; "forward" (medium on "stern3q"): it squats, then
// surges forward, nose lifting, the sea racing under it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CushionAir, Focus, glow, HOVER, Stage3D } from "../../three/index";
import { camKeys, Craft, k01, OpenSea, SKY, RecTag } from "./props";

const Thrust: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const floating = m.at("floating", 1);
  const push = m.at("push", 14);
  const water = m.at("water", 26);
  const two = m.at("two", 40);
  const props = m.at("propellers", 50);
  const blow = m.at("blow", 60);
  const forward = m.at("forward", 70);
  const drift = 0.25 * k01(f, water, 20) * (1 - k01(f, forward, 16));
  let spin = 0;
  for (let x = 0; x < f; x++) spin += 0.05 + 1.15 * k01(x, props, 12);
  // squat back (anticipation), then the surge forward with the nose lifting, settling level
  const lurch = -0.12 * k01(f, forward - 4, 5) * (1 - k01(f, forward + 2, 8)) + 0.35 * k01(f, forward + 2, 14);
  const pitch = 0.035 * k01(f, forward + 2, 8) * (1 - k01(f, forward + 14, 16));
  const travel = f < forward ? 0.004 * f : 0.004 * forward + (f - forward) * 0.09;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={0.7} dof={0.5} blur={1} light={0.9} threshold={0.92} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1122-props" />
        <Focus at={f >= props && f < forward ? [-2.0, 1.2, 0] : [-0.6, 0.6, 0]} range={5} />
        <directionalLight position={[-5, 9, 6]} intensity={1.4} color="#fff6e6" />
        <OpenSea f={f} travel={travel} />
        <group position={[lurch, 0, 0]} rotation-z={pitch}>
        <Craft f={f} hit={[two, forward]} pos={[0, 0, drift]} fan={f * 1.1} props={spin} propLit={k01(f, two, 6)} spray={f >= floating ? 0.6 + 0.4 * k01(f, forward, 10) : 0.4} air={1} />
        </group>
        {f >= push && <CushionAir k={0.6 * (1 - k01(f, two, 12))} t={f} escape={1.2} seed="pr" />}
        {f >= blow && HOVER.props.map((pp, i) => (
          <group key={i} position={[pp[0] - 0.5 + lurch, 0.55 + 0.81, pp[2] + drift]}>
            {Array.from({ length: 14 }, (_, j) => {
              const u = ((f - blow) * 0.06 + j / 14) % 1;
              return <mesh key={j} position={[-u * 3.2, 0.08 * Math.sin(j * 2.1), 0.08 * Math.cos(j * 1.7)]} material={glow("#bfe8ff", 0.6 * (1 - u))}><sphereGeometry args={[0.05 + 0.1 * u, 8, 6]} /></mesh>;
            })}
          </group>
        ))}
      </Stage3D>
    </Freeze>
  );
};
export default Thrust;
