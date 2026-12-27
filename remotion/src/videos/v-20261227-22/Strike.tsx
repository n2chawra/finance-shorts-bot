// Strike: "Press a key, and the ball tilts, turns and strikes its letter through the ribbon,"
// The hook's machine, close on the ball (a match from the hook's last framing). "Press": the finger comes down on K;
// "key": it bottoms out and the camera eases back to key and ball; "tilts": the ball tips to K's band, the band lit;
// "turns": it turns until the K faces the paper, ringed; "strikes": it snaps into the ribbon; "ribbon": close on the
// page, the fresh K beside the line.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH, type WordCam } from "../../three/index";
import { ballAim, ballSpot, charCarrierX, keyIndex, Selectric } from "../../three/Selectric";
import { anchors, Ask, camKeys, DeskStage, Finger, k01, lerp, LINE0, pulse, selectricPoint } from "./props";
import { GAP } from "./Hook";

/** The camera (mirrored in script.json params.camera). */
export const CAMS: WordCam[] = [{ sec: 0, size: "close", on: "ball" }, { at: "press", size: "medium", on: "keyball" }, { at: "strikes", size: "close", on: "paper" }];

const Strike: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const press = m.at("press", 10);
  const tilts = m.at("tilts", 47);
  const turns = m.at("turns", 68);
  const strikes = m.at("strikes", 83);
  const at = LINE0 + 1;
  const cx = charCarrierX(at);
  const A = anchors(cx);
  const start = ballAim("y", 0)!;
  const aim = ballAim("t", start.rotate)!;
  const spot = ballSpot("t");
  const tilt = lerp(start.tilt, aim.tilt, k01(f, tilts - 2, 12, Easing.out(Easing.back(1.4))));
  const rotate = lerp(start.rotate, aim.rotate, k01(f, turns - 2, 13, Easing.out(Easing.cubic)));
  const strike = pulse(f, strikes + 2, 4);
  const kp = k01(f, press - 2, 10);
  const keyAt = selectricPoint("key", { key: keyIndex("t") });
  const ballAt = selectricPoint("ball", { carrierX: cx });
  // from "Press", medium on the key and the ball together, the ball big enough that its tilt and turn read (it holds
  // through "tilts" and "turns", then pushes onto the page on "strikes")
  A.keyball = { look: [ballAt[0] * 0.6 + keyAt[0] * 0.4, ballAt[1] * 0.6 + keyAt[1] * 0.4, ballAt[2] * 0.6 + keyAt[2] * 0.4], dir: [-0.2, 0.8, 1], d: 2.5 };
  return (
    <DeskStage f={f}>
      <Camera3D keys={camKeys(p, A, CAMS)} seed="v2722-strike" />
      <Focus at={f < m.at("key", 21) + 6 || f > strikes ? A.ball!.look : A.front!.look} range={1.6} />
      <Selectric f={f} see={0.55} printed={at + (f >= strikes + 2 ? 1 : 0)} lines={3} carrierX={cx} tilt={tilt} rotate={rotate} strike={strike}
        pressed={keyIndex("t")} press={kp * (1 - k01(f, strikes + 10, 10))} hit={[strikes + 2]}
        litRow={f >= tilts && f < turns + 6 ? aim.tilt : -1} litChar={spot && f >= turns + 6 && f < strikes + 24 ? spot : null} />
      <Finger at={keyAt} press={kp * (1 - k01(f, strikes + 10, 10))} />
      <Ask at={GAP} start={0} />
      <Label3D at={selectricPoint("ball", { carrierX: cx })} offset={[-0.5, 0.3, 0.1]} text="TILT" sub="to the key's band" start={tilts + 2} end={turns} px={52} color={TECH.cyan} dot={0.012} />
      <Label3D at={selectricPoint("ball", { carrierX: cx })} offset={[-0.5, 0.3, 0.1]} text="TURN" sub="to its letter" start={turns + 2} end={strikes + 6} px={52} color={TECH.amber} dot={0.012} />
    </DeskStage>
  );
};
export default Strike;
