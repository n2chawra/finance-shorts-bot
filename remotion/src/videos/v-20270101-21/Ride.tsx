// Ride (payoff): "pushing it up. At {fact3} feet, the bomber was riding the same shock wave that drags every other supersonic jet back."
// Beside the bomber, high: the shock glowing under it like a ramp. "pushing": the bomber lifts on the amber cushion;
// "feet": the altimeter by the nose reads its figure; "bomber": the wave glows; "riding" (wide): the camera pulls out,
// the white jet sitting on the glowing wave; "wave": the wave's edge ripples as it rides.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Altimeter3D, Camera3D, FigLabel3D, Focus, TECH, xray } from "../../three/index";
import { Tomcat } from "../../three/Tomcat";
import { A, glideKeys, IllTag, k01, pulse, Sky } from "./props";

type Params = { fig?: { alt?: string } };

const Ride: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const pushing = m.at("pushing", 2);
  const at = m.at("at", 36);
  const feet = m.at("feet", 62);
  const bomber = m.at("bomber", 40);
  const riding = m.at("riding", 56);
  const wave = m.at("wave", 90);
  const drags = m.at("drags", 110);
  const jet = m.at("jet", 130);
  const ghost = k01(f, drags, 10);
  const fall = 0.12 * Math.max(0, f - jet);
  const lift = 0.7 * k01(f, pushing, 18);
  return (
    <Freeze frame={f}>
      <Sky f={f} speed={2.4} high={1} stars ground={-70} lift={lift} pitch={0.03 * k01(f, pushing, 18)}
        plane={{ droop: 1, shock: 1, shockGlow: 0.6 + 0.4 * k01(f, bomber, 10), shockFlare: 0.5 * k01(f, bomber, 10) + 0.5 * pulse(f, wave + 4, 14) + 0.15 * Math.sin(f / 5) * k01(f, wave, 8), wallLit: 0.5, lift: 1 - k01(f, riding, 20), burn: 0.9, trail: 0.7 }} hit={[pushing, riding]}
        air={{ f, n: 240, size: 0.07, speed: 0.22, squeeze: 1, trap: 1, leak: 1 }}
        overlay={<IllTag top={170} />}>
        <Camera3D keys={glideKeys(p, m.at, { side: { look: [-1.2, -0.7, 0], dir: [0.7, -0.15, 1], d: 18 }, whole: A.whole }, m.end, 48)} seed="v0121-ride" />
        <Focus at={A.whole.look} range={14} />
        <group position={[0.6, 0.45 + lift, 2.8]} rotation-y={0.5} scale={0.6 * k01(f, at, 10, Easing.out(Easing.back(1.6)))}>
          <Altimeter3D k={k01(f, at, Math.max(10, feet - at + 10))} lit={k01(f, feet + 12, 6)} />
        </group>
        {/* an ordinary supersonic jet beside it: its shock trails behind like a brake, and it falls back */}
        {ghost > 0.02 && (
          <group position={[-1.5 - fall, -2.8, -3.2]}>
            <group scale={0.32}><Tomcat ghost={1} sweep={68} gear={0} burn={0.8} hit={[drags]} /></group>
            <mesh position={[-3.2, 0, 0]} rotation-z={Math.PI / 2} material={xray("#ff4a4a", 0.35 + 0.5 * ghost)}><coneGeometry args={[1.6, 5, 32, 1, true]} /></mesh>
          </group>
        )}
        {fig.alt && <FigLabel3D fig={fig.alt} caption="FEET" at={[0.6, 1.3 + lift, 2.8]} start={feet} count={16} px={84} color={TECH.amber} />}
      </Sky>
    </Freeze>
  );
};
export default Ride;
