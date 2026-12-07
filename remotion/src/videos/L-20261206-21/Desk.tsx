// Desk: a mechanical keyboard and a monitor on a desk at night, a text editor open on the screen. Actions (params.moments
// `do`): press (a finger presses the J key), letter (the J appears on the screen), up (the finger lifts), xray (the
// keyboard turns see-through, its chip glowing), wire (a straight line from the J key to the chip draws in), cross (a
// red cross snaps over it), glowscreen, type (letters type out on the screen), caret (the cursor blinks), row, col,
// chip, cable (a pulse runs down the cable). Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, glow, mat, type V3 } from "../../three/index";
import { Beam, Cross, FloorGrid, lerpV, NIGHT, q, Shot, useBeat, Words, type Anchor } from "./kit";
import { CARET, CHIP, Glyph, J, Keyboard, keyX, keyZ, Monitor, AMBER, CYAN, firstHit, Hit } from "./kb";

const JK: V3 = [keyX(J.c), 0.36, keyZ(J.r)];

/** A fingertip and the back of a hand reaching in from the front right, the fingertip at the origin. */
const Finger: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.32, 0.12]} rotation-x={0.35} material={mat("clay", "#c98f6c", { roughness: 0.65 })}><capsuleGeometry args={[0.085, 0.5, 8, 16]} /></mesh>
    <Block size={[0.7, 0.26, 0.9]} radius={0.12} material={mat("clay", "#c48a68", { roughness: 0.65 })} position={[0.12, 0.66, 0.72]} rotation-x={0.4} />
  </group>
);

const Desk: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has } = b;
  const down = k("press", 7) * (1 - k("up", 8));
  const see = k("xray", 22);
  const anchors: Record<string, Anchor> = {
    all: { look: [0, 0.9, -0.9], dir: [0.15, 0.5, 1], d: 6.2 },
    keys: { look: [0.8, 0.3, 0], dir: [0.25, 0.85, 0.75], d: 4.2 },
    screen: { look: [0, 1.6, -2.3], dir: [-0.35, 0.45, 1], d: 4.6 },
  };
  const pos = (on: string): V3 => on === "chip" ? [CHIP[0], 0.4, CHIP[2]] : [JK[0], 0.6, JK[2]];
  // the letters on the screen: the J of the hook, or a short run being typed
  const typed = has("type") ? Math.floor(Math.max(0, f - at("type")) / 4) : 0;
  const word = "NEXT";
  const blink = has("caret") && f >= at("caret") ? (Math.floor((f - at("caret")) / 8) % 2 === 0 ? 1 : 0.15) : 0.8;
  const wire = k("wire", 14);
  const glowK = has("glowscreen") ? 0.4 + 0.6 * k("glowscreen", 20) : 1;
  return (
    <Shot p={p} b={b} anchors={anchors} seed="desk" backdrop={NIGHT} floor="reflect" bloom={1.15} light={0.8}
      dust={{ c: [0, 1.5, -1], r0: 3, r1: 10, size: 0.08, color: "#8fc2ff" }} fog={{ color: "#03050c", near: 12, far: 32 }}>
      {/* the desk */}
      <Block size={[11, 0.2, 6.5]} radius={0.04} material={mat("clay", "#2a1e16", { roughness: 0.7 })} position={[0, -0.11, -0.8]} />
      <FloorGrid x0={-5.4} x1={5.4} z0={-4} z1={2.4} y={0.0} step={0.45} color="#3a2a1e" o={0.4} />
      {/* a lamp and a mug at the edges */}
      <mesh position={[-4.2, 0.4, -2.2]} material={mat("white", "#e8e2d8")}><cylinderGeometry args={[0.3, 0.26, 0.8, 24]} /></mesh>
      <mesh position={[4.3, 1.9, -2.6]} material={glow("#ffd9a0", 0.7)}><sphereGeometry args={[0.22, 16, 12]} /></mesh>
      <pointLight position={[4.3, 2.0, -2.2]} intensity={1.6} distance={6} color="#ffcf90" />
      <Hit f={f} hit={firstHit(b)} amp={0.03}>
      <Keyboard pressed={(r, c) => (r === J.r && c === J.c ? down : 0)} see={see} grid={see * 0.6} chip={Math.max(see, k("chip", 14))}
        rowLit={has("row") && f >= at("row") ? J.r : -1} colLit={has("col") && f >= at("col") ? J.c : -1}
        lit={[{ r: J.r, c: J.c, color: CYAN, k: q(down, 10) }]} cable={has("cable") && f >= at("cable") ? k("cable", 24) : -1} />
      </Hit>
      <Finger position={[JK[0], JK[1] + 0.2 * (1 - down) + 0.35 * k("up", 10), JK[2] + 0.06]} />
      {/* the straight wire the viewer imagines, and the cross over it */}
      {has("wire") && f >= at("wire") && <Beam a={[JK[0], 0.5, JK[2]]} b={lerpV([JK[0], 0.5, JK[2]], [CHIP[0], 0.5, CHIP[2]], wire)} r={0.03} color={AMBER} o={1 - 0.6 * k("cross", 10)} />}
      {has("cross") && <Cross position={[(JK[0] + CHIP[0]) / 2, 0.75, (JK[2] + CHIP[2]) / 2]} rotation-x={-0.9} s={0.6} k={k("cross", 8)} />}
      <Monitor position={[0, 0, -2.3]} glowK={glowK}>
        {has("letter") && f >= at("letter") && <Glyph ch="J" s={0.42 * (0.6 + 0.4 * k("letter", 8))} color="#e8f4ff" position={CARET} o={k("letter", 6)} />}
        {has("type") && word.split("").slice(0, typed).map((ch, i) => <Glyph key={i} ch={ch} s={0.34} color="#e8f4ff" position={[CARET[0] + 0.24 * i, CARET[1], CARET[2]]} />)}
        <mesh position={[CARET[0] + 0.24 * (has("type") ? Math.min(typed, word.length) : has("letter") && f >= at("letter") ? 1 : 0) + 0.04, CARET[1], 0.01]} material={glow("#cfe6ff", q(blink, 10))}><boxGeometry args={[0.025, 0.3, 0.01]} /></mesh>
      </Monitor>
      <Words b={b} pos={pos} px={46} />
    </Shot>
  );
};
export default Desk;
