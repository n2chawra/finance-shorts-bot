// Down: "But where does all that water go? On the far side the ship steps back down, and every chamber it empties pours that lake water out to the sea."
// The Pacific side, seen from the sea end at noon (medium): the ship in the top chamber; "down": its water drains;
// "every": each chamber drops in turn; "empties" (wide): the last chamber empties; "pours": water streams out of the
// last gate; "water": it spreads into the sea; "sea" (medium): the camera follows it out.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, Dots3D, Label3D, LOCK, rnd, Stage3D, TECH } from "../../three/index";
import type { V3 } from "../../three/index";
import { FOG, Flight, k01, Ship } from "./props";

const NOON = { top: "#3b6fb3", bottom: "#a9c8e6", glow: "rgba(255,240,200,0.12)" };

const Down: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const where = m.at("where", 2);
  const far = m.at("far", 30);
  const down = m.at("down", 20);
  const steps = m.at("steps", 36);
  const chamberW = m.at("chamber", 46);
  const empties = m.at("empties", 50);
  const pours = m.at("pours", 58);
  const water = m.at("lake", 72);
  const go = m.at("go", 12);
  const sea = m.at("sea", 82);
  const end = Math.max(m.end, sea + 20);
  const { L, H } = LOCK;
  const u = k01(f, far, Math.max(20, pours - far), (t) => t);
  const pos = 3 * (1 - u); // 3 = in the top chamber at the lake's level, 0 = down at the sea
  const ci = Math.max(0, Math.min(2, Math.ceil(pos) - 1));
  const x = 4.6 + ci * L;
  const level = pos * H;
  const levels = [0, 1, 2].map((i) => (i > ci ? 0 : i === ci ? Math.max(0, pos - ci) : 0));
  const out = k01(f, pours, 10);
  const spray: V3[] = Array.from({ length: Math.round(420 * out) }, (_, i) => {
    const t = (rnd("po", i) + f * 0.015) % 1;
    return [-0.2 - t * 9, 0.08 + 0.3 * (1 - t) + 0.06 * Math.sin(t * 9 + i), (rnd("po", i + 500) - 0.5) * (LOCK.W + t * 8)];
  });
  const keys = direct({}, [
    { at: 0, move: "push", look: [18, 2.2, 0], dir: [0.8, 0.5, -0.33], from: 13, to: 12, dur: Math.max(10, empties), fov: 42 },
    { at: empties, move: "pullback", look: [6, 0.6, 0], dir: [0.8, 0.52, -0.3], to: 18, dur: Math.max(10, sea - empties) },
    { at: sea, move: "push", look: [-2, 0, 0], dir: [0.75, 0.5, -0.43], to: 14, dur: Math.max(12, end - sea) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NOON} floor={false} bloom={1.05} dof={0} blur={1} shadowBox={40} fog={FOG}>
        <Camera3D keys={keys} seed="v120422-down" />
        <Flight levels={levels} gates={[out, ci === 0 && pos < 1.05 && pos > 0.9 ? 1 : 0, 0, 0]} f={f} />
        <Ship x={x} level={level} f={f} hit={[where, go, far, steps, chamberW, empties]} seed="pac" />
        {spray.length > 0 && <Dots3D points={spray} color="#ffffff" size={0.14} bright={1.5} />}
        <Label3D at={[-5, 0, 0]} offset={[0, 1.6, 0]} text="to the sea" start={water} px={60} color={TECH.cyan} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Down;
