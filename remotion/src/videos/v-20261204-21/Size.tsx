// Size: "And that fan is huge: {fact1} inches across, with {fact2} composite blades."
// The engine low on a ground cradle, from the front (wide). "huge": a ground worker walks up beside the fan, barely half
// its height; "inches": a bracket draws across the fan; "across" (medium): its figure counts up; "composite": the
// blades light one after another; "blades" (close): a parts tag with the count.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Bracket3D, Camera3D, direct, FigLabel3D, GroundWorker, Stage3D, TECH, Turbofan } from "../../three/index";
import { Apron, FOG, k01, NIGHT } from "./props";
import { FRONT } from "./Hook";

type Params = { fig?: { diameter?: string; blades?: string } };
const CY = 1.25; // the fan's centre height on the cradle

const Size: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const fanW = m.at("fan", 2);
  const huge = m.at("huge", 6);
  const mid = m.at("mid", 20);
  const inches = m.at("inches", 26);
  const across = m.at("across", 40);
  const composite = m.at("composite", 54);
  const blades = m.at("blades", 66);
  const end = Math.max(m.end, blades + 24);
  const walk = k01(f, huge, 20);
  const lit = Math.max(0, Math.min(1, (f - composite) / 14));
  const keys = direct({}, [
    { at: 0, move: "push", look: [-0.6, 1.1, 0.4], dir: FRONT, from: 8.8, to: 8.2, dur: Math.max(10, across), fov: 42 },
    { at: across, move: "push", look: [-0.3, CY, 0.1], dir: FRONT, to: 6.4, dur: Math.max(10, blades - across) },
    { at: blades, move: "push", look: [0, CY + 0.3, 0], dir: [-0.85, 0.2, 0.48], to: 4.6, dur: Math.max(12, end - blades) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor="reflect" bloom={1.2} dof={0} blur={1} shadowBox={10} fog={FOG}>
        <Camera3D keys={keys} seed="v120421-size" />
        <Apron f={f} seed="size" />
        <group position={[0, CY, 0]}>
          <Turbofan spin={f * 0.025} fan={lit} f={f} hit={[fanW, huge, inches, blades]} />
        </group>
        {/* the cradle */}
        <Block size={[3.6, 0.12, 2.0]} preset="clay" color="#f2c14e" position={[1.5, 0.06, 0]} />
        {[0.2, 2.4].map((x) => <Block key={x} size={[0.2, 0.3, 1.8]} preset="clay" color="#f2c14e" position={[x, 0.2, 0]} />)}
        {/* the ground worker walks up beside the fan */}
        <group position={[-0.9, 0, 2.6 - 1.25 * walk]} rotation-y={-Math.PI / 2 + 0.6}>
          <GroundWorker wave={k01(f, across, 10) * (1 - k01(f, composite, 10))} />
        </group>
        <Bracket3D from={[-0.35, CY - 1, -1.3]} to={[-0.35, CY + 1, -1.3]} side={[0, 0, -1]} fig={f >= across ? fig.diameter ?? "" : ""} caption="inches across" start={mid} px={84} color={TECH.white} />
        {f >= blades - 2 && <FigLabel3D fig={fig.blades ?? ""} caption="composite blades" at={[-0.4, CY + 1.45, 0.3]} start={blades} count={12} px={90} color={TECH.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Size;
