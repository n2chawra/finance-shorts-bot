// Climb: "Pull the other lever, the collective, and the whole plate rises. Every blade bites more, and it climbs."
// Three places, cut on words: the collective lever beside the seat (close); "rises": the rotor head, the plate sliding up
// the mast (medium); "climbs": the helicopter rising off the field (wide).
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, CollectiveLever, direct, Label3D, punch, RotorHead, Stage3D, Tacho3D, TECH } from "../../three/index";
import { BACK, Field, FOG, Heli, k01, SPIN } from "./props";

const LEVER: [number, number, number] = [12, 0, 0];
const HEAD: [number, number, number] = [0, 0, 0];
const SKY: [number, number, number] = [-12, 0, 0];

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pull = m.at("pull", 4);
  const lever = m.at("lever", 16);
  const coll = m.at("collective", 40);
  const rises = m.at("rises", 74);
  const every = m.at("every", 92);
  const climbs = m.at("climbs", 130);
  const other = m.at("seat", 18);
  const whole = m.at("whole", 60);
  const bites = m.at("bites", 110);
  const end = Math.max(m.end, climbs + 20);
  const lift = k01(f, rises, 16);
  const keys = direct({}, [
    { at: 0, move: "push", look: [LEVER[0] + 0.6, 0.35, -0.4], dir: [0.25, 0.3, 0.92], from: 3.0, to: 2.7, dur: Math.max(8, rises), fov: 40 },
    { at: rises, move: "cut", pos: [HEAD[0] + 1.4, 1.9, 4.0], look: [HEAD[0], 0.8, 0] },
    { at: rises + 1, move: "push", look: [HEAD[0], 0.8, 0], dir: [0.33, 0.25, 0.91], from: 4.4, to: 4.0, dur: Math.max(8, climbs - rises - 1) },
    { at: climbs, move: "cut", pos: [SKY[0] + 4.3, 3.6, 2.6], look: [SKY[0], 2.1, 0] },
    { at: climbs + 1, move: "pullback", look: [SKY[0] + 0.1, 2.4, 0], dir: [0.82, 0.22, 0.53], from: 5.2, to: 5.8, dur: Math.max(8, end - climbs - 1) },
  ]);
  const up = k01(f, climbs, 30);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={keys} seed="v0522-climb" />
        {/* the seat and the lever */}
        <group position={LEVER}>
          <Block size={[1.4, 0.18, 1.0]} preset="glossy" color="#151a24" position={[0.5, -0.5, -0.7]} />
          <Block size={[1.4, 1.0, 0.16]} preset="glossy" color="#151a24" position={[0.5, 0.0, -1.2]} />
          <Block size={[2.6, 1.4, 0.14]} preset="glossy" color="#11151d" position={[0.9, 0.9, -1.5]} />
          {[0, 1, 2].map((i) => (
            <Tacho3D key={i} position={[0.2 + i * 0.7, 0.95, -1.4]} r={0.28} needle={0.3 + 0.2 * i + 0.1 * k01(f, pull, 20)} color={i === 1 ? TECH.amber : TECH.cyan} lit={0.6} />
          ))}
          <CollectiveLever scale={1 + 0.06 * punch(f, [pull, other, lever])} position={[0, -0.3, 0]} raise={k01(f, pull, 14)} lit={k01(f, lever, 6)} />
          <Label3D at={[0.9, 0.2, 0]} offset={[0.1, 0.6, 0.2]} text="collective" start={coll} px={58} color={TECH.amber} align="center" />
        </group>
        <group position={HEAD}>
          <RotorHead psi={f * SPIN} lift={lift} heat={k01(f, every, 8)} rodLit={f >= rises && f < every ? 0.7 : 0} f={f} hit={[pull, other, whole, rises, every, bites]} bladeR={2.2} />
        </group>
        <group position={SKY}>
          <Field y={-0.4} f={f} />
          <Heli f={f} hit={climbs} y={1.4 + 1.4 * up} ring={0.5} />
        </group>
      </Stage3D>
    </Freeze>
  );
};
export default Climb;
