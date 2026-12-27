// Whiff: "A tree of levers, the whiffletree, adds that code into one exact angle: binary maths in steel."
// Under the see-through machine, its two lever trees drawn big on the desk in front of it (tilt on the left, rotate on
// the right), their output tapes running up to the ball, which wears a dial ring. "tree": the trees swing up into view;
// "levers": the cycle bail drops and only the latches the R key's code hooked (codeOf) go down, glowing; "whiffletree":
// close on the rotate tree, each lever tipping in turn; "adds": the last pin sinks by the sum, the pulley turns;
// "code": the "?" goes and the code's latches are named; "angle": the tapes pull and the ball turns and tilts to the
// angle the trees summed (whiffSum), the dial's needle stopping on its mark; "maths": the levers glow along the path;
// "steel": wide on both trees, the tapes and the ball.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, GlowLine, Label3D, TECH, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { BALL, charCarrierX, Selectric, Whiffletree, whiffPoint, whiffSum } from "../../three/Selectric";
import { anchors, Ask, camKeys, codeOf, DeskStage, k01, LINE0, ROT_W, selectricPoint, TILT_W } from "./props";

const CH = "r";
const TILT_AT: V3 = [-1.75, 0.95, 2.3];
const ROT_AT: V3 = [-0.55, 0.95, 2.3];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

/** A flat dial ring round the ball's crown: 22 ticks (one per column), the needle at `angle` (radians). */
const DialRing: React.FC<{ at: V3; angle: number; k: number; lit: number }> = ({ at, angle, k, lit }) => {
  if (k <= 0.02) return null;
  const r = 0.27;
  const m = glow(TECH.cyan, Math.round((0.4 + 0.5 * k) * 10) / 10);
  const a = glow(TECH.amber, 1);
  return (
    <group position={at} scale={0.6 + 0.4 * k}>
      <mesh rotation-x={Math.PI / 2} material={m} userData={{ noClip: true }}><torusGeometry args={[r, 0.006, 6, 88]} /></mesh>
      {Array.from({ length: BALL.cols }, (_, i) => {
        const t = (i * Math.PI * 2) / BALL.cols;
        return <mesh key={i} position={[r * Math.sin(t), 0, -r * Math.cos(t)]} rotation-y={-t} material={m} userData={{ noClip: true }}><boxGeometry args={[0.006, 0.004, 0.04]} /></mesh>;
      })}
      <group rotation-y={-angle}>
        <mesh position={[0, 0.002, -r * 0.6]} material={a} userData={{ noClip: true }}><boxGeometry args={[0.012, 0.006, r * 1.2]} /></mesh>
        <mesh position={[0, 0.002, -r - 0.02]} material={lit > 0.5 ? a : m} userData={{ noClip: true }}><sphereGeometry args={[0.02, 12, 8]} /></mesh>
      </group>
    </group>
  );
};

/** The "ILLUSTRATION" tag, top right under the logo's row, at the Short's text size. */
const IllTag: React.FC = () => (
  <div style={{ position: "absolute", top: 150, right: 160, padding: "6px 18px", borderRadius: 10, background: "rgba(8,11,22,0.6)", border: "2px solid rgba(255,255,255,0.35)", fontFamily: "Poppins, sans-serif", fontSize: 44, fontWeight: 600, letterSpacing: 3, color: "#dfe5f2" }}>
    ILLUSTRATION
  </div>
);

/** The camera (mirrored in script.json params.camera): on the trees, along to the rotate tree on "whiffletree", and
 * on "angle" a cut with a warm flash to the ball, which holds there turning to its angle (a glide across the desk flew
 * through the lever board). */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "trees" }, { at: "whiffletree", size: "medium", on: "rotate" }, { at: "angle", size: "close", on: "ball", move: "cut" }];

const Whiff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tree = m.at("tree", 13);
  const levers = m.at("levers", 24);
  const whiff = m.at("whiffletree", 36);
  const adds = m.at("adds", 63);
  const code = m.at("code", 74);
  const angle = m.at("angle", 111);
  const maths = m.at("maths", 142);
  const cx = charCarrierX(LINE0 + 5);
  const ball = selectricPoint("ball", { carrierX: cx });
  const c = codeOf(CH);
  const bail = k01(f, levers - 2, 16, Easing.inOut(Easing.cubic));
  const up = k01(f, tree - 6, 16, Easing.out(Easing.back(1.3)));
  const tSum = whiffSum(TILT_W, c.tilt.map((b) => b * bail));
  const rSum = whiffSum(ROT_W, c.rotate.map((b) => b * bail));
  // the ball follows the tapes from "angle": the tilt sum (0..1 of 3 bands) and the rotate sum (-5..+5 columns about the middle)
  const go = k01(f, angle - 4, 18, Easing.out(Easing.cubic));
  const tilt = 3 * tSum * go;
  // whiffSum is over the weights' sizes (10): 10 * rSum is the weighted sum, -5..+5 about the middle column
  const rotate = ((5 + 10 * rSum * go) * Math.PI * 2) / BALL.cols;
  const outLit = k01(f, adds - 4, 10);
  const flash = f >= angle ? 0.85 * Math.max(0, 1 - (f - angle) / 6) : 0;
  const lit = k01(f, maths - 4, 12);
  const pT = add(TILT_AT, whiffPoint("pulley", TILT_W)), pR = add(ROT_AT, whiffPoint("pulley", ROT_W));
  const tapeTo = (pu: V3, y: number): V3[] => [[pu[0], pu[1] + 0.2, pu[2]], [pu[0] + 0.2, pu[1] + 0.5, pu[2] - 0.6], [ball[0] + 0.4, y, ball[2] + 0.9], [ball[0] + 0.25, y, ball[2] + 0.1]];
  const A: Record<string, CamAnchor> = {
    ...anchors(cx),
    trees: { look: [-1.0, 1.35, 2.3], dir: [0.15, 0.22, 1], d: 5.6 },
    rotate: { look: [0.2, 1.3, 2.3], dir: [0.12, 0.2, 1], d: 6.0 },
    ball: { look: [ball[0] + 0.1, ball[1] + 0.02, ball[2] + 0.1], dir: [0.1, 0.6, 1], d: 3.2 },
    all: { look: [-0.7, 1.35, 1.1], dir: [0.3, 0.45, 1], d: 4.3 },
  };
  return (
    <DeskStage f={f} overlay={<>
      <IllTag />
      {flash > 0.01 && <div style={{ position: "absolute", inset: 0, background: "#fff4e0", opacity: flash }} />}
    </>}>
      <Camera3D keys={camKeys(p, A, CAMS, 38, 40)} seed="v2722-whiff" />
      <Focus at={f < angle ? (f < whiff ? A.trees!.look : A.rotate!.look) : A.ball!.look} range={f < angle ? 2 : 1.2} />
      <Selectric f={f} see={0.85} printed={LINE0 + 5} lines={3} carrierX={cx} tilt={tilt} rotate={rotate} tapes={outLit * go}
        litChar={go > 0.95 ? [1, 4] : null} hit={[angle + 14]} />
      <group position={[0, -0.95 * (1 - up), 0]} rotation-x={-0.9 * (1 - up)}>
        <Whiffletree position={TILT_AT} weights={TILT_W} code={c.tilt} bail={bail} lit={lit} outLit={outLit} f={f} hit={[levers + 8, adds]} />
        <Whiffletree position={ROT_AT} weights={ROT_W} code={c.rotate} bail={bail} lit={lit} outLit={outLit} f={f} hit={[levers + 8, adds]} />
      </group>
      <GlowLine points={tapeTo(pT, ball[1] - 0.06)} color={TECH.cyan} width={6} k={k01(f, adds - 2, 14)} dashed flow={-f * 0.05} />
      <GlowLine points={tapeTo(pR, ball[1] + 0.06)} color={TECH.amber} width={6} k={k01(f, adds + 4, 14)} dashed flow={-f * 0.05} />
      <DialRing at={[ball[0], ball[1] + 0.2, ball[2]]} angle={rotate} k={k01(f, angle - 10, 10)} lit={go} />
      <Ask at={[-0.9, 2.45, 2.3]} start={0} end={code} />
      <Label3D at={add(TILT_AT, [0.25, 0.75, 0])} offset={[-0.2, 0.5, 0]} text="TILT" start={tree + 6} px={52} color={TECH.cyan} dot={0.015} />
      <Label3D at={add(ROT_AT, [0.25, 0.85, 0.05])} offset={[-0.2, 0.55, 0.3]} text="WHIFFLETREE" sub="adds the rotate code" start={whiff} end={angle} px={50} color={TECH.amber} dot={0.015} />
      <Label3D at={add(ROT_AT, whiffPoint("latch:1", ROT_W, c.rotate.map((b) => b * bail)))} offset={[-0.45, 0.3, 0.2]} text="THE CODE" sub="hooked latches" start={code} end={angle} px={50} color={TECH.white} dot={0.02} />
      <Label3D at={[ball[0] + 0.27, ball[1] + 0.2, ball[2]]} offset={[0.35, 0.35, 0.1]} text="ONE ANGLE" start={angle + 8} px={56} color={TECH.amber} dot={0.012} />
    </DeskStage>
  );
};
export default Whiff;
