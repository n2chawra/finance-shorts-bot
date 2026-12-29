// Lab: a 1965 test lab, recreated. Along one long bench stand the machines the candidate chronographs went through:
// an oven with a glowing window, a freezer frosted white, a humidity cabinet full of mist, a shock rig with a swinging
// hammer, and a centrifuge arm; in the middle, on a turntable, the three candidate watches. Each machine works on its
// word, with the watch inside it still running (acts.tsx: run, the parts by name). This place's own actions: oven (the
// oven's door shuts, its window glows orange, its gauge climbs), freeze (frost creeps over the freezer, its gauge
// drops), humid (mist rolls through the cabinet, drops bead on its glass), shock (the hammer swings down and the watch
// jolts), spin (the centrifuge arm spins up with a watch at its tip), pass (the winning watch rises on the turntable
// in a ring of light), fail (the two other candidates sink and dim), moon (the Moon rises in the lab's window), ask
// (a question mark), list (a clipboard of requirements slides in).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Focus, glow, mat, TECH, type V3 } from "../../three/index";
import { BevelGeometry } from "../../three/Bevel";
import { Grain, Hit, hitFrames, q, qs, Shot, SignBoard, STEEL, useBeat, Words, type Anchor } from "./kit";
import { Ask, Gauge, jolt, Ping, watchState } from "./acts";
import { STEELC, Watch } from "./watch";

/** A test cabinet: an open steel box glowing inside (`k` the test running), the watch on a stand in its mouth, a
 * display panel on top; heat shimmers orange round the watch, cold frosts it, wet beads drops on it. */
const Chamber: React.FC<{ x: number; body: string; inside: string; k: number; f: number; s: ReturnType<typeof watchState>; kind: "heat" | "cold" | "wet" }> = ({ x, body, inside, k, f, s, kind }) => (
  <group position={[x, 0, 0]}>
    <mesh position={[0, 2.3, -0.4]} material={mat("brushed", body)}><BevelGeometry args={[3.8, 4.4, 2.6]} /></mesh>
    <mesh position={[0, 2.3, 0.92]} material={glow(inside, q(0.25 + 0.6 * k))}><BevelGeometry args={[2.8, 2.9, 0.04]} /></mesh>
    <mesh position={[0, 4.75, 0.6]} material={mat("glossy", "#0b1016")}><BevelGeometry args={[2.6, 0.7, 0.2]} /></mesh>
    <mesh position={[0, 0.95, 1.3]} material={mat("brushed", "#8a929c")}><cylinderGeometry args={[0.5, 0.6, 0.3, 24]} /></mesh>
    <group position={[0, 2.3, 1.3]} scale={0.42}>
      <Watch s={s} strap={false} />
    </group>
    {kind === "heat" && k > 0.02 && Array.from({ length: 10 }, (_, i) => (
      <mesh key={i} position={[-1.1 + i * 0.25, 1.2 + ((f * 0.02 + i * 0.37) % 2.4), 1.6]} material={glow("#ffb070", q(0.5 * k))}><sphereGeometry args={[0.05, 6, 4]} /></mesh>
    ))}
    {kind === "cold" && k > 0.02 && Array.from({ length: 30 }, (_, i) => (
      <mesh key={i} position={[-1.3 + (i % 6) * 0.52 + 0.1 * Math.sin(i), 1.1 + Math.floor(i / 6) * 0.55, 1.75]} material={glow("#ffffff", q(0.75 * Math.min(1, k * 2 - i / 30)))}><circleGeometry args={[0.07 + 0.05 * (i % 3), 6]} /></mesh>
    ))}
    {kind === "wet" && k > 0.02 && Array.from({ length: 22 }, (_, i) => (
      <mesh key={i} position={[-1.3 + ((i * 0.53) % 2.6), 3.6 - ((f * 0.015 + i * 0.29) % 2.6), 1.75]} material={glow("#dff3ff", q(0.6 * k))}><sphereGeometry args={[0.06 + 0.03 * (i % 3), 8, 6]} /></mesh>
    ))}
  </group>
);

const Lab: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, has, at } = b;
  const s = watchState(b, { coil: 0.8 });
  const oven = k("oven", 30), freeze = k("freeze", 40), humid = k("humid", 30), spinK = k("spin", 40);
  const pass = k("pass", 30), fail = k("fail", 30), moon = k("moon", 50), ask = k("ask", 12), list = k("list", 20);
  const shake = jolt(b, "shock", 0.35, 26);
  const hammer = has("shock") ? Math.min(1, Math.max(0, (f - at("shock") + 10) / 10)) : 0;
  const spinA = has("spin") ? Math.pow(Math.max(0, f - at("spin")), 1.6) * 0.004 : 0;
  const anchors: Record<string, Anchor> = {
    lab: { look: [0, 2.6, 0], dir: [0.05, 0.25, 1], d: 19 },
    oven: { look: [-9, 2.4, 0.5], dir: [-0.1, 0.1, 1], d: 11 },
    freezer: { look: [-4.5, 2.4, 0.5], dir: [-0.05, 0.1, 1], d: 11 },
    watches: { look: [0, 2.0, 1.2], dir: [0.05, 0.3, 1], d: 7 },
    winner: { look: [0, 2.4 + 1.4 * pass, 1.2], dir: [0.0, 0.15, 1], d: 5 },
    humidity: { look: [4.5, 2.4, 0.5], dir: [0.05, 0.1, 1], d: 11 },
    shock: { look: [9, 2.4, 0.5], dir: [0.15, 0.1, 1], d: 10 },
    centrifuge: { look: [0, 2.5, -4.5], dir: [0.1, 0.6, 1], d: 12 },
    window: { look: [7, 7.5, -6.5], dir: [-0.15, -0.1, 1], d: 9 },
  };
  const pos = (n: string): V3 => {
    const a = anchors[n]?.look ?? [0, 2, 0];
    if (["oven", "freezer", "humidity"].includes(n)) return [a[0], 5.2, 1.2];
    if (n === "shock") return [a[0] - 1.6, 4.6, 1.4];
    if (n === "centrifuge") return [a[0] - 2.6, 4.4, -3.2];
    return [a[0] - 0.4, a[1] + 2.8, a[2] + 0.4];
  };
  const signP: V3 = [-6, 8.2, -6.4];
  const mini = (x: number, y: number, z: number, sc: number, extra?: React.ReactNode) => (
    <group position={[x, y, z]} scale={sc}>
      <Watch s={s} strap={false} />
      {extra}
    </group>
  );
  return (
    <Shot p={p} b={b} anchors={anchors} seed="lab" backdrop={STEEL} bloom={1.2} fov={38}
      dust={{ c: [0, 3, 0], r0: 8, r1: 24, size: 0.05, color: "#dfe8ff" }}>
      <Focus at={anchors.watches!.look} range={8} />
      <directionalLight position={[-6, 12, 10]} intensity={1.2} />
      <pointLight position={[0, 9, 6]} intensity={2.4} distance={30} color="#f4f7ff" />
      {/* floor, back wall, a window on the night sky */}
      <mesh position={[0, -0.3, -1]}><BevelGeometry args={[32, 0.6, 16]} /><Grain k="labfloor" c="#3a434d" amp={34} /></mesh>
      <mesh position={[0, 6, -7]}><BevelGeometry args={[34, 13, 0.3]} /><Grain k="labwall" c="#2f4a5c" amp={30} /></mesh>
      <mesh position={[7, 7.5, -6.8]} material={mat("glossy", "#081024")}><BevelGeometry args={[6, 3.6, 0.1]} /></mesh>
      <mesh position={[5.6 + 2.2 * moon, 6.4 + 1.6 * moon, -6.7]} material={glow("#e9ecf2", q(0.25 + 0.75 * moon))}><circleGeometry args={[0.8, 40]} /></mesh>
      {/* the three chambers: each an open steel cabinet glowing inside, the watch on a stand in its mouth, a display above */}
      <Chamber x={-9} body="#3c434c" inside="#ff6a2a" k={oven} f={f} s={s} kind="heat" />
      <Gauge k={0.2 + 0.75 * oven} color="#ff6a3d" position={[-11.4, 2.4, 1.2]} h={3} />
      <Chamber x={-4.5} body="#d9e2ea" inside="#7fc6ff" k={freeze} f={f} s={s} kind="cold" />
      <Gauge k={0.55 - 0.45 * freeze} color="#5ab8ff" position={[-2.1, 2.4, 1.2]} h={3} />
      <Chamber x={4.5} body="#56636f" inside="#bfe8ff" k={humid} f={f} s={s} kind="wet" />
      {/* the shock rig */}
      <mesh position={[9, 0.8, 0]} material={mat("brushed", "#48505a")}><BevelGeometry args={[3, 1.6, 2]} /></mesh>
      <mesh position={[9, 4.4, -0.6]} material={mat("brushed", "#48505a")}><BevelGeometry args={[0.3, 5.6, 0.3]} /></mesh>
      <group position={[9, 6.8, -0.3]} rotation-z={-1.2 + 1.2 * hammer}>
        <mesh position={[0, -2.2, 0]} material={mat("brushed", STEELC)}><BevelGeometry args={[0.16, 4.4, 0.16]} /></mesh>
        <mesh position={[0, -4.4, 0]} material={mat("brushed", "#2d3238")}><BevelGeometry args={[1, 0.7, 0.7]} /></mesh>
      </group>
      <group position={[9 + shake, 2.05, 0.4]} rotation-x={-1.0}>{mini(0, 0, 0, 0.36)}</group>
      {has("shock") && <Ping f={f} start={at("shock")} at={[9, 2.3, 0.6]} r={0.8} />}
      {/* the centrifuge behind */}
      <group position={[0, 1.4, -4.5]}>
        <mesh material={mat("brushed", "#48505a")}><cylinderGeometry args={[0.6, 0.8, 1.6, 24]} /></mesh>
        <group position={[0, 0.9, 0]} rotation-y={spinA}>
          <mesh position={[1.9, 0, 0]} material={mat("brushed", STEELC)}><BevelGeometry args={[3.8, 0.2, 0.3]} /></mesh>
          <group position={[3.8, 0.75, 0]} rotation-x={-0.4}>{mini(0, 0, 0, 0.34)}</group>
          {spinK > 0.3 && <mesh rotation-x={-Math.PI / 2} material={glow(TECH.cyan, q(0.25 * spinK))}><ringGeometry args={[3.6, 4.0, 48]} /></mesh>}
        </group>
      </group>
      {/* the three candidates on the turntable */}
      <mesh position={[0, 0.25, 1.2]} material={mat("brushed", "#3a4048")}><cylinderGeometry args={[2.4, 2.5, 0.5, 40]} /></mesh>
      <Hit f={f} hit={hitFrames(b)} amp={0.006}>
        <group position={[0, 0.5, 1.2]} rotation-y={((f * 0.004) % (Math.PI * 2)) * (1 - pass)}>
          {[0, 1, 2].map((i) => {
            const a = (i / 3) * Math.PI * 2;
            const win = i === 0;
            const y = win ? 1.7 + 1.4 * pass : 1.7 - 0.9 * fail;
            return (
              <group key={i} position={[Math.sin(a) * 1.4, y, Math.cos(a) * 1.4]} rotation-y={a} scale={0.36 * (win ? 1 + 0.3 * pass : 1)}>
                <Watch s={win ? s : { ...s, run: i * 40, hl: {} }} strap={false} />
                {!win && fail > 0.02 && <mesh position={[0, 0, 0.6]} material={glow("#ff4a3d", q(0.35 * fail))}><circleGeometry args={[3.2, 32]} /></mesh>}
              </group>
            );
          })}
        </group>
      </Hit>
      {pass > 0.02 && <mesh position={[0, 0.55, 1.2]} rotation-x={-Math.PI / 2} material={glow("#7dff9e", q(0.8 * pass))}><ringGeometry args={[2.0, 2.3, 48]} /></mesh>}
      {/* the clipboard of requirements */}
      {list > 0.02 && (
        <group position={[-2.8, 1.0 + 1.6 * list, 3.0]} rotation-x={-0.5} scale={qs(list)}>
          <mesh material={mat("white", "#8a6a44")}><BevelGeometry args={[2.0, 2.7, 0.08]} /></mesh>
          <mesh position={[0, -0.1, 0.05]} material={mat("white", "#f2efe6")}><BevelGeometry args={[1.8, 2.3, 0.02]} /></mesh>
          {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-0.1, 0.8 - i * 0.36, 0.07]} material={mat("white", "#5a6270")}><boxGeometry args={[1.3, 0.06, 0.01]} /></mesh>)}
          {Array.from({ length: 6 }, (_, i) => <mesh key={`c${i}`} position={[0.72, 0.8 - i * 0.36, 0.07]} material={glow("#2fbf5a", q(Math.min(1, list * 6 - i)))}><boxGeometry args={[0.16, 0.16, 0.01]} /></mesh>)}
        </group>
      )}
      <Ask k={ask} at={[2.8, 4.6, 1.6]} />
      <mesh position={[0, -0.4, 0]} material={glow(TECH.white, q(0.02))}><sphereGeometry args={[0.01, 4, 4]} /></mesh>
      <SignBoard b={b} at={signP} w={5.2} h={1.0} />
      <Words b={b} pos={pos} px={44} signAt={() => [signP[0], signP[1], signP[2] + 0.06]} signH={0.46} />
    </Shot>
  );
};
export default Lab;
