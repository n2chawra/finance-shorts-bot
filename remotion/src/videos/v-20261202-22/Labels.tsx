// Labels: "Denso's car-parts plants needed it. A barcode held about {fact2} characters, so boxes wore rows of them."
// A car-parts factory line (wide). "Denso's": the lights come up; "car-parts": boxes glide along the belt; "plants": a
// box drops onto it; "needed": a scanner gun beams at a box; "barcode" (close): one label's bars write on; "held": its
// counter counts up, landing on "characters"; "boxes" (medium): more labels stamp on; "wore": rows pile down the box;
// "rows": the scanner reads row after row.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Barcode3D, Block, Camera3D, direct, FigLabel3D, glow, mat, Stage3D, TECH } from "../../three/index";
import { COOL, k01 } from "./props";

type Params = { fig?: { chars?: string } };
const BOX: [number, number, number] = [1.6, 1.2, 1.2];

const Labels: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const denso = m.at("denso's", 2);
  const plants = m.at("plants", 22);
  const needed = m.at("needed", 30);
  const barcode = m.at("barcode", 44);
  const held = m.at("held", 54);
  const chars = m.at("characters", 68);
  const boxes = m.at("boxes", 80);
  const wore = m.at("wore", 90);
  const rows = m.at("rows", 100);
  const end = Math.max(m.end, rows + 16);
  const lights = 0.35 + 0.65 * k01(f, denso, 10);
  const belt = f * 0.02;
  const nRows = 1 + Math.floor(3 * k01(f, wore, 14, (t) => t));
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.2, 0], dir: [0.45, 0.4, 0.8], from: 9, to: 8, dur: Math.max(10, barcode), fov: 40 },
    { at: barcode, move: "push", look: [0, 1.0, BOX[2] / 2], dir: [0.15, 0.1, 1], to: 2.4, dur: Math.max(10, boxes - barcode) },
    { at: boxes, move: "pullback", look: [0, 1.1, 0.4], dir: [0.4, 0.25, 0.88], to: 5.2, dur: Math.max(10, end - boxes) },
  ]);
  const scanRow = f >= rows ? Math.floor((f - rows) / 6) % nRows : -1;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={COOL} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={6} light={lights} fog={{ color: "#03050b", near: 10, far: 26 }}
        overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v120222-labels" />
        {/* the conveyor */}
        <Block size={[16, 0.25, 1.8]} preset="rubber" position={[0, 0.25, 0]} />
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[-8 + i * 2, 0.12, 0]} rotation-x={Math.PI / 2} material={mat("brushed", "#8d939c")}><cylinderGeometry args={[0.12, 0.12, 1.9, 12]} /></mesh>
        ))}
        {/* the factory lamps overhead */}
        {[-4, 0, 4].map((x) => <mesh key={x} position={[x, 5, -1]} material={glow("#ffe9c0", lights)}><boxGeometry args={[1.6, 0.08, 0.3]} /></mesh>)}
        {[-3.4, 0, 3.4].map((x0, i) => {
          const x = ((x0 + belt * (f < barcode ? 1 : 0.2) + 6) % 12) - 6;
          const drop = i === 1 ? 2.5 * (1 - k01(f, plants, 10)) : 0;
          const main = i === 1;
          return (
            <group key={i} position={[main ? 0 : x, 0.38 + drop, 0]}>
              <Block size={BOX} preset="clay" color="#b08452" position={[0, BOX[1] / 2, 0]} />
              {Array.from({ length: main ? nRows : 2 }, (_, r) => (
                <Barcode3D key={r} w={1.2} h={0.32} position={[0, BOX[1] - 0.24 - r * 0.34, BOX[2] / 2 + 0.01]} seed={`b${i}${r}`}
                  reveal={main && r === 0 ? k01(f, barcode, 12) : 1} lit={main && r === scanRow ? 1 : 0} />
              ))}
            </group>
          );
        })}
        {/* the scanner gun and its beam */}
        <group position={[1.6, 1.6, 1.6]} rotation-y={0.7}>
          <Block size={[0.3, 0.3, 0.7]} preset="blackPlastic" />
          {f >= needed && <mesh position={[-0.55, -0.3, -0.7]} rotation-y={-0.7} material={glow("#ff3b3b", 0.8)}><boxGeometry args={[1.3, 0.02, 0.02]} /></mesh>}
        </group>
        {f >= held && <FigLabel3D fig={fig.chars ?? ""} caption="characters" at={[0.75, 1.7, BOX[2] / 2 + 0.2]} start={held + 2} count={Math.max(8, chars - held)} px={110} end={end + 10} />}
      </Stage3D>
    </Freeze>
  );
};
export default Labels;
