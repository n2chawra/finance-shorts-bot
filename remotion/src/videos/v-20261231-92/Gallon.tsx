// Gallon: "And each gallon it shoves aside, a jug from the store, pushes up {fact2} pounds."
// The back porch step, close: "gallon" a hand sets a gallon jug of water on a bathroom scale; "jug" the hand lets go and
// the scale's dial starts to swing; "pushes" the camera tips down past the step to the wet lawn, where the tank's lid
// trembles in its puddle; "pounds" back up on the scale, the dial settles and its window reads the figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Block, INK, SourceLine, Stage, View, countText, motion, shade } from "../../flat/kit";
import { specks } from "../../flat/house";
import { Rain } from "../../flat/nature";
import { BathScale, GallonJug, SepticLid } from "../../flat/home/septic";
import { cam } from "./props";

type Params = { fig?: { weight?: string } };
const STEP = 900, WOOD = "#a77a52";
const Gallon: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const weight = (p.beat.params as Params).fig?.weight ?? "";
  const ga = m.at("gallon", 19), ju = m.at("jug", 58), pu = m.at("pushes", 88), po = m.at("pounds", 134), up = m.at("up", 96);
  const down = m.lerp([ga - 6, ga + 16], [0, 1]);
  const jy = 560 + 200 * down;
  const letGo = m.lerp([ju, ju + 14], [0, 1]);
  // the dial: swings past, back, and settles by "pounds"
  const since = Math.max(0, f - ju);
  const settle = 0.62;
  const k = f < ju ? 0 : settle * (1 - Math.exp(-since / 14) * Math.cos(since / 5));
  const count = m.lerp([ju, po], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.28, cx: 560, cy: 720 }, { f: pu - 6, z: 1.12, cx: 540, cy: 1420 }, { f: po - 22, z: 1.12, cx: 560, cy: 820 }], 30);
  return (
    <>
    <Stage p={p} bg="#7d8797">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        {/* the back wall and door behind the step */}
        <rect x={-300} y={-300} width={1680} height={STEP - 120 + 300} fill="#efe3cc" />
        {Array.from({ length: 22 }, (_, i) => <line key={i} x1={-300} y1={-280 + i * 46} x2={1380} y2={-280 + i * 46} stroke={shade("#efe3cc", -0.14)} strokeWidth={4} />)}
        <Block x={700} y={60} w={300} h={720} fill="#b5483c" sw={6} />
        <rect x={740} y={120} width={220} height={240} fill="#9fd3ef" stroke={INK} strokeWidth={5} />
        {/* the porch deck and its steps, wet boards */}
        <path d={`M-300,${STEP - 120} L1380,${STEP - 120} L1380,${STEP} L-300,${STEP} Z`} fill={WOOD} stroke={INK} strokeWidth={6} />
        {Array.from({ length: 4 }, (_, i) => <line key={i} x1={-300} y1={STEP - 120 + i * 30} x2={1380} y2={STEP - 120 + i * 30} stroke={shade(WOOD, -0.25)} strokeWidth={4} />)}
        <rect x={-300} y={STEP} width={1680} height={160} fill={shade(WOOD, -0.2)} stroke={INK} strokeWidth={6} />
        <rect x={-300} y={STEP + 160} width={1680} height={60} fill={WOOD} stroke={INK} strokeWidth={6} />
        <rect x={-300} y={STEP + 220} width={1680} height={140} fill={shade(WOOD, -0.22)} stroke={INK} strokeWidth={6} />
        {/* the wet lawn below */}
        <rect x={-300} y={STEP + 360} width={1680} height={1200} fill="#4f8f43" stroke={INK} strokeWidth={6} />
        <path d={specks("glawn", 220, -280, STEP + 380, 1640, 1100)} fill="none" stroke="#3a6f32" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
        <Alive x={540} y={1640} hit={up}>
          <SepticLid x={540} y={1640} r={130} t={f} well={0.9} tilt={0.6 * m.lerp([up - 2, up + 4], [0, 1]) * m.lerp([up + 12, up + 30], [1, 0.3])} rock={m.lerp([pu - 4, pu + 6], [0.2, 1])} />
        </Alive>
        {/* the scale on the step, the jug set on it */}
        <BathScale x={560} y={STEP} w={460} k={k} press={down} text={f >= ju ? countText(weight, count) : undefined} />
        <Alive x={560} y={jy} hit={ju}>
          <GallonJug x={560} y={jy - 40} s={0.9} t={f} slosh={1 - letGo * 0.6} />
        </Alive>
        {/* the hand and sleeve coming in from the right, holding the jug's handle, then lifting away */}
        {(() => {
          const hx = 640 + 150 * letGo, hy = jy - 40 - 220 * 0.9 - 260 * letGo;
          return (
            <g>
              <path d={`M${hx},${hy} L${hx + 500},${hy - 260}`} stroke={INK} strokeWidth={96} strokeLinecap="round" />
              <path d={`M${hx},${hy} L${hx + 500},${hy - 260}`} stroke="#5a7aa0" strokeWidth={82} strokeLinecap="round" />
              <ellipse cx={hx - 6} cy={hy + 6} rx={44} ry={36} fill="#e0ac84" stroke={INK} strokeWidth={6} />
              {[0, 1, 2].map((i) => <path key={i} d={`M${hx - 40 + i * 14},${hy + 10} q-8,24 ${4},${34}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
            </g>
          );
        })()}
        <Rain x={-300} y={STEP + 300} w={1680} h={1500} t={f} k={0.4} seed={13} />
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Gallon;
