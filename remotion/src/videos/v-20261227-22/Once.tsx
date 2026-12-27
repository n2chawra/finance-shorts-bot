// Once: "One ball strikes one letter at a time, so it never jams,"
// Back on the Selectric, close on the ball and the line it types. "One", "ball", "strikes", "letter": a strike on each,
// the ball turning between them and the carrier stepping one space; "time": the row grows along the line; "never":
// two keys go down together and the ball still prints them one after the other; "jams": the camera eases back, the
// ball still typing in a steady rhythm.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, mat, TECH, type CamAnchor, type WordCam } from "../../three/index";
import { keyIndex, Selectric } from "../../three/Selectric";
import { anchors, camKeys, DeskStage, Finger, k01, selectricPoint, typing, type Hit } from "./props";

const WORD = "one at a time never jams";
const AT = 8;

/** The camera (mirrored in script.json params.camera): close on the ball and its line, easing back on "time" so the
 * two keys going down on "never" are in frame with the ball still typing. */
const CAMS: WordCam[] = [{ sec: 0, size: "close", on: "paper" }, { at: "time", size: "medium", on: "front" }];

const Once: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const one = m.at("one", 10);
  const ball = m.at("ball", 19);
  const strikes = m.at("strikes", 29);
  const letter = m.at("letter", 48);
  const time = m.at("time", 76);
  const never = m.at("never", 104);
  const frames = [one, ball, strikes, letter - 8, letter, letter + 9, time - 8, time, time + 8, never - 9, never, never + 6, never + 14, never + 22];
  const hits: Hit[] = frames.map((t, i) => ({ f: t, ch: WORD.replace(/ /g, "")[i % 20] ?? "e" }));
  const type = typing(f, hits, { at: AT, tilt: 0, rotate: 0 });
  const cx0 = type.carrierX;
  const A = anchors(cx0);
  const fixed = anchors(0.25);
  // the ball whole and the line it types above it (the print point a third from the top)
  const sp = selectricPoint("strike", { carrierX: 0.25 });
  const bp = selectricPoint("ball", { carrierX: 0.25 });
  const lineView: CamAnchor = { look: [bp[0] * 0.75 + sp[0] * 0.25, bp[1] * 0.6 + sp[1] * 0.4 + 0.02, bp[2] * 0.6 + sp[2] * 0.4 + 0.1], dir: [-0.15, 0.7, 1], d: 3.2 };
  const two = [keyIndex("n"), keyIndex("e")];
  const kp = k01(f, never - 6, 6) * (1 - k01(f, never + 10, 8));
  const k1 = selectricPoint("key", { key: two[0]! }), k2 = selectricPoint("key", { key: two[1]! });
  return (
    <DeskStage f={f}>
      <Camera3D keys={camKeys(p, { paper: lineView, front: fixed.front! }, CAMS, 38, 40)} seed="v2722-once" />
      <Focus at={A.ball!.look} range={1.4} />
      <Selectric f={f} see={0.55} printed={type.printed} lines={4} carrierX={cx0} tilt={type.tilt} rotate={type.rotate} strike={type.strike}
        pressed={two[0]} press={kp} hit={frames} />
      <mesh position={[k2[0], k2[1] - 0.05 - 0.035 * kp, k2[2]]} rotation-x={0.29} material={mat("white", TECH.amber, { transparent: true, opacity: 0.5 * kp, emissive: TECH.amber, emissiveIntensity: 1.3, depthWrite: false })}>
        <boxGeometry args={[0.17, 0.1, 0.16]} />
      </mesh>
      <Finger at={k1} press={kp} lift={0.3} />
      <Finger at={k2} press={kp} lift={0.3} yaw={0.4} />
      <Label3D at={selectricPoint("strike", { carrierX: cx0 })} offset={[-0.45, 0.42, 0.2]} text="ONE AT A TIME" start={time} px={54} color={TECH.amber} dot={0.012} />
    </DeskStage>
  );
};
export default Once;
