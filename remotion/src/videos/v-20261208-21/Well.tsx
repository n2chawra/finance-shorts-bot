// Build: "But then the longer leg won't fit the wheel well. So where does it go?"
// Under the belly just after takeoff (medium): "longer"/"leg": the stretched leg swings up toward the belly; "fit":
// its wheels jam at the edge of the well, a red flash; "wheel"/"well" (close): the empty well lights; "where": a red
// outline on the overlap; "go" (medium): the leg drops back down.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, JET, Label3D, MaxJet, Stage3D } from "../../three/index";
import { FOG, k01, Over, SKY } from "./props";

export const AIR = 6;

const Well: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const longer = m.at("longer", 2);
  const fit = m.at("fit", 22);
  const wheel = m.at("wheel", 30);
  const well = m.at("well", 36);
  const where = m.at("where", 48);
  const go = m.at("go", 60);
  const up = 0.72 * k01(f, longer, Math.max(12, fit - longer)) * (1 - 0.6 * k01(f, go, 14));
  const jam = Math.max(0, 1 - Math.abs(f - fit - 3) / 6);
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.1, AIR + 0.45, 0.4], dir: [0.35, -0.55, 0.76], from: 3.4, to: 3.2, dur: 20, fov: 40 },
    { at: well, move: "push", look: [-0.1, AIR + 0.55, 0.25], dir: [0.3, -0.7, 0.65], from: 3.2, to: 2.0, dur: 18 },
    { at: go, move: "pullback", look: [-0.1, AIR + 0.45, 0.4], dir: [0.35, -0.55, 0.76], from: 2.0, to: 3.2, dur: 18 },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={{ ...FOG, color: "#3a3550" }} overlay={<Over p={p} />}>
        <Camera3D keys={keys} seed="v0821-well" />
        <group position={[0, AIR, 0]}>
          <MaxJet pitch={0.12} extend={1} retract={up} legLit={Math.max(jam, k01(f, where, 6) * (1 - k01(f, go, 8)))} legColor={JET.red}
            wellLit={k01(f, wheel, 6)} wellColor={JET.amber} f={f} hit={[fit, where]} />
        </group>
        <Label3D at={[-0.13, AIR + 0.6, 0.2]} offset={[0.5, -0.5, 0.4]} text="wheel well" start={wheel} end={go + 8} px={54} color={JET.amber} />
        <Label3D at={[0, AIR + 0.35, 0.45]} offset={[-0.5, -0.6, 0.4]} text="too long" start={where} end={go + 10} px={56} color={JET.red} />
      </Stage3D>
    </Freeze>
  );
};
export default Well;
