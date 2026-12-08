// Phone: a phone propped on a dark desk at night, a chatbot open on it; far away (a cut on its word) the bare NVIDIA
// chip on a lit stand in a dark data-centre aisle. Actions (params.moments `do`): type (the question types in), send,
// beam (the question leaves as a glowing dot; in `back` it falls back in), chip (the chip and the NVIDIA wordmark),
// fig, trail, land, stream (answer lines stream in), clear (the screen clears), seam (the chip's two halves glow).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, TECH, type V3 } from "../../three/index";
import { Beam, lerpV, NIGHT, NvidiaMark, q, Shot, useBeat, Words, type Anchor, Hit, hitFrames } from "./kit";
import { chatTexture, GREEN, HallRacks, Package } from "./chip";

const PH: V3 = [-30, 0, 0];
const SCREEN: V3 = [PH[0], 2.75, 0.3];
const QUESTION = "How does an AI chip answer me?";

const Phone: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const on = (n: string) => has(n) && f >= at(n);
  // the question: typed when the beat types it (after a clear, in the loop), else already there
  const cleared = on("clear");
  const typing = has("type") && (!has("clear") || cleared);
  const chars = typing ? Math.max(0, Math.min(QUESTION.length, Math.floor((f - at("type")) / 1.1))) : cleared ? 0 : QUESTION.length;
  const lines = cleared && !(has("stream") && at("stream") > at("clear")) ? 0 : has("stream") ? (at("stream") <= 2 ? 8 : on("stream") ? Math.min(8, 1 + Math.floor((f - at("stream")) / 5)) : 0) : 0;
  const caret = Math.floor(f / 9) % 2 === 0;
  const tex = chatTexture(QUESTION, chars, lines, caret);
  const isBack = has("land");
  // the question dot: up and away (hook), or down and in (back)
  const up: V3 = [PH[0] + 3, 7.5, -4];
  let dot: V3 | null = null;
  if (!isBack && on("send")) dot = lerpV([SCREEN[0] + 0.85, SCREEN[1] + 0.2, SCREEN[2] + 0.3], up, k("beam", 26));
  if (isBack && f < at("land")) dot = lerpV(up, SCREEN, Math.min(1, (f - at("beam", 0)) / Math.max(1, at("land") - at("beam", 0))));
  const chipOn = on("chip");
  const anchors: Record<string, Anchor> = {
    phone: { look: [PH[0], 1.7, 0], dir: [0.3, 0.22, 1], d: 7.6 },
    screen: { look: [PH[0], 2.75, 0.1], dir: [0.1, 0.05, 1], d: 3.6 },
    chip: { look: [0, 1.0, 0], dir: [0.35, 0.5, 1], d: 5.2 },
  };
  const pos = (on2: string): V3 => (on2 === "plate" ? [2.0, 1.25, 0.6] : [0, 1.3, 0]);
  return (
    <Shot p={p} b={b} anchors={anchors} seed="phone" backdrop={NIGHT} floor="reflect" bloom={1.15} light={0.85}
      dust={{ c: [-15, 2, -2], r0: 4, r1: 18, size: 0.07, color: "#8fc2ff" }} fog={{ color: "#03050c", near: 14, far: 40 }}
      extra={<NvidiaMark k={chipOn ? k("chip", 12) : 0} y={215} w={340} />}>
      {/* the desk, a lamp, the phone on its stand */}
      <mesh material={mat("clay", "#2a1e16", { roughness: 0.7 })} position={[PH[0], -0.1, -0.5]}><boxGeometry args={[9, 0.2, 5]} /></mesh>
      <mesh position={[PH[0] + 3.2, 2.4, -1.8]} material={glow("#ffd9a0", 0.7)}><sphereGeometry args={[0.22, 16, 12]} /></mesh>
      <pointLight position={[PH[0] + 3.2, 2.5, -1.4]} intensity={1.6} distance={7} color="#ffcf90" />
      <Block size={[0.9, 0.12, 0.7]} radius={0.04} material={mat("brushed", "#30343c")} position={[PH[0], 0.06, 0.1]} />
      <group position={[PH[0], 1.72, 0]} rotation-x={-0.12}>
        <mesh material={mat("glossy", "#15171c")}><boxGeometry args={[1.55, 3.15, 0.12]} /></mesh>
        <mesh position={[0, 0, 0.065]}><planeGeometry args={[1.4, 2.95]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      </group>
      {dot && <mesh position={dot} material={glow(TECH.cyan, 1)}><sphereGeometry args={[0.12, 14, 10]} /></mesh>}
      {isBack && on("trail") && <Beam a={up} b={SCREEN} r={0.02} color={TECH.cyan} o={q(0.5 * (1 - k("land", 20)))} />}
      {/* the chip on its stand in the aisle */}
      <group>
        <mesh position={[0, 0.4, 0]} material={mat("brushed", "#2a2e36")}><cylinderGeometry args={[1.6, 1.8, 0.8, 32]} /></mesh>
        <Hit f={f} hit={hitFrames(b)}><Package position={[0, 0.82, 0]} scale={0.55} lit={chipOn ? 0.3 + 0.5 * k("chip", 14) + (on("pulse") ? 0.3 * Math.abs(Math.sin((f - at("pulse")) * 0.2)) : 0) : 0.2} seam={k("seam", 12)} part={k("seam", 14) * 0.4} f={f} /></Hit>
        <pointLight position={[0, 3, 2]} intensity={chipOn ? 2.2 : 0.6} distance={8} color="#bfe6ff" />
        <mesh position={[0, 0.81, 0]} rotation-x={-Math.PI / 2} material={glow(GREEN, q(0.25 * k("chip", 14)))}><ringGeometry args={[1.62, 1.7, 48]} /></mesh>
        <group position={[0, 0, -9]}><HallRacks f={f} /></group>
      </group>
      <Words b={b} pos={pos} px={44} />
    </Shot>
  );
};
export default Phone;
