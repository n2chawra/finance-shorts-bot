// Fire: "The spark plugs fire, and the blast shoves the rotor round. That push is the power."
// The top of the housing, the plugs (close). "spark"/"plugs": the plugs light and punch; "fire": a spark jumps and
// the sliver bursts orange; "blast": it swells; "shoves" (medium): the rotor lurches round, the camera pulls back;
// "rotor": it punches; "round": the shaft's marker whips round; "push": an orange arrow pushes on the face; "power".
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, RotaryCut, ROTARY, Stage3D } from "../../three/index";
import { C_LEFT, C_TOP, EMBER, FOG, FRONT, k01, LOOK, thetaFor } from "./props";

const Fire: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const spark = m.at("spark", 2);
  const plugs = m.at("plugs", 8);
  const fire = m.at("fire", 14);
  const blast = m.at("blast", 24);
  const shoves = m.at("shoves", 32);
  const rotor = m.at("rotor", 40);
  const round = m.at("round", 46);
  const push = m.at("push", 60);
  const power = m.at("power", 70);
  const end = Math.max(m.end, power + 14);
  const c = C_TOP + (C_LEFT - 0.3 - C_TOP) * k01(f, shoves, Math.max(16, power - shoves), (x) => 1 - (1 - x) ** 3);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 0.45, 0], dir: [0.15, 0.22, 0.96], from: 4.8, to: 4.4, dur: Math.max(8, shoves), fov: 40 },
    { at: shoves, move: "pullback", look: LOOK, dir: FRONT, from: 4.4, to: 6.8, dur: 16 },
    { at: power, move: "push", look: [-0.2, -0.35, 0], dir: FRONT, from: 6.8, to: 6.4, dur: Math.max(10, end - power) },
  ]);
  const sp = f >= fire ? 1 - k01(f, fire + 6, 18) : f >= spark ? 0.5 : 0;
  const arrow = k01(f, push, 10);
  const pa = c; // arrow sits in the chamber, pushing on the face
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={EMBER} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0622-fire" />
        <RotaryCut f={f} hit={[plugs, rotor, round, power]} angle={thetaFor(c)} follow={0} mark spark={sp} chamber={f >= fire ? 0.6 + 0.3 * k01(f, blast, 10) : 0.5} />
        {arrow > 0.05 && (
          <group position={[Math.cos(pa) * 0.95, Math.sin(pa) * 0.8, 0.35]} rotation-z={pa + Math.PI}>
            <mesh position={[0.15 * arrow, 0, 0]} material={glow(ROTARY.fire, 1)}>
              <boxGeometry args={[0.3 * arrow, 0.06, 0.02]} />
            </mesh>
            <mesh position={[0.32 * arrow, 0, 0]} rotation-z={-Math.PI / 2} material={glow(ROTARY.fire, 1)}>
              <coneGeometry args={[0.08, 0.14, 3]} />
            </mesh>
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Fire;
