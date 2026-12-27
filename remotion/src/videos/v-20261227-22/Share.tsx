// Share: "If your grandmother typed in an office, it was likely on this ball."
// A 1970s typing pool, no faces: only the typist's hands. "grandmother": her hands type on a blue Selectric on a seventies
// desk (coffee, steno pad, rotary phone), its ball striking; "typed": her fingers go down on the keys, the line on her
// page growing; "office": the camera pulls back over rows of desks, a Selectric typing on each; "likely": the desk lamps along the rows come on one
// after another; "ball": the camera pushes in on her ball gliding along its page.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, mat, Motes, paintedMetal, plastic, Stage3D, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { keyIndex, Selectric } from "../../three/Selectric";
import { Box, camKeys, charCarrierX, Finger, k01, selectricPoint } from "./props";

/** Desks: [x, z] of each desk's machine (world), the typist sits on its +z side facing it. */
const DESKS: [number, number][] = [[0, 0], [-9, -2], [9, -2], [0, -14], [-9, -16], [9, -16]];
const WORD = "dearsirthankyouforyourletter";

/** One desk: the top and legs, a lamp, the Selectric typing at its own rhythm. Only the near desk shows a typist, and
 * only her hands: two hands taking turns on the keys (QA: the busts read as faceless mannequins); a cup of coffee, a
 * steno pad and a rotary phone on it. The desks behind are empty, their machines typing on. */
const DeskRow: React.FC<{ f: number; i: number; lamp: number; hit?: number[] }> = ({ f, i, lamp, hit }) => {
  const [x, z] = DESKS[i]!;
  const ph = i * 5;
  const beat = 6 + (i % 3);
  const n = Math.floor((f + ph) / beat);
  const fr = ((f + ph) % beat) / beat;
  const strike = Math.max(0, 1 - Math.abs(fr - 0.5) * 4);
  const printed = 12 + (n % 48);
  const ch = WORD[n % WORD.length] ?? "e";
  const key = keyIndex(ch);
  const keyAt = selectricPoint("key", { key });
  const wood = plastic("#5b3b25");
  const near = i === 0;
  // her two hands: the right one types this strike's key when it is on the right half, the left one otherwise
  const right = keyAt[0] >= 0;
  const restR = selectricPoint("key", { key: keyIndex("j") }), restL = selectricPoint("key", { key: keyIndex("f") });
  return (
    <group position={[x, 0, z]}>
      <Box args={[7, 0.3, 4.6]} position={[0, -0.15, 0.6]} material={wood} radius={0.05} />
      {[[-3.2, -1.4], [3.2, -1.4], [-3.2, 2.6], [3.2, 2.6]].map(([lx, lz], j) => <mesh key={j} position={[lx!, -3.9, lz!]} material={paintedMetal("#3b3f45")}><cylinderGeometry args={[0.12, 0.12, 7.5, 10]} /></mesh>)}
      <Selectric f={f} see={0} printed={printed} lines={2 + (n % 5)} carrierX={charCarrierX(printed)} rotate={n * 1.7} tilt={n % 4} strike={strike} pressed={key} press={strike} hit={hit} />
      {/* the lamp */}
      <group position={[-2.6, 0, -1.2]}>
        <mesh position={[0, 0.06, 0]} material={paintedMetal("#2a2d33")}><cylinderGeometry args={[0.35, 0.4, 0.12, 20]} /></mesh>
        <mesh position={[0, 1.0, 0]} material={paintedMetal("#2a2d33")}><cylinderGeometry args={[0.04, 0.04, 2.0, 8]} /></mesh>
        <mesh position={[0.3, 2.0, 0.3]} rotation={[0.4, 0, -0.3]} material={mat("glossy", "#c85a2a")}><cylinderGeometry args={[0.15, 0.55, 0.45, 20, 1, true]} /></mesh>
        <mesh position={[0.36, 1.85, 0.36]} material={lamp > 0.5 ? glow("#ffd9a0", 1) : mat("white", "#6b6258")}><sphereGeometry args={[0.16, 14, 10]} /></mesh>
      </group>
      {/* a steno pad and a coffee cup on the right, a rotary phone on the left front */}
      <Box args={[1.4, 0.06, 2.0]} position={[2.6, 0.03, 1.2]} rotation={[0, -0.2, 0]} material={mat("clay", "#efe6c8")} radius={0.01} />
      <group position={[2.5, 0, -0.6]}>
        <mesh position={[0, 0.3, 0]} material={mat("glossy", "#e9e2d3")} castShadow><cylinderGeometry args={[0.3, 0.26, 0.6, 20]} /></mesh>
        <mesh position={[0, 0.59, 0]} rotation-x={-Math.PI / 2} material={mat("glossy", "#3a2414")}><circleGeometry args={[0.27, 20]} /></mesh>
        <mesh position={[0.32, 0.32, 0]} rotation-x={Math.PI / 2} material={mat("glossy", "#e9e2d3")}><torusGeometry args={[0.14, 0.04, 8, 16]} /></mesh>
      </group>
      <group position={[-2.5, 0, 1.6]} rotation-y={0.3}>
        <Box args={[1.2, 0.55, 1.4]} position={[0, 0.28, 0]} material={mat("glossy", "#8a2f26")} radius={0.15} />
        <mesh position={[0, 0.58, 0.15]} rotation-x={-1.1} material={mat("glossy", "#d9d2c2")}><torusGeometry args={[0.3, 0.07, 8, 20]} /></mesh>
        <mesh position={[0, 0.75, -0.25]} rotation-z={Math.PI / 2} material={mat("glossy", "#8a2f26")} castShadow><capsuleGeometry args={[0.13, 1.0, 6, 12]} /></mesh>
      </group>
      {near && (
        <group>
          <Finger at={right ? keyAt : restR} press={right ? strike : 0.15} lift={0.22} yaw={0.35} />
          <Finger at={right ? restL : keyAt} press={right ? 0.15 : strike} lift={0.22} yaw={-0.35} />
        </group>
      )}
    </group>
  );
};

/** The camera (mirrored in script.json params.camera): her face and her machine from the side, then one slow pull
 * back over the room of typists from "office" to the end, every ball striking (a push onto the ball after it made
 * three size changes in four seconds). */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "typist" }, { at: "office", size: "wide", on: "room" }, { at: "ball", size: "close", on: "ball" }];

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const likely = m.at("likely", 76);
  const typist = selectricPoint("ball", { carrierX: charCarrierX(12 + (Math.floor(f / 6) % 48)) });
  const A: Record<string, CamAnchor> = {
    typist: { look: [0.1, 1.0, 0.7], dir: [0.5, 0.8, 1], d: 6.5 },
    room: { look: [0, 0.5, -7], dir: [0.3, 0.42, 1], d: 14 },
    ball: { look: [0.0, typist[1] - 0.05, typist[2] + 0.1], dir: [0.45, 0.6, 1], d: 4.4 },
  };
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={{ top: "#3a3128", bottom: "#17120e", glow: "rgba(255,220,170,0.08)" }} floor={false} shadowBox={14} bloom={0.6} dof={0.3} blur={0.6} light={1}
        keyFrom={[6, 14, 8]} fog={{ color: "#2a2119", near: 18, far: 60 }}>
        <hemisphereLight args={["#fff0d8", "#2b2119", 0.6]} />
        <pointLight position={[0, 9, 6]} intensity={40} distance={40} color="#fff1dc" castShadow />
        <Camera3D keys={camKeys(p, A, CAMS, 38, 64)} seed="v2722-share" />
        <Focus at={f < m.at("office", 50) + 10 ? A.typist!.look : A.room!.look} range={f < m.at("office", 50) + 10 ? 4 : 8} />
        <Motes f={f} spec={{ c: [0, 3, -6], r0: 2, r1: 14, size: 0.03, n: 160, color: "#ffe2b8", seed: "pool" }} />
        {/* the room: a tiled floor, a back wall with tall windows, the ceiling lights in rows */}
        <mesh position={[0, -7.5, -8]} rotation-x={-Math.PI / 2} material={mat("clay", "#6f5d48", { roughness: 0.85 })} receiveShadow><planeGeometry args={[80, 60]} /></mesh>
        <mesh position={[0, 4, -26]} material={mat("clay", "#b8a68a")}><planeGeometry args={[80, 30]} /></mesh>
        {[-16, -6, 4, 14].map((x) => <mesh key={x} position={[x, 5, -25.9]} material={glow("#cfe0f0", 0.8)}><planeGeometry args={[6, 9]} /></mesh>)}
        {[-8, 8].map((x) => [2, -10, -22].map((z) => <mesh key={`${x}${z}`} position={[x, 13, z]} rotation-x={Math.PI / 2} material={glow("#fff4e0", 0.9)}><planeGeometry args={[1.2, 7]} /></mesh>))}
        {DESKS.map((_, i) => <DeskRow key={i} f={f} i={i} lamp={k01(f, likely + i * 4, 3)} hit={i === 0 ? [m.at("grandmother", 18), m.at("typed", 34), m.at("ball", 95)] : [likely + i * 4]} />)}
      </Stage3D>
    </Freeze>
  );
};
export default Share;
