// Squash: "The first shot doesn't burst the drop, it squashes it flat:"
// The hook's own shot carries on (same vessel, same drop, same clock), the thick main beam still waiting under its "?".
// "first" (pushing close on the drop): the thin red pre-pulse comes up the axis again in slow motion and hits it.
// "burst": the drop wobbles hard but stays whole, a "NOT BURST" label on it. "squashes": the round drop spreads
// sideways into a thin disc. "flat": the disc settles flat and keeps falling, turning from edge-on to face-on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { TinDrop } from "../../three/EuvSource";
import { A, Beams, camKeys, IllTag, k01, lerpV, MAIN_FF, onLine, PRE_FF, SourceStage } from "./props";

/** The hook's length in frames (this beat runs on its clock). */
const HOOK_FRAMES = 119;

const Squash: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const first = m.at("first", 13);
  const burst = m.at("burst", 37);
  const squashes = m.at("squashes", 69);
  const flat = m.at("flat", 85);
  const F = f + HOOK_FRAMES;
  const at = onLine(0.0008 * (F - 70));
  // the hook's pre-pulse still showing fades out, then it fires again, arriving on "first"
  const preK = f < first - 6 ? 1 + 0.95 * k01(f, 0, Math.max(1, first - 6)) : f < first + 12 ? k01(f, first - 6, 10) : 1 + k01(f, first + 12, 22);
  const wob = Math.exp(-Math.max(0, f - burst) / 14) * (f >= burst - 2 ? 1 : 0);
  const sy = 1 - 0.16 * wob * Math.sin((f - burst) * 0.7), sx = 1 + 0.12 * wob * Math.sin((f - burst) * 0.7);
  const state = 0.3 + 0.06 * k01(f, first + 2, 8) + 0.64 * k01(f, squashes, 16, (t) => 1 - Math.pow(1 - t, 2.4));
  const face = 0.3 + 0.85 * k01(f, flat, 20);
  // the camera follows the falling drop (it drifts down-right through the beat) and stands back a little, so the
  // pancake (2.7× the drop's width) stays whole in the frame as it spreads and turns face-on
  const anchors = { ...A, drop: { look: onLine(0.0008 * (HOOK_FRAMES + 55 - 70)), dir: [0.22, 0.2, 1] as [number, number, number], d: 2.9 } };
  return (
    <SourceStage f={f} hit={[first, squashes]} vessel={{ mirrorLit: 0.15 }} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, anchors)} seed="v2621-squash" drift={0.004} />
      <Focus at={at} range={0.6} />
      <group position={at} scale={[sx, sy, sx]}>
        <TinDrop state={state} size={0.05} face={face} f={F} seed="v2621-a" />
      </group>
      <Beams at={at} pre={preK} main={0.95} mainFrom={MAIN_FF} preFrom={PRE_FF} f={F} />
      <Label3D at={lerpV(MAIN_FF, at, 0.9)} offset={[-0.3, -0.08, 0.08]} text="?" sub="second shot" start={0} end={squashes} px={66} color={TECH.amber} />
      <Label3D at={[at[0] + 0.03, at[1] + 0.04, at[2] + 0.04]} offset={[-0.1, 0.16, 0.05]} text="NOT BURST" start={burst} end={squashes + 6} px={60} color={TECH.white} />
      <Label3D at={[at[0] + 0.1, at[1], at[2] + 0.02]} offset={[0.06, 0.15, 0.05]} text="SQUASHED FLAT" start={flat} px={56} color={TECH.cyan} />
    </SourceStage>
  );
};
export default Squash;
