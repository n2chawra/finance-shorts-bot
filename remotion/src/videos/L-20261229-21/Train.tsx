// Train: a clock museum's display table at night. The going train is laid out big, wheel by wheel, standing upright in
// a meshing chain from left to right: the barrel, the centre wheel, the third, the fourth and the escape wheel, each one
// smaller and quicker; behind them on a stand, the watch's dial with its hands, fed by the same wheels. The wheels turn
// from the run clock (acts.tsx: run, slow, fast, stop, the parts by name). This place's own actions: chain (a pulse of
// light runs along the wheels from the barrel to the escape wheel), pinion (the camera's part shows its small pinion
// bright), dial (the dial stand rises behind the train), unleash (the barrel spins free and the wheels blur), hold (a
// steel hand stops the escape wheel and the whole train halts), ask (a question mark), count (a rolling counter of turns
// on a plaque, from params.fig).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, NIGHT, q, qs, Shot, SignBoard, useBeat, Words, type Anchor } from "./kit";
import { Ask, Ping, watchState } from "./acts";
import { Dial, escapement, GILT, GOLD, STEELC, train, Wheel } from "./watch";

type W = { id: string; x: number; y: number; r: number; n: number; color: string; kind?: "gear" | "club" };
const WHEELS: W[] = [
  { id: "barrel", x: -7.2, y: 3.6, r: 2.4, n: 84, color: GILT },
  { id: "centre", x: -3.1, y: 2.9, r: 1.75, n: 80, color: GOLD },
  { id: "third", x: 0.0, y: 2.4, r: 1.35, n: 75, color: GOLD },
  { id: "fourth", x: 2.6, y: 2.1, r: 1.15, n: 70, color: GOLD },
  { id: "escape", x: 4.8, y: 1.9, r: 0.95, n: 15, color: STEELC, kind: "club" },
];

const Train: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, has, at } = b;
  const s = watchState(b, { coil: 0.7 });
  const held = has("hold") && f >= at("hold");
  const { esc } = escapement(held ? Math.min(s.run, (at("hold") - 0) * 1) : s.run, 1.2, 30);
  const unl = has("unleash") ? Math.max(0, f - at("unleash")) : 0;
  const tr = train(esc - (held ? 0 : Math.min(unl, 90) * 0.09));
  const ang: Record<string, number> = { barrel: tr.barrel, centre: tr.centre, third: tr.third, fourth: tr.fourth, escape: esc - Math.min(unl, 90) * 0.2 };
  const dial = has("dial") ? k("dial", 30) : 0;
  const chain = has("chain") ? (f - at("chain")) / 50 : -1;
  const ask = k("ask", 12), hold = k("hold", 10);
  const hl = s.hl ?? {};
  const anchors: Record<string, Anchor> = {
    train: { look: [-1.2, 2.8, 0], dir: [0.1, 0.18, 1], d: 15 },
    barrel: { look: [-7.2, 3.6, 0.3], dir: [-0.15, 0.1, 1], d: 7.5 },
    centre: { look: [-3.1, 2.9, 0.3], dir: [0.1, 0.1, 1], d: 6 },
    third: { look: [0, 2.4, 0.3], dir: [0.2, 0.15, 1], d: 5 },
    fourth: { look: [2.6, 2.1, 0.3], dir: [0.15, 0.1, 1], d: 4.8 },
    escape: { look: [4.8, 1.9, 0.3], dir: [0.35, 0.15, 1], d: 4.2 },
    dial: { look: [0.5, 5.2 + 0 * dial, -3.4], dir: [0.05, 0.1, 1], d: 9 },
    side: { look: [-1, 2.8, 0], dir: [0.9, 0.3, 0.6], d: 15 },
  };
  const pos = (n: string): V3 => {
    const a = anchors[n]?.look ?? [0, 2, 0];
    const w = WHEELS.find((x) => x.id === n);
    return w ? [w.x - 0.2, w.y + w.r + 0.5, 0.6] : [a[0] + 0.6, a[1] + 1.6, a[2] + 0.6];
  };
  const signP: V3 = [-8.5, 7.6, -2.6];
  // the pulse along the chain: through each wheel's centre in turn
  const pulse = (): V3 | null => {
    if (chain < 0 || chain > 1) return null;
    const u = chain * (WHEELS.length - 1), i = Math.floor(u), t = u - i;
    const a = WHEELS[i]!, c = WHEELS[Math.min(WHEELS.length - 1, i + 1)]!;
    return [a.x + (c.x - a.x) * t, a.y + (c.y - a.y) * t, 0.6];
  };
  const pp = pulse();
  return (
    <Shot p={p} b={b} anchors={anchors} seed="train" backdrop={NIGHT} bloom={1.15} fov={36}
      dust={{ c: [0, 3, 0], r0: 7, r1: 22, size: 0.06, color: "#bcd6ff" }}>
      <Focus at={anchors.train!.look} range={7} />
      <directionalLight position={[-6, 12, 10]} intensity={1.2} />
      <pointLight position={[0, 8, 6]} intensity={2.2} distance={26} color="#fff0d6" />
      <pointLight position={[8, 3, 5]} intensity={1.1} distance={20} color="#9fc8ff" />
      {/* the display table: a dark velvet top on a wooden plinth, a brass rail */}
      <mesh position={[-1, -0.35, 0]}><BevelGeometry args={[22, 0.7, 8]} /><Grain k="table" c="#3a2416" /></mesh>
      <mesh position={[-1, 0.04, 0.2]} material={mat("rubber", "#1c2346")}><BevelGeometry args={[20.5, 0.1, 6.6]} /></mesh>
      <mesh position={[-1, 0.3, 3.6]} rotation-z={Math.PI / 2} material={mat("brushed", GILT)}><cylinderGeometry args={[0.07, 0.07, 21, 12]} /></mesh>
      <mesh position={[0, 5, -6]}><BevelGeometry args={[30, 12, 0.3]} /><Grain k="hall" c="#151b2e" /></mesh>
      {/* glass cases of clocks along the far wall */}
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[-12 + i * 4.8, 3, -5.4]}>
          <mesh material={mat("glass", "#cfe3ff", { transparent: true, opacity: 0.12 })}><BevelGeometry args={[2.6, 4.4, 1.2]} /></mesh>
          <mesh position={[0, 0.6, 0]} material={mat("brushed", i % 2 ? GOLD : STEELC)}><torusGeometry args={[0.7, 0.07, 8, 32]} /></mesh>
          <mesh position={[0, 0.6, -0.2]} material={mat("white", "#e8e2d0")}><circleGeometry args={[0.66, 32]} /></mesh>
          <mesh position={[0, 0.6, 0]} rotation-z={-f * 0.01 * (i + 1)} material={mat("white", "#1a1a1a")}><boxGeometry args={[0.04, 0.55, 0.02]} /></mesh>
        </group>
      ))}
      <Hit f={f} hit={hitFrames(b)} amp={0.006}>
        {/* posts holding each wheel upright */}
        {WHEELS.map((w) => (
          <group key={w.id}>
            <mesh position={[w.x, w.y / 2, -0.45]} material={mat("brushed", "#30353f")}><BevelGeometry args={[0.24, w.y, 0.24]} /></mesh>
            <Wheel n={w.n} r={w.r} depth={0.22} angle={ang[w.id]!} k={hl[w.id as "barrel"]} color={w.color} kind={w.kind ?? "gear"} holes={w.kind ? 3 : w.id === "barrel" ? 0 : 5} pinion={w.r * 0.16} position={[w.x, w.y, 0]} />
            {has("pinion") && (
              <mesh position={[w.x, w.y, 0.32]} material={glow(TECH.cyan, q(0.8 * k("pinion", 16)))}><torusGeometry args={[w.r * 0.2, 0.035, 6, 30]} /></mesh>
            )}
          </group>
        ))}
        {/* the steel finger that stops the escape wheel */}
        {hold > 0.02 && <mesh position={[4.8 + 1.4, 1.9 + 1.6 * (1 - hold), 0.4]} rotation-z={0.6} material={mat("brushed", STEELC)}><BevelGeometry args={[1.2, 0.22, 0.2]} /></mesh>}
        {has("hold") && <Ping f={f} start={at("hold") + 6} at={[5.6, 2.3, 0.6]} r={0.6} />}
      </Hit>
      {pp && <mesh position={pp} material={glow(TECH.amber, 0.95)}><sphereGeometry args={[0.22, 14, 10]} /></mesh>}
      {/* the dial on its stand behind the train, fed by the same wheels */}
      <group position={[0.5, 1.6 + 3.6 * dial, -3.4]} scale={qs(0.3 + 0.7 * dial) * 0.9}>
        <mesh position={[0, -3.2, -0.3]} material={mat("brushed", "#30353f")}><BevelGeometry args={[0.4, 3.4, 0.3]} /></mesh>
        <mesh material={mat("brushed", STEELC)}><torusGeometry args={[3.05, 0.22, 12, 64]} /></mesh>
        <Dial minute={tr.minute} hour={tr.hour} seconds={tr.seconds} chrono={0} k={hl.hands} position={[0, 0, 0]} />
      </group>
      <Ask k={ask} at={[6.6, 4.2, 1]} />
      <mesh position={[0, -0.4, 0]} material={glow(TECH.white, q(0.02))}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={4.8} h={1.0} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.46} />
    </Shot>
  );
};
export default Train;
