// Lashing: "In a heavy roll the stack still wants to tip, so lashing rods tie the lower boxes down and turnbuckles pull
// them tight." The end of a deck stack at sea in rain (wide). "heavy": the ship rolls hard, the stack shears over;
// "tip": its top glows red; "lashing" (medium): rods drop in from the deck to the lower corners in a cross, glowing on
// "rods", hooking in on "tie", the lower tiers lit on "lower"; "turnbuckles" (close): a turnbuckle spins; "pull": the
// rods pull; "tight" (medium): the stack stands straight as the ship rolls.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, BOX, Camera3D, direct, Label3D, LashingRod, Rain, Stage3D, TECH, type V3 } from "../../three/index";
import { NIGHT, Stack, k01 } from "./props";

const TIER = BOX.h + 0.015;
const ROW = BOX.w + 0.04;
const X = -BOX.l / 2 - 0.02;

const Lashing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const heavy = m.at("heavy", 4);
  const tip = m.at("tip", 26);
  const lashing = m.at("lashing", 40);
  const rods = m.at("rods", 48);
  const tie = m.at("tie", 56);
  const lower = m.at("lower", 66);
  const tb = m.at("turnbuckles", 80);
  const pull = m.at("pull", 96);
  const tight = m.at("tight", 108);
  const end = Math.max(m.end, tight + 16);
  const lean = Math.sin((f - heavy) / 22) * (f >= heavy ? 1 : 0.3);
  const fix = k01(f, pull, Math.max(8, tight - pull + 6));
  const shear = 0.09 * lean * (1 - fix);
  const roll = 0.07 * lean;
  const keys = direct({}, [
    { at: 0, move: "push", look: [X, 2.6, 0], dir: [-1, 0.25, 0.25], from: 11, to: 10, dur: Math.max(10, lashing), fov: 40 },
    { at: lashing, move: "push", look: [X, 1.4, 0], dir: [-1, 0.2, 0.35], to: 6.5, dur: Math.max(10, tb - lashing) },
    { at: tb, move: "push", look: [X - 0.3, 0.55, -ROW], dir: [-1, 0.3, 0.45], to: 2.2, dur: Math.max(10, tight - tb) },
    { at: tight, move: "pullback", look: [X, 2.4, 0], dir: [-1, 0.25, 0.3], to: 8.5, dur: Math.max(10, end - tight) },
  ]);
  // rods: from the deck's lashing point at the foot of a row, across to the opposite corner of tier 1 and tier 2
  const rodsK = k01(f, lashing, Math.max(8, tie - lashing));
  const spin = f >= tb ? (f - tb) * 0.35 * (1 - k01(f, tight, 8)) : 0;
  const rodList: { a: V3; b: V3 }[] = [];
  for (const r of [-1, 0, 1]) for (const s of [-1, 1]) {
    const z = r * ROW;
    rodList.push({ a: [X - 0.05, TIER, z + s * (BOX.w / 2 - 0.06)], b: [X - 0.55, 0.02, z - s * (BOX.w / 2 - 0.1)] });
    rodList.push({ a: [X - 0.05, TIER * 2, z + s * (BOX.w / 2 - 0.06)], b: [X - 0.65, 0.02, z - s * (BOX.w / 2 - 0.25)] });
  }
  const lit = k01(f, rods, 6) * (1 - 0.5 * k01(f, tb, 10)) + 0.5 * k01(f, pull, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={6} fog={{ color: "#05080f", near: 8, far: 28 }}>
        <Camera3D keys={keys} seed="v120221-lash" />
        <Rain frame={f} center={[X - 3, 3, 0]} size={[10, 8, 10]} count={700} />
        <group rotation-x={roll}>
          {/* the hatch cover and the deck at the stack's foot */}
          <Block size={[8, 0.25, 5]} preset="clay" color="#2f5d7c" position={[0, -0.13, 0]} />
          <Block size={[1.6, 0.25, 5]} preset="clay" color="#4c535d" position={[X - 0.8, -0.13, 0]} />
          <group rotation-x={shear * 0.8}>
            {Array.from({ length: 5 }, (_, t) => (
              <group key={t}>
                <group position={[0, t * TIER, 0]}>
                  <Stack n={1} rows={3} seed={t * 2 + 1} lit={() => (t >= 3 ? 0.8 * k01(f, tip, 6) * (1 - fix) : t < 2 ? 0.4 * k01(f, lower, 6) * (1 - k01(f, tb, 10)) : 0)}
                    tint={() => (t >= 3 && f >= tip && fix < 0.8 ? "#c0392b" : undefined)} />
                </group>
              </group>
            ))}
          </group>
          {rodList.map((r, i) => <LashingRod key={i} a={r.a} b={r.b} k={rodsK} spin={spin} lit={lit} />)}
        </group>
        <Label3D at={[X - 0.3, TIER * 1.2, ROW]} offset={[-0.4, 1.5, 0.9]} text="lashing rods" start={rods} end={tb} px={60} color={TECH.cyan} align="center" />
        <Label3D at={[X - 0.5, 0.25, -ROW]} offset={[-0.3, 0.7, 0.5]} text="turnbuckle" start={tb + 4} end={end + 10} px={60} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Lashing;
