// Hook: "Singer's machine stitches round a spool its needle never touches."
// Frame 0 (to "Singer", the flash-forward from Carry): close under the cut-open needle plate, the red top-thread loop
// already swinging round the lit bobbin case, the finger that holds the case dark in its shadow. "Singer": a hard cut
// (white flash) to the whole black machine cut open on the wooden table, the needle hammering into blue cloth; its
// name tag writes on. "stitch": the seam behind the needle glows along its stitches. "spool": the camera drops under the
// plate onto the metal bobbin in its case, the white thread on it lit, a "?" beside it. "needle": the needle plunges
// and stops above the case. "touches": the camera eases back to the needle and the case together, the gap between
// them lit, the case's holder still in shadow. Drop opens on this framing; Loop ends on the after-flash framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, Label3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import {
  A_MACHINE, A_UNDER, Ask, camKeys, CASE_TOP, CaseRing, loopPath, Flash, HC, k01, keys, linear, Machine, NEEDLE_X, needleTipW, poseAtLoop, pulse, S,
  SEW, TableStage,
} from "./props";
import { stitchPose } from "../../three/Sewing";

/** The hook's anchors: the flash-forward, the machine, the bobbin in its case, the needle over the case. */
export const HOOK_A: Record<string, CamAnchor> = {
  swing: A_UNDER.swing!,
  machine: A_MACHINE,
  bobbin: { look: [HC[0] - 0.03, HC[1], HC[2]], dir: [-0.62, 0.08, 0.7], d: 1.6 },
  plate: A_UNDER.needle!,
};
/** The stitch count the hook stops on (the needle at 0.8 of its stroke, coming down, just above the case). */
export const HOOK_STOP = 3.352;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const singer = m.at("singer", 22);
  const sewing = singer + 10;
  const stitch = m.at("stitch", 45);
  const spool = m.at("spool", 97);
  const needle = m.at("needle", 134);
  const touches = m.at("touches", 153);
  const cam = camKeys(p, HOOK_A);
  const cut = 0.7 * pulse(f, singer, 4);
  if (f < singer) {
    // the flash-forward: the loop mid-lap round the case, swinging on
    const l = 0.5 + 0.0065 * f;
    return (
      <TableStage f={f} dof={0.5}>
        <Camera3D keys={cam} seed="v3022-hook-flash" drift={0.004} />
        <Focus at={HC} range={0.25} />
        <Machine pose={poseAtLoop(l)} hook={{ finger: 0, bobbinGlow: 0.6 }} f={f} hit={[0]} />
        {/* the red loop is the biggest, brightest thing: a glow along it, the case's rim lit */}
        <GlowLine points={loopPath(l, HC, 2)} color="#ff3b30" width={9} opacity={0.9} />
        <CaseRing k={0.8} />
      </TableStage>
    );
  }
  // sewing: the needle hammers at about 0.7 stitches a second, then stops coming down above the case
  const s = keys(f, [[singer, 0.6], [needle + 4, HOOK_STOP]], linear);
  const pose = stitchPose(s);
  const seam = k01(f, stitch - 2, 16);
  const clothTop = (SEW.plateTop + SEW.clothT) * S + 0.004;
  const seamPts: V3[] = Array.from({ length: 12 }, (_, i) => [NEEDLE_X, clothTop, -0.012 - i * 0.05]);
  const tip = needleTipW(pose.needle);
  const gap = k01(f, touches - 2, 12);
  return (
    <TableStage f={f} overlay={<Flash k={cut} />} under={0.6 + 0.4 * k01(f, spool, 12)}>
      <Camera3D keys={cam} seed="v3022-hook" drift={f < spool ? 0.02 : 0.004} />
      <Focus at={f < spool + 8 ? [-0.9, 1.0, 0.3] : HC} range={f < spool + 8 ? 4 : 0.4} />
      {/* "spool": the case fades to glass so the white-wound bobbin inside it shows, lit; it stays half-seen to the end */}
      <Machine pose={pose} hook={{ finger: 0, bobbinGlow: 0.25 + 0.75 * k01(f, spool, 14), see: 0.7 * k01(f, spool + 2, 14) - 0.25 * k01(f, touches, 14) }} f={f} hit={[stitch, needle]} />
      <Label3D at={[-0.2, 2.25, 0.3]} offset={[0.5, 0.55, 0.2]} text="SINGER" sub="home sewing machine" start={sewing} end={spool} px={60} color={TECH.white} dot={0.03} />
      <GlowLine points={seamPts} color="#ff4b4b" width={7} k={seam * (1 - k01(f, spool, 10))} />
      <Ask at={[HC[0] - 0.09, HC[1] - 0.15, HC[2] + 0.08]} start={spool + 4} px={110} />
      <GlowLine points={[[NEEDLE_X, tip, 0.002], CASE_TOP]} color={TECH.amber} width={9} dashed dash={0.012} gap={0.008} flow={f * 0.002} k={gap} />
    </TableStage>
  );
};
export default Hook;
