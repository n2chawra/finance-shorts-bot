// Rotor (promise): "So what turns the wheels? A rotor, a rounded triangle turning inside an oval housing."
// The engine cut open face-on, cold blue light (medium). "turns": the eccentric shaft's marker whirls; "wheels": the
// shaft punches; "rotor": the rotor lights amber, its label; "rounded" (close): onto its curved face; "triangle": the
// tips flash; "turning": it turns, its centre circling; "inside": tips trace the wall; "oval": the wall lights;
// "housing" (medium): back to the whole housing.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, housingPt, Label3D, RotaryCut, Stage3D, TECH } from "../../three/index";
import { BLUE, FOG, FRONT, k01, LOOK } from "./props";

const Rotor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const turns = m.at("just", 2);
  const wheels = m.at("spinning", 10);
  const triangle = m.at("triangle", 18);
  const rotor = m.at("rotor", 26);
  const rounded = m.at("rounded", 34);
  const side = m.at("side", 42);
  const turning = m.at("turning", 50);
  const inside = m.at("inside", 58);
  const oval = m.at("oval", 66);
  const housing = m.at("housing", 72);
  const end = Math.max(m.end, housing + 14);
  const angle = 0.4 + f * 0.035;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.1, -0.2, 0], dir: FRONT, from: 5.8, to: 5.4, dur: Math.max(8, rounded), fov: 40 },
    { at: rounded, move: "push", look: [0.35, 0.1, 0], dir: [0.3, 0.12, 0.95], from: 5.4, to: 4.6, dur: 14 },
    { at: housing, move: "pullback", look: LOOK, dir: FRONT, from: 4.6, to: 7.0, dur: Math.max(12, end - housing) },
  ]);
  const sweep = f >= oval ? k01(f, oval, 14) : 0;
  const [wx, wy] = housingPt(sweep * Math.PI * 2);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BLUE} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={FOG}>
        <Camera3D keys={keys} seed="v0622-rotor" />
        <RotaryCut f={f} hit={[wheels, triangle, side, turning]} angle={angle} rotorLit={f >= rotor ? 1 : 0} mark={f >= triangle && f < turning + 10} follow={0} chamber={0} />
        {f >= oval && sweep < 1 && (
          <mesh position={[wx, wy, 0.3]} material={glow(TECH.cyan, 1)}>
            <sphereGeometry args={[0.07, 12, 10]} />
          </mesh>
        )}
        {f >= turns && f < wheels + 20 && (
          <mesh position={[0, 0, 0.4]} material={glow(TECH.cyan, 0.6)}>
            <ringGeometry args={[0.22, 0.26, 32]} />
          </mesh>
        )}
        <Label3D at={[0.2, 0.3, 0.3]} offset={[0.3, 0.8, 0.2]} text="rotor" start={rotor} px={60} color={TECH.amber} align="center" />
        <Label3D at={[-1.1, -0.2, 0.25]} offset={[-0.05, -0.95, 0.2]} text="housing" start={oval} px={56} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Rotor;
