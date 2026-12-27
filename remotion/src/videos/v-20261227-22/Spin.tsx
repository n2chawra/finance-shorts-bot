// Spin: "just one metal ball, spinning to every letter."
// The hook's machine, carried on (a match): medium on the ball, the keys and the gap, NO ARMS still on it. "one": the
// finger comes down on the Y key; "ball": push in on the ball; "spinning": it whirls round toward its letter, the blur
// ring on it; "letter": it snaps into the ribbon, the Y ringed, and the letter prints. The "?" and NO ARMS stay on the gap through the beat (first_ten.on_screen).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, TECH } from "../../three/index";
import { ballAim, ballSpot, keyIndex, Selectric } from "../../three/Selectric";
import { anchors, Ask, camKeys, DeskStage, Finger, k01, lerp, LINE0, pulse, selectricPoint, SpinBlur } from "./props";
import { FIRST_KEY, GAP, HOOK_END, NoArms } from "./Hook";

const Spin: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const one = m.at("one", 13);
  const ballW = m.at("ball", 31);
  const spinning = m.at("spinning", 51);
  const letter = m.at("letter", 78);
  const A = anchors();
  const aim = ballAim("y", HOOK_END.rotate)!;
  const spot = ballSpot("y");
  // a whole extra turn on "spinning", easing onto Y by "letter"
  const k = k01(f, spinning - 3, letter - spinning - 3);
  const rotate = lerp(HOOK_END.rotate, aim.rotate + Math.PI * 2, k);
  const tilt = lerp(HOOK_END.tilt, aim.tilt, k01(f, spinning, 10));
  const hitF = letter + 2;
  const strike = pulse(f, hitF, 4);
  // the finger slides from G (lifted) to Y and presses on "one"
  const g = selectricPoint("key", { key: keyIndex(FIRST_KEY) }), y = selectricPoint("key", { key: keyIndex("y") });
  const mv = k01(f, 0, Math.max(4, one - 6));
  const fAt: [number, number, number] = [lerp(g[0], y[0], mv), lerp(g[1], y[1], mv), lerp(g[2], y[2], mv)];
  const press = k01(f, one - 4, 7);
  const ball = selectricPoint("ball");
  const blur = Math.sin(Math.PI * k) * 0.9;
  return (
    <DeskStage f={f}>
      <Camera3D keys={camKeys(p, A)} seed="v2722-spin" />
      <Focus at={f < ballW + 6 ? A.front!.look : A.ball!.look} range={f < ballW + 6 ? 2.4 : 0.8} />
      <Selectric f={f} see={0.55} printed={LINE0 + (f >= hitF ? 1 : 0)} lines={3} carrierX={(LINE0 + 0.5 + k01(f, hitF + 2, 4)) / 72}
        tilt={tilt} rotate={rotate} strike={strike} pressed={keyIndex("y")} press={press} hit={[one, hitF]}
        litChar={spot && f >= letter - 4 ? spot : null} />
      <SpinBlur at={ball} k={blur} />
      <Finger at={fAt} press={press} />
      {/* the strike: a flash ring on the page where the Y lands, spreading and fading */}
      {f >= hitF && f < hitF + 18 && (() => {
        const s = selectricPoint("strike", { carrierX: (LINE0 + 0.5) / 72 });
        const u = (f - hitF) / 18;
        return (
          <mesh position={[s[0], s[1], s[2] + 0.01]} scale={0.6 + 1.4 * u} material={glow(TECH.amber, Math.round((1 - u) * 10) / 10)} userData={{ noClip: true }}>
            <torusGeometry args={[0.06, 0.008, 6, 40]} />
          </mesh>
        );
      })()}
      <NoArms start={-30} />
      <Ask at={GAP} start={-30} />
    </DeskStage>
  );
};
export default Spin;
