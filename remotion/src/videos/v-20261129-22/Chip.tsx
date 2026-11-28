// Chip: "So how does it know it's you? The dots become a depth map, and the chip's neural engine turns it and an
// infrared photo into a math model of your face."
// The face from the front, dots glowing (medium); "dots": lines join them; "depth": a wire depth map of the face
// forms, coloured near to far; "map": it lifts off; "chip's" (close): cut to the chip on its board, labelled;
// "neural": the neural engine lights; "engine": its cores flicker; "turns": the map shrinks into it; "photo": an
// infrared photo card slides in; "model" (medium): a lattice of points shaped like the face rises out, labelled.
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, glow, Label3D, Stage3D, TECH, type V3 } from "../../three/index";
import { BACK, Chip, DotCloud, FaceMesh, faceDots, Head, HEAD, IR, k01, q } from "./Parts";

/** the chip's place, far from the face so a cut can jump there */
const CH: V3 = [12, 0, 0];
const NE: V3 = [CH[0] + 0.32, CH[1] + 0.2, CH[2] + 0.32];

const ChipBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dots = m.at("dots", 30);
  const depth = m.at("depth", 46);
  const map = m.at("map", 54);
  const chip = m.at("chip's", 66);
  const neural = m.at("neural", 74);
  const engine = m.at("engine", 82);
  const turns = m.at("turns", 90);
  const photo = m.at("photo", 104);
  const model = m.at("model", 118);
  const end = Math.max(m.end, model + 30);
  const all = useMemo(() => faceDots(), []);
  const sparse = useMemo(() => faceDots(0.1, "model"), []);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.1, HEAD[1] - 0.05, HEAD[2] - 0.7], dir: [0.68, 0.2, -0.7], from: 3.9, to: 3.5, dur: Math.max(10, chip), fov: 40 },
    { at: chip, move: "cut", pos: [CH[0] + 0.9, CH[1] + 2.3, CH[2] + 2.1], look: [NE[0], NE[1] + 0.2, NE[2]] },
    { at: chip + 1, move: "push", look: [NE[0], NE[1] + 0.25, NE[2]], dir: [0.3, 0.65, 0.7], from: 3.2, to: 2.6, dur: Math.max(10, model - chip - 1) },
    { at: model, move: "pullback", look: [NE[0], NE[1] + 0.9, NE[2]], dir: [0.25, 0.4, 0.88], to: 4.4, dur: Math.max(12, end - model) },
  ]);
  const face = f < chip;
  const meshK = k01(f, depth, 10);
  const lift = k01(f, map, Math.max(8, chip - map));
  const shrink = k01(f, turns, 14);
  const card = k01(f, photo, 12);
  const rise = k01(f, model, 16);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={{ color: "#04060a", near: 6, far: 22 }}>
        <Camera3D keys={keys} seed="v2922-chip" />
        {face && (
          <group>
            <Head />
            <DotCloud dots={all} depth={1} size={0.05} />
            <FaceMesh position={[0, HEAD[1] + 0.9 * lift, HEAD[2] - 0.05 - 0.6 * lift]} k={meshK} color={TECH.cyan} />
            <Label3D at={[0.6, HEAD[1] + 0.6, HEAD[2] - 0.7]} offset={[0.2, 0.45, -0.2]} text="depth map" start={depth + 2} px={56} color={TECH.cyan} align="center" />
          </group>
        )}
        {!face && (
          <group>
            <Chip position={CH} ne={k01(f, neural, 6)} race={f >= engine ? f : 0} lit={0.25} />
            {/* the depth map arriving and shrinking into the engine */}
            {shrink < 0.98 && (
              <group position={[NE[0] - 0.9 * (1 - shrink), NE[1] + 1.0 - 0.9 * shrink, NE[2]]} scale={0.35 * (1 - shrink) + 0.02}>
                <FaceMesh position={[0, -HEAD[1] + HEAD[1], 0]} color={TECH.cyan} />
              </group>
            )}
            {/* the infrared photo card */}
            {card > 0.01 && (
              <group position={[NE[0] + 1.2 - 1.0 * card, NE[1] + 0.6 - 0.45 * k01(f, photo + 12, 10), NE[2] - 0.2]} rotation-y={-0.3}>
                <Block size={[0.5, 0.62, 0.02]} radius={0.01} preset="glossy" color="#2a0d12" />
                <mesh position={[0, 0.02, 0.012]} scale={[0.17, 0.22, 0.05]} material={glow(IR, q(0.45 * (1 - k01(f, model, 10)) + 0.1))}>
                  <sphereGeometry args={[1, 16, 12]} />
                </mesh>
              </group>
            )}
            {/* the math model rising out */}
            {rise > 0.01 && (
              <group position={[NE[0], NE[1] + 0.15 + 0.85 * rise, NE[2]]} scale={0.55}>
                <group position={[-0, -HEAD[1], -HEAD[2] + 0.4]}>
                  <DotCloud dots={sparse} depth={1} size={0.07} show={rise} />
                </group>
              </group>
            )}
            <Label3D at={[CH[0] - 0.4, CH[1] + 0.1, CH[2] + 0.6]} offset={[-0.4, -0.5, 0.3]} text="iPhone chip" start={chip + 2} end={model} px={56} color={TECH.white} align="center" />
            <Label3D at={NE} offset={[0.6, 0.35, 0.3]} text="neural engine" start={neural + 2} end={model + 4} px={52} color={TECH.cyan} align="center" />
            <Label3D at={[NE[0], NE[1] + 1.4, NE[2]]} offset={[0, 0.35, 0.2]} text="math model" sub="of your face" start={model + 8} px={56} color={TECH.white} align="center" />
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default ChipBeat;
