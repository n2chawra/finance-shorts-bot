// Hatch: "But on deck, above the hatch covers, there are no rails at all. So what holds those?"
// "but": the hold's rails glow, the camera rises past the deck edge ("deck", the sea beyond); "hatch": a steel hatch
// cover slides shut over the hold (wide on "covers"), and boxes stack on top of it; "no": ghost rails rise above the
// cover and fade; "rails": a red line marks the empty space; "holds" (medium): the deck stack sways; "those": its top
// boxes light amber.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, BOX, Camera3D, CellGuides, direct, glow, HatchCover, Label3D, Ocean, Stage3D, TECH } from "../../three/index";
import { NIGHT, Stack, k01 } from "./props";

const PITCH: [number, number] = [BOX.l + 0.1, BOX.w + 0.04];
const DECK = 1.2;

const Hatch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const deck = m.at("deck", 10);
  const hatch = m.at("hatch", 22);
  const covers = m.at("covers", 32);
  const no = m.at("no", 48);
  const rails = m.at("rails", 58);
  const holds = m.at("holds", 74);
  const those = m.at("those", 84);
  const end = Math.max(m.end, those + 16);
  const close = k01(f, hatch, 12);
  // boxes stack onto the cover one tier at a time from "covers"
  const tiers = 4;
  const drop = (t: number) => 6 * (1 - k01(f, covers + t * 4, 8));
  const ghost = f >= no ? k01(f, no, 8) * (1 - k01(f, rails + 6, 10)) : 0;
  const red = k01(f, rails, 8);
  const sway = f >= holds ? 0.035 * Math.sin((f - holds) / 6) : 0;
  const keys = direct({}, [
    { at: 0, move: "crane", look: [0, 0.5, 0], base: [5, -1.5, 8], from: 0, to: 4, dur: Math.max(10, covers), fov: 40 },
    { at: covers, move: "pullback", look: [0, DECK + 2.6, 0], dir: [0.55, 0.35, 0.76], to: 15, dur: Math.max(10, holds - covers) },
    { at: holds, move: "push", look: [0, DECK + 3.6, 0], dir: [0.5, 0.3, 0.81], to: 10, dur: Math.max(10, end - holds) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={10} fog={{ color: "#04070f", near: 18, far: 50 }}>
        <Camera3D keys={keys} seed="v120221-hatch" />
        <Ocean frame={f} size={120} segments={110} color="#0c2236" waves={{ amp: 0.15, length: 7, speed: 0.04 }} y={-3} />
        {/* the hold below the deck with its rails, glowing at first */}
        <group position={[0, -6, 0]}>
          <Stack n={6} rows={3} seed={4} />
          <CellGuides cols={1} rows={3} pitch={PITCH} height={7.2} lit={0.6 * (1 - k01(f, deck, 12))} />
        </group>
        {/* the deck: two side walkways along the hatch */}
        <Block size={[9, 0.4, 1.2]} preset="clay" color="#4c535d" position={[0, DECK - 0.2, 2.6]} />
        <Block size={[9, 0.4, 1.2]} preset="clay" color="#4c535d" position={[0, DECK - 0.2, -2.6]} />
        <HatchCover position={[0, DECK - 0.2, 0]} size={[6, 4]} close={close} />
        <group position={[0, DECK + 0.2, 0]} rotation-x={sway}>
          <Stack n={tiers} rows={3} seed={1} drop={(t) => (f >= covers ? drop(t) : 99)} lit={(t) => (t >= 2 ? 0.7 * k01(f, those, 8) : 0)} />
          {/* ghost rails that aren't there */}
          {ghost > 0 && <group position={[0, 0, 0]}>
            {[-1, 1].map((sx) => [-1, 1].map((sz) => (
              <mesh key={`${sx}${sz}`} position={[sx * PITCH[0] / 2, 2.4 * ghost, sz * PITCH[1] * 1.5]} material={glow(TECH.cyan, 0.5 * ghost)}>
                <boxGeometry args={[0.06, 4.8 * ghost, 0.06]} />
              </mesh>
            )))}
          </group>}
          {red > 0 && [-1, 1].map((sz) => (
            <mesh key={sz} position={[0, 2.2, sz * (PITCH[1] * 1.5 + 0.1)]} material={glow("#ff4d4d", 0.9 * red)}>
              <boxGeometry args={[BOX.l * red, 0.05, 0.05]} />
            </mesh>
          ))}
        </group>
        <Label3D at={[0, DECK + 0.1, 2]} offset={[1.6, -0.6, 1]} text="hatch cover" start={hatch + 4} end={no} px={60} color={TECH.white} align="center" />
        <Label3D at={[0, DECK + 4.6, 1.5]} offset={[0, 1.0, 0.5]} text="no rails" start={rails + 2} end={end + 10} px={64} color="#ff6b6b" align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hatch;
