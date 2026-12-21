// Payoff: "Each engine is rated at {fact1} pounds of thrust. And up here? At {fact3} feet, less than
// {fact4} of the push comes from the engine itself. The rest comes from the cone and the inlet, squeezing the air."
// The Blackbird at the edge of space over the curved Earth. "rated": the thrust figure stamps on a plate on the near pod;
// "pounds": both afterburners flare and the jet surges; "up": it climbs; "here": the curved horizon rises into view; "feet" (medium on the
// nose): an altimeter by the cockpit rolls and the altitude lands; "push": the thrust bar over the pod splits into a small
// amber engine slice and a big cyan one; "itself" (close on the bar): the share lands on the small slice; "cone": the
// cone and inlet light cyan; "squeezing" (medium on the mouth): the air dots pack in round the cone.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Altimeter3D, Camera3D, FigLabel3D, Focus, mat, TECH, ThrustBar3D, type CamAnchor } from "../../three/index";
import { glideKeys, HERO, IllTag, k01, podAt, Sky } from "./props";

type Params = { fig?: { thrust?: string; alt?: string; share?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const rated = m.at("makes", 4);
  const pounds = m.at("pounds", 30);
  const thrust = m.at("thrust", 36);
  const doing = m.at("up", 50);
  const here = m.at("here", 60);
  const feet = m.at("feet", 80);
  const less = m.at("less", 100);
  const push = m.at("push", 110);
  const itself = m.at("itself", 130);
  const cone = m.at("cone", 160);
  const squeezing = m.at("squeezing", 180);
  const bar = podAt(3.0);
  // the gauge stands above the near pod; the altimeter is a small dial on a post by the canopy (never the whole frame)
  const BAR: V = [bar[0] + 0.6, 2.3, bar[2] + 0.6];
  const NOSE: V = [4.2, 1.25, 0.7];
  // the jet banks toward the camera so its planform reads against the curved Earth; anything tied to it is rolled too
  const ROLL = 0.32;
  const R = (v: V): V => [v[0], v[1] * Math.cos(ROLL) - v[2] * Math.sin(ROLL), v[1] * Math.sin(ROLL) + v[2] * Math.cos(ROLL)];
  const PLANE_H: CamAnchor = { look: [-0.2, 0.4, 0.4], dir: [0.9, 0.42, 1.0], d: 17 };
  const A: Record<string, CamAnchor> = {
    plane: PLANE_H,
    nose: { look: R([3.6, 0.9, 0.5]), dir: [0.75, 0.5, 1], d: 20 },
    bar: { look: R([BAR[0], BAR[1] - 0.3, BAR[2]]), dir: [0.8, 0.5, 1.0], d: 17 },
    mouth: { ...HERO, look: R(HERO.look), d: 17 },
  };
  const climb = 0.04 + 0.06 * k01(f, doing, 30);
  const barIn = k01(f, less - 6, 12);
  return (
    <Freeze frame={f}>
      <Sky f={f} high earth roll={ROLL + 0.03 * Math.sin(f / 20)} inPlane={<>
        <group position={NOSE} rotation-y={0.65}>
          <mesh position={[0, -0.35, -0.05]} material={mat("brushed", "#3a3f48")}><boxGeometry args={[0.08, 0.5, 0.08]} /></mesh>
          <group rotation-x={-0.25} scale={0.42 * (0.6 + 0.4 * k01(f, here, 14))}><Altimeter3D k={k01(f, feet, 24)} lit={k01(f, feet + 20, 4)} /></group>
        </group>
        {barIn > 0.01 && (
          <group position={BAR} rotation-y={0.68} rotation-x={-0.3}>
            <group scale={1.25 * barIn}><ThrustBar3D soft fill={k01(f, less, 12)} split={k01(f, push, 12)} share={0.2} lit={k01(f, itself, 6)} f={f} /></group>
          </group>
        )}
        </>} at={[0, 0.6 * k01(f, here, 24), 0]} hit={[pounds, thrust, push]} pitch={climb} speed={1.4}
        plane={{ cut: 1, spike: 1, burn: 0.5 + 0.3 * k01(f, pounds, 8) + 0.2 * k01(f, thrust, 8), air: k01(f, cone, 10), airProps: { slow: 1, hot: 1, bypass: 0.85 }, pod: { spikeLit: k01(f, cone, 10), shock: k01(f, cone, 10), compLit: 0.2 } }}
        overlay={<IllTag />}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 40)} seed="v2121-payoff" />
        <Focus at={f < feet ? PLANE_H.look : f < itself ? R(NOSE) : f < cone ? R(BAR) : R(HERO.look)} range={10} />
        {fig.thrust && <FigLabel3D fig={fig.thrust} caption="pounds of thrust, each engine" at={R([podAt(2)[0], 2.4, podAt(2)[2] + 1.6])} start={rated} count={18} end={feet} px={96} color={TECH.white} />}
        {fig.alt && <FigLabel3D fig={fig.alt} caption="feet" at={R([NOSE[0], NOSE[1] + 0.9, NOSE[2] + 0.2])} start={feet + 6} count={20} end={push + 10} px={96} color={TECH.amber} />}
        {fig.share && <FigLabel3D fig={fig.share} caption="from the engine itself" at={R([BAR[0] + 1.0, BAR[1] + 1.25, BAR[2] + 0.9])} start={itself} count={14} end={squeezing} px={100} color={TECH.amber} />}
      </Sky>
    </Freeze>
  );
};
type V = [number, number, number];
export default Payoff;
