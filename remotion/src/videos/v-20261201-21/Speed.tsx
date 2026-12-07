// Speed: "With nothing rubbing, how fast can it go? The V-Ten's motor weighs just {fact1} grams, and its fan spins to
// a blur." A lab scale under a lamp, the bare motor standing on its pan, fan up (medium). "nothing": the motor sits
// still; "fast": the fan twitches; "go": the camera drifts; "motor": its name tag writes on; "weighs" (close): the
// scale's screen counts up to the weight; "just": the pan dips; "fan": it whirls faster; "spins" (medium): the speed
// dial's needle swings up; "blur": the fan becomes a glowing disc.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { BrushlessMotor, Camera3D, direct, FigLabel3D, glow, LAB_PAN_Y, LabScale, Label3D, mat, Stage3D, TECH } from "../../three/index";
import { BACK, k01 } from "./props";

type Params = { fig?: { grams?: string } };

const Speed: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const fast = m.at("fast", 24);
  const motor = m.at("motor", 48);
  const weighs = m.at("weighs", 58);
  const just = m.at("just", 66);
  const grams = m.at("grams", 90);
  const fan = m.at("fan", 100);
  const spins = m.at("spins", 110);
  const blur = m.at("blur", 124);
  const end = Math.max(m.end, blur + 20);
  // spin speed: twitch on "fast", full speed from "spins"
  const sp = 0.06 * k01(f, fast, 20) + 0.3 * k01(f, fan, 10) + 0.6 * k01(f, spins, 16);
  const angle = sp * Math.max(0, f - fast) * 0.6;
  const motorY = LAB_PAN_Y + 0.85;
  const keys = direct({}, [
    { at: 0, move: "orbit", center: [0, 1.1, 0], radius: 4.6, height: 2.4, from: 0.15, to: 0.45, dur: Math.max(10, weighs), fov: 40 },
    { at: weighs, move: "push", look: [0, 0.8, 0.5], dir: [0.15, 0.3, 0.94], to: 3.6, dur: Math.max(10, spins - weighs) },
    { at: spins, move: "pullback", look: [0.7, 1.4, 0], dir: [0.3, 0.35, 0.89], to: 5.2, dur: Math.max(14, end - spins) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#05070f", near: 10, far: 26 }}
        overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v120121-speed" />
        {/* the lamp over the bench */}
        <mesh position={[-1.2, 3.6, 0.6]} material={glow("#ffe2b0", 0.9)}>
          <sphereGeometry args={[0.16, 16, 12]} />
        </mesh>
        <LabScale position={[0, -0.04 * k01(f, just, 6), 0]} lit={k01(f, just, 8)} />
        <BrushlessMotor position={[0, motorY, 0]} rotation-z={Math.PI / 2} scale={0.75} angle={angle} blur={f >= blur ? 1 : 0} see={0} board={0} />
        {/* the speed dial on its stand */}
        <group position={[1.6, 0, -0.2]}>
          <mesh position={[0, 0.8, 0]} material={mat("brushed", "#4d535e")}><boxGeometry args={[0.1, 1.6, 0.1]} /></mesh>
          <mesh position={[0, 1.8, 0]} rotation-x={Math.PI / 2} material={f >= spins ? glow(TECH.cyan, 0.5) : mat("blackPlastic", "#15171d")}>
            <cylinderGeometry args={[0.5, 0.5, 0.08, 32]} />
          </mesh>
          <group position={[0, 1.8, 0.06]} rotation-z={1.2 - 2.4 * k01(f, spins, 18)}>
            <mesh position={[0, 0.2, 0]} material={glow(TECH.amber, 1)}><boxGeometry args={[0.04, 0.4, 0.02]} /></mesh>
          </group>
        </group>
        <Label3D at={[0.4, motorY, 0.2]} offset={[0.9, -0.5, 0.3]} text="Dyson V-Ten motor" start={motor} end={weighs} px={56} color={TECH.white} align="center" />
        {f >= weighs && <FigLabel3D fig={fig.grams ?? ""} caption="grams" at={[1.0, 1.25, 0.8]} start={weighs + 2} count={Math.max(10, grams - weighs)} px={100} end={spins + 4} />}
      </Stage3D>
    </Freeze>
  );
};
export default Speed;
