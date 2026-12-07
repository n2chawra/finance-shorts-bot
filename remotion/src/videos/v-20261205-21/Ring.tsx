// Ring: "So a brass ring gets there first, and its cone presses against a cone on the gear."
// The synchro lifted out onto a slowly turning stand (medium). "brass": the ring slides in between sleeve and gear,
// gleaming; "ring": its label; "first": the sleeve nudges it ahead of its own teeth; "cone" (close): its tapered inside
// lights amber; "presses": it slides onto the gear's cone; "gear" (medium): the two cones meet with a flash.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BlockerRing, Camera3D, direct, GEARBOX, GearboxCut, glow, Label3D, lerp, mat, punch, ringX, Stage3D, TECH } from "../../three/index";
import { BACK, FAST, FOG, k01, SHAFT } from "./props";

const Ring: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const brass = m.at("brass", 8);
  const ring = m.at("ring", 18);
  const first = m.at("first", 40);
  const cone = m.at("cone", 62);
  const press = m.at("presses", 74);
  const gear = m.at("gear", 100);
  const x_gets = m.at("gets", 30);
  const x_against = m.at("against", 30);
  const end = Math.max(m.end, gear + 24);
  const into = k01(f, brass, 22);
  const slide = 0.14 + 0.16 * k01(f, first, 16);
  const onto = k01(f, press, Math.max(10, gear - press));
  const rx = lerp(ringX(0), ringX(0.5), onto);
  const ry = lerp(1.6, 0, into), rz = lerp(1.2, 0, into);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.4, 0.4, 0], dir: [0.5, 0.35, 0.79], from: 6.6, to: 6.0, dur: Math.max(8, cone), fov: 40 },
    { at: cone, move: "push", look: [rx + 0.1, 0.3, 0], dir: [0.3, 0.3, 0.9], from: 6.0, to: 3.2, dur: 16 },
    { at: gear + 4, move: "pullback", look: [0.4, 0.4, 0], dir: [0.55, 0.32, 0.77], from: 3.2, to: 5.6, dur: Math.max(12, end - gear - 4) },
  ]);
  const flash = f >= gear ? 1 - k01(f, gear, 16) : 0;
  const turn = f * 0.006;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0521-ring" />
        {/* the turning stand */}
        <mesh position={[0.4, -1.15, 0]} material={mat("brushed", "#2d3038")} receiveShadow>
          <cylinderGeometry args={[1.9, 2.0, 0.12, 64]} />
        </mesh>
        <group rotation-y={turn}>
          <GearboxCut f={f} hit={[first, x_gets, x_against]} hitPart="sleeve" slide={slide} shaft={f * SHAFT} gear={f * FAST} ring={false} lay={false} caseShell={false} fork={false}
            sleeveLit={f >= first && f < cone ? 0.5 : 0} litColor={TECH.cyan} />
          <BlockerRing scale={1 + 0.08 * punch(f, [ring, cone, gear])} position={[rx, ry, rz]} angle={f * SHAFT} hot={f >= cone ? 0.75 : 0} lit={f >= brass && f < cone ? 0.35 : 0} litColor="#ffd27a" />
          {flash > 0.05 && (
            <mesh position={[GEARBOX.gearX - 0.36, 0, 0]} rotation-z={Math.PI / 2} material={glow("#fff1c4", Math.round(flash * 10) / 10)}>
              <torusGeometry args={[0.44, 0.04, 8, 40]} />
            </mesh>
          )}
        </group>
        <Label3D at={[rx, ry + 0.5, rz]} offset={[-0.3, 0.6, 0.3]} text="brass ring" start={ring} end={press} px={60} color="#ffd27a" align="center" />
        <Label3D at={[GEARBOX.gearX - 0.3, -0.4, 0.3]} offset={[0.3, -0.6, 0.3]} text="cone on the gear" start={press} px={56} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Ring;
