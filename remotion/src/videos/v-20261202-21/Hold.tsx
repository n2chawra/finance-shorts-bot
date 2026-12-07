// Hold: "Down in the hold, each box drops into a cell guide, steel rails that hold all four corners."
// The ship's hold cut open: steel rails rising from three stacked tiers, a box on a crane's spreader above (wide).
// "down": the camera sinks over the hatch; "hold": the rails light; "box": the box swings in; "drops": it lowers into
// the rails; "cell" (medium): its four rails glow, labelled; "rails": light where its corners touch; "four": the
// corners flash one by one; "corners" (close): it lands on the box below.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, BOX, Camera3D, CellGuides, Container, direct, glow, Label3D, mat, Stage3D, TECH } from "../../three/index";
import { NIGHT, Stack, k01 } from "./props";

const TIER = BOX.h + 0.015;
const PITCH: [number, number] = [BOX.l + 0.1, BOX.w + 0.04];

const Hold: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hold = m.at("hold", 16);
  const box = m.at("box", 26);
  const drops = m.at("drops", 34);
  const cell = m.at("cell", 48);
  const rails = m.at("rails", 64);
  const four = m.at("four", 80);
  const corners = m.at("corners", 90);
  const end = Math.max(m.end, corners + 16);
  const landY = 3 * TIER;
  // the box: swings in on "box", lowers from "drops", lands on "corners"
  const swing = 1 - k01(f, box, 12);
  const y = landY + 5.2 * (1 - k01(f, drops, Math.max(10, corners - drops), (t) => t));
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 4.5, 0], dir: [0.35, 0.9, 0.5], from: 15, to: 13, dur: Math.max(10, cell), fov: 40 },
    { at: cell, move: "orbit", center: [0, y - 0.5, 0], radius: 7.5, height: 1.4, from: 0.55, to: 0.8, dur: Math.max(10, corners - cell) },
    { at: corners, move: "push", look: [BOX.l / 2, landY, PITCH[1] / 2], dir: [0.6, 0.45, 0.65], to: 2.6, dur: Math.max(10, end - corners) },
  ]);
  const lit = k01(f, hold, 10) * 0.35;
  const slotLit = k01(f, cell, 8);
  const flash = (i: number) => (f >= four ? Math.max(0, 1 - Math.abs(f - four - i * 3) / 4) : 0);
  const cs: [number, number, number][] = [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={{ color: "#04070f", near: 14, far: 40 }}>
        <Camera3D keys={keys} seed="v120221-hold" />
        {/* the hold: floor, the far wall and the side wall, cut open toward the camera */}
        <Block size={[12, 0.3, 6]} preset="clay" color="#2b3038" position={[0, -0.15, 0]} />
        <Block size={[12, 8, 0.3]} preset="clay" color="#20252d" position={[0, 4, -2.4]} />
        <Block size={[0.3, 8, 5]} preset="clay" color="#252a33" position={[-5.8, 4, 0]} />
        {/* the stacks below, three rows */}
        <group position={[0, 0, 0]}><Stack n={3} rows={3} seed={2} /></group>
        <CellGuides cols={1} rows={3} pitch={PITCH} height={7.2} lit={lit} slot={[0, 1]} slotLit={slotLit} />
        {/* the arriving box with its spreader and wires */}
        <group position={[swing * 3, y, 0]}>
          <Container color="#d9a21b" corners={Math.max(k01(f, rails, 6) * 0.6, ...[0, 1, 2, 3].map(flash))} />
          <mesh position={[0, BOX.h + 0.08, 0]} material={mat("white", "#e0b52a", { roughness: 0.5, metalness: 0.3 })}>
            <boxGeometry args={[BOX.l * 0.98, 0.14, BOX.w * 0.9]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 1.2, BOX.h + 3, 0]} material={mat("brushed", "#9aa3ad")}><cylinderGeometry args={[0.02, 0.02, 5.8, 6]} /></mesh>
          ))}
          {/* where the corners ride the rails */}
          {f >= rails && cs.map((c, i) => (
            <mesh key={i} position={[c[0] * BOX.l / 2, 0.1, c[2] * BOX.w / 2]} material={glow(TECH.cyan, Math.max(0.4 * k01(f, rails, 6), flash(i)))}>
              <sphereGeometry args={[0.07 + 0.08 * flash(i), 12, 8]} />
            </mesh>
          ))}
        </group>
        <Label3D at={[BOX.l / 2 + 0.05, landY + 2.2, PITCH[1] * 0.5]} offset={[0.6, 1.0, 0.6]} text="cell guide" sub="steel rails" start={cell + 2} end={end + 10} px={60} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hold;
