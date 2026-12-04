// Phone: a phone lying on a dark desk by a night window (back2: on a café table in Spain). Actions: glow, send (a
// message bubble lifts off the screen), rise (it climbs out of the window toward the sky), sat (a satellite drifts
// above), ask, aim, cross (a red cross on the satellite), drop (the bubble falls toward the ground), dot, press, wake,
// bubble, type (a message arriving), glowfloor (a cable glowing far below).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, Phone as PhoneModel, type V3 } from "../../three/index";
import { Ask, Bubble, Cross, FloorGrid, lerpV, MSG, NIGHT, q, Satellite, Shot, Stars, useBeat, WARM, Words, type Anchor } from "./kit";

const TOP = 0.3;
const SAT: V3 = [1.2, 3.6, -4.2];

const Phone: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const cafe = p.beat.id === "back2";
  const wake = has("wake") ? k("wake", 12) : 1;
  const glowK = has("glow") ? (cafe ? 0.15 + 0.85 * wake : 0.5 + 0.5 * k("glow", 16)) : 0.8;
  const anchors: Record<string, Anchor> = {
    phone: { look: [0, 0.4, -0.6], dir: [0.3, 0.85, 1], d: 6.2 },
    screen: { look: [0, TOP, -0.1], dir: [0.15, 1, 0.55], d: 3.4 },
    sky: { look: [0.8, 2.8, -3.6], dir: [0.15, 0.05, 1], d: 4.2 },
  };
  const pos = (on: string): V3 => on === "screen" ? [0.5, TOP + 0.5, 0] : [0.9, 0.7, 0.6];
  // the bubble's path: off the screen, up out of the window toward the satellite, then turning down
  const s1 = k("send", 18), s2 = k("rise", 40), s3 = k("aim", 30), s4 = k("drop", 30);
  let bp: V3 = [0, TOP + 0.3 + 0.6 * s1, 0];
  bp = lerpV(bp, [0.6, 2.6, -2.5], s2);
  bp = lerpV(bp, [SAT[0] - 0.8, SAT[1] - 0.9, SAT[2] + 1], s3 * 0.6);
  bp = lerpV(bp, [0.4, -1.5, -2], s4);
  const showBubble = (has("send") && f >= at("send")) || (has("bubble") && f >= at("bubble"));
  const arrived = has("bubble") && !has("send");
  return (
    <Shot p={p} b={b} anchors={anchors} seed="phone" backdrop={cafe ? WARM : NIGHT} floor="reflect" bloom={1.1} light={0.85}
      dust={{ c: [0, 1.5, -1], r0: 3, r1: 10, size: 0.1, color: cafe ? "#ffd9a0" : "#8fc2ff" }} fog={{ color: cafe ? "#0c0805" : "#03050c", near: 12, far: 34 }}>
      {/* the desk (or café table) */}
      <Block size={[9, 0.2, 6]} radius={0.04} material={mat("clay", cafe ? "#5a3b24" : "#2a1e16", { roughness: 0.7 })} position={[0, -0.12, 0]} />
      <FloorGrid x0={-4.4} x1={4.4} z0={-2.9} z1={2.9} y={0.0} step={0.4} color={cafe ? "#6a4a30" : "#3a2a1e"} o={0.5} />
      {cafe ? (
        <group>
          <mesh position={[-2.4, 0.35, -1]} material={mat("white", "#f2ede4")}><cylinderGeometry args={[0.35, 0.28, 0.7, 24]} /></mesh>
          <mesh position={[-2.4, 0.66, -1]} material={mat("clay", "#3a1e10")}><cylinderGeometry args={[0.3, 0.3, 0.04, 24]} /></mesh>
          <mesh position={[2.6, 1.6, -3]} material={glow("#ffcf8a", 0.8)}><sphereGeometry args={[0.25, 16, 12]} /></mesh>
        </group>
      ) : (
        <group>
          {/* the window behind the desk, night sky beyond */}
          {[-1, 1].map((s) => <mesh key={s} position={[s * 2.6, 2.6, -3]} material={mat("clay", "#151b28")}><boxGeometry args={[0.18, 5, 0.18]} /></mesh>)}
          <mesh position={[0, 5.1, -3]} material={mat("clay", "#151b28")}><boxGeometry args={[5.4, 0.18, 0.18]} /></mesh>
          <mesh position={[0, 0.15, -3]} material={mat("clay", "#151b28")}><boxGeometry args={[5.4, 0.18, 0.4]} /></mesh>
          <Block size={[1.2, 0.5, 1.2]} radius={0.08} material={mat("glossy", "#1b2030")} position={[-2.7, 0.25, -1.2]} />
          <mesh position={[-2.7, 0.75, -1.2]} material={glow("#ffd9a0", 0.6)}><sphereGeometry args={[0.16, 16, 12]} /></mesh>
        </group>
      )}
      {!cafe && <Stars n={120} r={40} bright={0.7} seed="L0421-st" />}
      <group rotation-y={-0.25}><PhoneModel glowScreen={glowK} /></group>
      <pointLight position={[0, 1.6, 0]} intensity={1.5 + 3 * glowK} distance={5} color={cafe ? "#ffe0b0" : "#7fb4ff"} />
      {/* the satellite in the night sky, and the cross over it */}
      {has("sat") && f >= at("sat") - 1 && (
        <group position={[SAT[0] + 0.6 * (1 - k("sat", 40)), SAT[1], SAT[2]]} rotation={[0.3, 0.6 + 0.004 * f, 0.2]}>
          <Satellite scale={1.5} />
        </group>
      )}
      {has("cross") && <Cross position={[SAT[0], SAT[1], SAT[2] + 1]} s={1.2} k={k("cross", 8)} />}
      <Ask b={b} at={[0.2, 3.2, -2]} px={140} />
      {/* the message bubble */}
      {showBubble && (
        <group position={arrived ? [0, TOP + 0.55 + 0.25 * k("bubble", 14), 0.2] : bp} scale={0.55 * (arrived ? k("bubble", 10) : 1)}>
          <Bubble f={f} typing={has("type") && f >= at("type") ? 1 : 0.3} color={cafe ? "#3fbf6f" : MSG} />
        </group>
      )}
      {/* a dot of light dropping in from above (the message arriving) and the tap ring */}
      {has("dot") && f >= at("dot") && k("dot", 18) < 1 && (
        <mesh position={[0, 4 - 3.6 * k("dot", 18), 0]} material={glow("#ffffff", 1)}><sphereGeometry args={[0.08, 12, 8]} /></mesh>
      )}
      {has("press") && f >= at("press") && <mesh position={[0.1, TOP + 0.03, 0.3]} rotation-x={-Math.PI / 2} material={glow(MSG, q(1 - k("press", 18), 10))}><ringGeometry args={[0.1 + 0.4 * k("press", 18), 0.14 + 0.4 * k("press", 18), 32]} /></mesh>}
      {/* the loop: far below the desk, a faint cable glows */}
      {has("glowfloor") && <mesh position={[0, -1.2, -1]} material={glow("#38e1ff", q(0.7 * k("glowfloor", 20), 10))}><boxGeometry args={[12, 0.05, 0.08]} /></mesh>}
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Phone;
