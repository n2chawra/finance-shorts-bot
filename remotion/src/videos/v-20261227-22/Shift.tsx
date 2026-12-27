// Shift: "Even Shift just spins the ball half a turn, to its capitals."
// Over the machine's left end, the Shift key in front and the ball beyond. "Shift": a finger presses Shift and it
// lights; "spins": close on the ball as it whips round; "half": a half-circle arc draws round its crown as it turns;
// "turn": it stops exactly half a turn on, the capital G ringed; "capitals": it strikes and the capital lands on the page.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, mat, TECH, type CamAnchor, type V3 } from "../../three/index";
import { ballAim, ballSpot, charCarrierX, Selectric } from "../../three/Selectric";
import { anchors, camKeys, DeskStage, Finger, k01, LINE0, pulse, selectricPoint } from "./props";

/** The left Shift key's top (world): the kit's function key on the bottom row's left end. */
const SHIFT_KEY: V3 = [-1.16, 0.905, 1.16];

const Shift: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shift = m.at("shift", 20);
  const spins = m.at("spins", 35);
  const half = m.at("half", 54);
  const turn = m.at("turn", 62);
  const capitals = m.at("capitals", 85);
  const at = LINE0 + 6;
  const cx = charCarrierX(at);
  const ball = selectricPoint("ball", { carrierX: cx });
  const g = ballAim("g", 0)!;
  const spinK = k01(f, spins - 3, turn - spins + 3, Easing.inOut(Easing.cubic));
  const rotate = g.rotate + Math.PI * spinK;
  const big = ballSpot("G");
  const A: Record<string, CamAnchor> = {
    ...anchors(cx),
    shift: { look: [(SHIFT_KEY[0] + ball[0]) / 2, 1.18, 0.35], dir: [-0.45, 0.9, 1], d: 4.2 },
  };
  const kp = k01(f, shift - 5, 8);
  const arcK = k01(f, half - 6, 14);
  return (
    <DeskStage f={f}>
      <Camera3D keys={camKeys(p, A)} seed="v2722-shift" />
      <Focus at={f < spins ? A.shift!.look : A.ball!.look} range={f < spins ? 2.4 : 0.9} />
      <Selectric f={f} see={0.55} printed={at + (f >= capitals + 6 ? 1 : 0)} lines={3} carrierX={cx} tilt={g.tilt} rotate={rotate}
        litChar={big && f >= turn ? big : null} strike={pulse(f, capitals + 6, 4)} hit={[turn + 2, capitals + 6]} />
      {/* the Shift key lit under the finger */}
      <mesh position={[SHIFT_KEY[0], SHIFT_KEY[1] - 0.035 * kp, SHIFT_KEY[2]]} rotation-x={0.29}
        material={mat("white", TECH.amber, { transparent: true, opacity: 0.5 * kp, emissive: TECH.amber, emissiveIntensity: 1.4, depthWrite: false })}>
        <boxGeometry args={[0.37, 0.1, 0.17]} />
      </mesh>
      <Finger at={SHIFT_KEY} press={kp} lift={0.34} />
      {/* the half-turn arc round the crown */}
      {arcK > 0.02 && (
        <group position={[ball[0], ball[1] + 0.16, ball[2]]} rotation-x={-Math.PI / 2}>
          <mesh material={glow(TECH.amber, 0.95)} userData={{ noClip: true }}><torusGeometry args={[0.23, 0.009, 8, 64, Math.PI * arcK]} /></mesh>
        </group>
      )}
      <Label3D at={SHIFT_KEY} offset={[-0.25, 0.45, 0.1]} text="SHIFT" start={shift + 1} end={spins + 8} px={56} color={TECH.amber} dot={0.015} />
      <Label3D at={[ball[0] + 0.2, ball[1] + 0.16, ball[2]]} offset={[0.3, 0.3, 0.1]} text="HALF A TURN" sub="to the capitals" start={turn} px={52} color={TECH.amber} dot={0.012} />
    </DeskStage>
  );
};
export default Shift;
