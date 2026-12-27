// Loop: "Press the next key, and the ball spins again."
// Back close inside the cut-open machine, at the hook's line. "Press": the finger comes down toward the next key;
// "next": the ball strikes the last letter and the carrier steps; "key": the key dips under the finger; "ball": push
// in on the ball; "spins": it whirls into a blur; "again": the ghost arms flicker back round it and the "?" returns
// over the gap: the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, type WordCam } from "../../three/index";
import { keyIndex, Selectric } from "../../three/Selectric";
import { anchors, Ask, camKeys, DeskStage, Finger, GhostFan, k01, LINE0, selectricPoint, SpinBlur, typing } from "./props";
import { GAP } from "./Hook";

/** The camera (mirrored in script.json params.camera): the push in on the ball starts on "key", so it glides and
 * lands on the hook's close frame as the ball whirls. */
const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "front" }, { at: "key", size: "close", on: "ball" }];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const next = m.at("next", 20);
  const key = m.at("key", 29);
  const spins = m.at("spins", 59);
  const again = m.at("again", 68);
  const type = typing(f, [{ f: next, ch: "t" }], { at: LINE0 - 1, tilt: 0, rotate: 0 });
  const A = anchors(type.carrierX);
  const k = keyIndex("g");
  const kp = k01(f, key - 6, 8);
  // the whirl: speeding up from "spins" to the hook's frame-0 speed at the end
  const sp = k01(f, spins - 4, 20);
  const extra = 0.55 * sp * Math.max(0, f - spins + 4) * 0.6;
  const ball = selectricPoint("ball", { carrierX: type.carrierX });
  return (
    <DeskStage f={f}>
      <Camera3D keys={camKeys(p, A, CAMS, 38, 40)} seed="v2722-loop" />
      <Focus at={f < key + 16 ? A.front!.look : A.ball!.look} range={f < key + 16 ? 2.2 : 0.8} />
      <Selectric f={f} see={0.55} printed={type.printed} lines={3} carrierX={type.carrierX} tilt={type.tilt + sp * (1 - type.tilt)} rotate={type.rotate + extra}
        strike={type.strike} pressed={k} press={kp} hit={[next, spins]} />
      <SpinBlur at={ball} k={sp} />
      <GhostFan k={0.9 * k01(f, again - 4, 10)} at={ball} f={f} r={0.85} n={22} color="#ffc070" />
      <Finger at={selectricPoint("key", { key: k })} press={kp} />
      <Ask at={GAP} start={again} />
    </DeskStage>
  );
};
export default Loop;
