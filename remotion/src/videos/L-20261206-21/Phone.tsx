// Phone: a phone standing on a dark café table, a chatbot answer on its screen; behind it NVIDIA's chip rises out of
// the dark, turns to face us, a seam of light runs down its middle and its two halves part a hair.
// Actions: glow, type, chip, name, turn, seam, ask, back, split.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, FigLabel3D, glow, mat, TECH, type V3 } from "../../three/index";
import { BWPackage } from "./chip";
import { Ask, grainTexture, q, Hit, Shot, useBeat, Words, WARM, type Anchor } from "./kit";

const BUBBLES: { x: number; w: number; me: boolean }[] = [
  { x: 0.18, w: 0.8, me: true }, { x: -0.1, w: 1.05, me: false }, { x: -0.1, w: 1.0, me: false }, { x: -0.18, w: 0.85, me: false }, { x: -0.1, w: 1.05, me: false },
];

const Phone: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const hot = (n: string, d = 14) => (has(n) ? k(n, d) : 0);
  const glowS = Math.max(0.5, hot("glow"));
  const typeK = has("type") ? Math.max(0, Math.min(1, (f - at("type")) / 40)) : 0.4;
  const chip = hot("chip", 26), turn = hot("turn", 24), name = hot("name"), seam = hot("seam"), split = hot("split", 10);
  const parted = split > 0 ? 0.12 * Math.sin(Math.min(1, (f - at("split")) / 30) * Math.PI) : 0;
  const back = has("back") ? Math.max(0, Math.min(1, (f - at("back")) / 22)) : 1;
  const anchors: Record<string, Anchor> = {
    phone: { look: [0, 1.8, 0.6], dir: [0.12, 0.16, 1], d: 4.4 },
    both: { look: [0, 2.5, -0.8], dir: [0.12, 0.14, 1], d: 7.0 },
    chip: { look: [0, 3.0, -2.2], dir: [0.08, 0.12, 1], d: 6.6 },
  };
  const pos = (on: string): V3 => ({ chip: [1.9, 4.3, -2.0], phone: [1.0, 3.0, 0.7] } as Record<string, V3>)[on] ?? [0, 3, 0];
  const chipY = -1.5 + 4.5 * chip;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="phone" backdrop={WARM} floor={false} bloom={1.15} light={0.9}
      dust={{ c: [0, 2, -1], r0: 3, r1: 10, size: 0.05, color: "#ffcf9a" }} fog={{ color: "#070403", near: 14, far: 36 }}>
      {/* the café table */}
      <mesh position={[0, -0.05, 0]} receiveShadow><boxGeometry args={[12, 0.1, 6]} /><meshStandardMaterial color="#5a3a24" map={grainTexture("table", "#6b4528", 30, 2000, "rgba(30,18,10,0.5)", 1024, 512, 0.5, 1.5, 2, [10, 60])} roughness={0.75} /></mesh>
      <mesh position={[3.4, 0.35, 0.8]} material={mat("white", "#e8e2d8")}><cylinderGeometry args={[0.32, 0.25, 0.7, 32]} /></mesh>
      <mesh position={[3.4, 0.68, 0.8]} material={mat("clay", "#2a170c")}><cylinderGeometry args={[0.28, 0.28, 0.02, 32]} /></mesh>
      {/* the phone, leaning on a little stand */}
      <Hit f={f} hit={b.hit0}><group position={[0, 0.1, 0.6]} rotation-x={-0.12} rotation-y={0.04 * Math.sin(f * 0.01)}>
        <group position={[0, 1.65, 0]}>
          <Block size={[1.6, 3.3, 0.12]} radius={0.16} material={mat("glossy", "#14161c")} castShadow />
          <mesh position={[0, 0, 0.065]} material={glow("#1a2f5a", 1)}><planeGeometry args={[1.48, 3.16]} /></mesh>
          {/* header bar */}
          <mesh position={[0, 1.38, 0.07]} material={glow("#22324e", q(glowS, 10))}><planeGeometry args={[1.48, 0.28]} /></mesh>
          {/* chat bubbles: the question, then the answer typing in */}
          {BUBBLES.map((bb, i) => {
            const show = i === 0 ? 1 : Math.max(0, Math.min(1, typeK * 5 - (i - 1)));
            if (show <= 0.02) return null;
            return (
              <mesh key={i} position={[bb.x - (1 - show) * bb.w * 0.5 * (bb.me ? -1 : 1), 0.95 - i * 0.42, 0.075]} scale={[show, 1, 1]}
                material={glow(bb.me ? "#4a8cff" : "#dfe8f7", q(glowS * (0.75 + 0.25 * back), 10))}>
                <planeGeometry args={[bb.w, i === 0 ? 0.3 : 0.32]} />
              </mesh>
            );
          })}
          {/* a dot of light coming back into the phone (the loop) */}
          {has("back") && back < 1 && <mesh position={[0, 3.6 - 3.0 * back, 0.3]} material={glow(TECH.white, 1)}><sphereGeometry args={[0.1, 12, 8]} /></mesh>}
        </group>
        <mesh position={[0, 0.6, -0.4]} rotation-x={0.5} material={mat("brushed", "#7c8592")}><boxGeometry args={[0.6, 1.2, 0.08]} /></mesh>
      </group></Hit>
      {/* the chip rising behind */}
      {chip > 0.01 && (
        <group position={[0, chipY, -2.4]} rotation-x={Math.PI / 2 - 0.25 + 0.25 * turn} rotation-z={-0.4 * (1 - turn)}>
          <group position={[-parted, 0, 0]}><BWPackage lit={q(0.3 + 0.4 * seam, 20)} litL={q(0.3 + 0.5 * seam, 20)} seam={q(seam, 10)} hbm={0.2} f={f} scale={1.25} sep={parted} /></group>
        </group>
      )}
      {name > 0.02 && <FigLabel3D fig="NVIDIA" at={[0, chipY + 1.9, -2.2]} start={at("name")} count={0} face="front" height={0.42} color={TECH.white} plate={false} />}
      <Ask b={b} at={[0, 5.4, -2.2]} px={120} />
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};

export default Phone;
