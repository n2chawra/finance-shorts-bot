// Scale: "The car shrank too: {fact1} kilograms on the scale, {fact2} kilograms lighter than before."
// The scrutineering bay, from ahead and above (medium on "bay"): the whole car, the four weighbridge pads and the
// weight readout on its stand beside the nose. "shrank": the car rolls forward onto the pads; "too": its front
// wheels drop onto the front pads, which sink a little and light; the number is counted up on the readout as it is
// spoken; "kilograms" (close on the readout): it lands, big; "lighter" (medium, back on the car): a ghost of the
// bigger older car appears round it and the saving lands under the weight as it is said; "before": the ghost fades.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { BevelGeometry, Camera3D, FigLabel3D, Focus, glow, mat, Stage3D, TECH, Weighbridge } from "../../three/index";
import { camKeys, Car, k01, RecTag, ROOM, word } from "./props";

/** The readout stand beside the car's nose, its screen facing the camera (+x). */
const STAND: [number, number, number] = [3.8, 0, -0.7];

const Scale: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { weight?: string; cut?: string } }).fig ?? {};
  const shrank = m.at("shrank", 34);
  const too = m.at("too", 46);
  const num = word(p, "seven", 60);
  const kg = m.at("kilograms", 107);
  const cutW = word(p, "thirty", 156);
  const lighter = m.at("lighter", 180);
  const before = m.at("before", 204);
  const roll = k01(f, shrank - 4, 34, Easing.out(Easing.cubic));
  const x = -5.2 * (1 - roll);
  const ghost = k01(f, lighter, 12) * (1 - k01(f, before + 6, 16));
  const on = k01(f, shrank, 10);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.55} dof={0.5} blur={1} light={1} overlay={<><RecTag top={300} /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1421-scale" />
        <Focus at={f >= kg && f < lighter ? [STAND[0], 1.55, STAND[2]] : [0.9, 0.6, 0]} range={6} />
        <directionalLight position={[5, 8, 3]} intensity={1.6} color="#f4f7ff" castShadow />
        <pointLight position={[0.5, 4, -1]} intensity={3} color="#ffffff" />
        {/* a matte bay floor over the weighbridge's glossy one: no glare blob near the camera */}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.001, 0]} material={mat("clay", "#3a3e46")} receiveShadow>
          <planeGeometry args={[14, 10]} />
        </mesh>
        <Weighbridge press={k01(f, too, 8)} lit={k01(f, too, 6) * (1 - k01(f, lighter, 12))} />
        <Car f={f} hit={[too, kg]} pos={[x, 0, 0]} bob={0} spin={-x / 0.36} front={0} rear={0} />
        {ghost > 0.02 && <Car f={f} pos={[0.1, 0, 0]} bob={0} old ghost scale={[1 + 0.05 * ghost, 1 + 0.05 * ghost, 1 + 0.05 * ghost]} />}
        {/* the readout stand */}
        <group position={STAND} scale={[0.9, 0.9, 0.9]}>
          <mesh position={[0, 0.5, 0]} material={mat("brushed", "#5b616b")}>
            <cylinderGeometry args={[0.05, 0.06, 1.0, 12]} />
          </mesh>
          <group position={[0, 1.55, 0]} rotation-y={Math.PI / 2 - 0.25}>
            <mesh material={mat("blackPlastic", "#0c0d10")} castShadow>
              <BevelGeometry args={[1.25, 1.0, 0.08]} />
            </mesh>
            <mesh position={[0, 0, 0.045]} material={glow("#0f3150", 0.35 + 0.45 * on)}>
              <planeGeometry args={[1.15, 0.9]} />
            </mesh>
            {fig.weight && <FigLabel3D fig={fig.weight} caption="kg" at={[0, 0.13, 0.06]} start={num} count={Math.max(12, kg - num)} face="front" height={0.36} color={TECH.amber} plate={false} />}
            {fig.cut && <FigLabel3D fig={`-${fig.cut}`} caption="kg" at={[0, -0.3, 0.06]} start={cutW} count={12} face="front" height={0.2} color={TECH.cyan} plate={false} />}
          </group>
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Scale;
