// How: "Then how does the ball know your letter? The key sends a two-part code:"
// From above and behind the ball, looking down past it onto the keyboard. "how": the ball turns a little each way over
// the gap under the "?"; "know": letters of its band light one by one, none chosen; "letter": the G key glows; "key":
// it goes down into the see-through deck; "sends": its interposer bar under the deck slides back and two pulses run
// along it; "code": the bar's lugs light as G's code (two tilt lugs cyan, four rotate lugs amber, lit or dark by
// codeOf), and the code reaches the two latch rows at the bar's end.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, mat, TECH, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { ballAim, charCarrierX, keyIndex, Selectric } from "../../three/Selectric";
import { anchors, Ask, Box, camKeys, codeOf, DeskStage, Finger, k01, LINE0, selectricPoint } from "./props";

const CH = "g";
/** The camera (mirrored in script.json params.camera): the push to the key starts on "know", so it glides. */
export const CAMS: WordCam[] = [{ sec: 0, size: "medium", on: "behind" }, { at: "know", size: "close", on: "key" }, { at: "sends", size: "medium", on: "under" }];

const How: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const how = m.at("how", 8);
  const know = m.at("know", 31);
  const letter = m.at("letter", 42);
  const keyW = m.at("key", 66);
  const sends = m.at("sends", 74);
  const code = m.at("code", 98);
  const cx = charCarrierX(LINE0 + 3);
  const k = keyIndex(CH);
  const keyAt = selectricPoint("key", { key: k });
  const ball = selectricPoint("ball", { carrierX: cx });
  const c = codeOf(CH);
  const bits = [...c.tilt, ...c.rotate];
  // the interposer: a bar under the key's row, running back toward the machine's middle, lugs along its top
  const bar0: V3 = [keyAt[0], 0.55, keyAt[2] + 0.1];
  const barLen = 1.1;
  const slide = 0.06 * k01(f, sends - 4, 8);
  const lugZ = (i: number) => bar0[2] - 0.2 - i * 0.16 - slide;
  const A: Record<string, CamAnchor> = {
    ...anchors(cx),
    behind: { look: [ball[0] * 0.5 + keyAt[0] * 0.5, 1.15, 0.3], dir: [-0.2, 1, 0.55], d: 4.0 },
    key: { look: [keyAt[0], keyAt[1] - 0.1, keyAt[2] - 0.15], dir: [-0.5, 0.75, 1], d: 3.4 },
    under: { look: [keyAt[0], 0.72, keyAt[2] - 0.45], dir: [-0.45, 0.9, 0.85], d: 3.6 },
  };
  const kp = k01(f, keyW - 5, 8);
  const sweep = f >= know && f < letter + 6 ? Math.floor((f - know) / 3) % 22 : -1;
  const wob = 0.18 * Math.sin((f - how) / 7) * k01(f, how, 8) * (1 - k01(f, letter, 10));
  const r0 = ballAim("k", 0)!.rotate;
  const lit = mat("white", TECH.amber, { emissive: TECH.amber, emissiveIntensity: 2.2, depthTest: false, transparent: true, opacity: 0.95 });
  // the bar under the deck is drawn as an x-ray over the keys (it is hidden under them)
  const xr = (c: string, o = 0.9) => mat("white", c, { emissive: c, emissiveIntensity: 1.6, depthTest: false, transparent: true, opacity: o });
  const barM = xr("#cfd6df", 0.55 * k01(f, keyW, 10));
  return (
    <DeskStage f={f}>
      <Camera3D keys={camKeys(p, A, CAMS)} seed="v2722-how" />
      <Focus at={f < letter ? A.behind!.look : f < sends ? A.key!.look : A.under!.look} range={1.8} />
      <Selectric f={f} see={0.35 + 0.5 * k01(f, keyW, 12)} printed={LINE0 + 3} lines={3} carrierX={cx} tilt={2} rotate={r0 + wob}
        litChar={sweep >= 0 ? [2, sweep] : null} pressed={k} press={kp} hit={[letter, keyW]} />
      {/* the glowing key cap outline */}
      {f >= letter && (
        <mesh position={[keyAt[0], keyAt[1] - 0.04 * kp - 0.02, keyAt[2]]} rotation-x={0.29} material={mat("white", TECH.amber, { transparent: true, opacity: 0.55, emissive: TECH.amber, emissiveIntensity: 1.4, depthWrite: false })}>
          <boxGeometry args={[0.18, 0.11, 0.17]} />
        </mesh>
      )}
      <Finger at={keyAt} press={kp} lift={0.34} />
      {/* the interposer bar and its lugs */}
      <group>
        <Box args={[0.05, 0.06, barLen]} position={[bar0[0], bar0[1], bar0[2] - barLen / 2 - slide]} material={barM} radius={0.01} />
        {bits.map((b, i) => {
          const on = b > 0 && f >= code + i * 2;
          const col = i < 2 ? TECH.cyan : TECH.amber;
          return (
            <mesh key={i} position={[bar0[0], bar0[1] + 0.06, lugZ(i)]} material={on ? xr(col, 1) : xr("#8a9098", 0.5 * k01(f, keyW, 10))} renderOrder={30}>
              <boxGeometry args={[0.13, b > 0 ? 0.15 : 0.04, 0.11]} />
            </mesh>
          );
        })}
        {[0, 1].map((j) => {
          const u = (f - sends - j * 6) / 22;
          if (u < 0 || u > 1) return null;
          return <mesh key={j} position={[bar0[0], bar0[1] + 0.03, bar0[2] - u * barLen]} material={lit} renderOrder={31}><sphereGeometry args={[0.035, 14, 10]} /></mesh>;
        })}
      </group>
      <Ask at={[ball[0] * 0.5 + keyAt[0] * 0.5, 1.62, (ball[2] + keyAt[2]) / 2]} start={0} end={code + 10} />
      <Label3D at={[bar0[0], bar0[1] + 0.08, lugZ(0.5)]} offset={[-0.55, 0.15, 0.3]} text="TILT" sub="two bits" start={code + 2} px={58} color={TECH.cyan} dot={0.015} />
      <Label3D at={[bar0[0], bar0[1] + 0.08, lugZ(3.5)]} offset={[-0.6, -0.1, 0.2]} text="ROTATE" sub="four bits" start={code + 8} px={58} color={TECH.amber} dot={0.015} />
    </DeskStage>
  );
};
export default How;
