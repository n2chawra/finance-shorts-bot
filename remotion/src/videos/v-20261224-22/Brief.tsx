// Brief: "Light was Apple's answer to a brief: match a mouse that cost {fact1},"
// A design studio bench under a lamp: Apple's see-through mouse at one end, its light flickering in the wheel; the
// older, costlier mouse at the other. "Light": the beam flickers in Apple's mouse, lit. "answer" (the camera slides along
// the bench to the old mouse). "brief": a brief sheet slides onto the bench beside it. "match": the old mouse rolls
// forward, its ball bearings glinting in its cutaway. "cost" (close on its price tag): the tag swings round, the figure
// on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { BallMouse, Camera3D, FigLabel3D, Focus, glow, Label3D, LabMouse, MOUSE, mat, PaperSheet, TECH } from "../../three/index";
import { APPLE_AT, BENCH, BenchTop, camKeys, CREEP, k01, OLD_AT, RecTag, StudioStage } from "./props";

type Params = { fig?: { old?: string } };

const Brief: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const light = m.at("light", 10);
  const answer = m.at("answer", 36);
  const brief = m.at("brief", 50);
  const match = m.at("match", 73);
  const cost = m.at("cost", 99);
  const roll = k01(f, match, 30) * 1.0;
  const swing = k01(f, cost - 4, 14);
  const tagAt: [number, number, number] = [OLD_AT[0] + 3.4 + roll, 0.9, OLD_AT[2] + 0.7];
  return (
    <StudioStage f={f} overlay={<><RecTag /><SourceLine p={p} y={260} /></>} motes={[0, 2, 0]}>
      <Camera3D keys={camKeys(p, { ...BENCH, tag: { ...BENCH.tag!, look: [OLD_AT[0] + 3.9, 1.0, OLD_AT[2] + 0.7] } })} seed="v2422-brief" drift={0.004} />
      <Focus at={f < answer ? APPLE_AT : f < cost ? OLD_AT : tagAt} range={3} />
      <BenchTop />
      <pointLight position={[0, 5, 2]} intensity={24} distance={14} color="#ffe0b0" />
      <BallMouse position={APPLE_AT} rotation-y={0.35} see={0.5} detSee={0.6} flare={2} beam={k01(f, light, 6)} travel={[CREEP * 2 * f, 0]}
        hi={{ detX: 0.6 * k01(f, light, 6) * (1 - k01(f, answer, 12)) }} f={f} hit={[light]} />
      <LabMouse position={[OLD_AT[0] + roll, 0, OLD_AT[2]]} see={0} ballTurn={roll * 2} f={f} hit={[match, cost]} />
      {/* the brief sheet slides in beside the old mouse */}
      <PaperSheet at={[OLD_AT[0] - 1.6 - 3 * (1 - k01(f, brief, 16)), 0.02, OLD_AT[2] + 1.8]} size={[2.2, 2.9]} flat rotZ={0.25} opacity={k01(f, brief, 10)} />
      {/* the price tag on a string from the old mouse's cable */}
      <group position={tagAt} rotation-y={-1.2 * (1 - swing)}>
        <mesh material={mat("clay", "#0d1424", { roughness: 0.7 })} castShadow><boxGeometry args={[1.5, 0.85, 0.03]} /></mesh>
        <mesh position={[0, 0, -0.01]} material={glow(TECH.amber, 0.9)} userData={{ noClip: true }}><boxGeometry args={[1.6, 0.95, 0.02]} /></mesh>
        <mesh position={[-0.85, 0.0, 0]} rotation-z={Math.PI / 2} material={mat("clay", "#b9a27a")}><cylinderGeometry args={[0.012, 0.012, 0.7, 6]} /></mesh>
      </group>
      {fig.old && <FigLabel3D fig={fig.old} caption="the mouse to beat" at={[tagAt[0], tagAt[1] + 0.05, tagAt[2] + 0.12]} start={cost} count={14} px={110} height={0.8} color={TECH.amber} />}
      <Label3D at={[APPLE_AT[0], 1.6, APPLE_AT[2]]} offset={[0.2, 0.6, 0.3]} text="APPLE" sub="light inside" start={light} end={answer + 10} px={60} color={MOUSE.colors.litA} />
      <Label3D at={[OLD_AT[0], 1.5, OLD_AT[2]]} offset={[-0.6, 0.7, 0.3]} text="THE OLD MOUSE" sub="ball bearings, brushes" start={brief} end={cost} px={58} color={TECH.white} />
    </StudioStage>
  );
};
export default Brief;
