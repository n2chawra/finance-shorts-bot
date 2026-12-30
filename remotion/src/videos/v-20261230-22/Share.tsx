// Share: "and whoever taught you to fill a bobbin never told you the top thread goes round it."
// A kitchen table today, morning light, the same black machine (whole, not cut open). "whoever": a bobbin spins on the
// winder on top of the machine, white thread running onto it from the spool. "taught": the winder's tire spins it faster,
// the thread climbing its sides. "bobbin": close on the bobbin on the spinning winder, nearly full. "top": a ghost red
// loop draws itself round the spinning bobbin, over both rims. "round": the loop closes round it and lights.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, GlowLine, type CamAnchor, type V3 } from "../../three/index";
import { stitchPose, WINDER } from "../../three/Sewing";
import { camKeys, k01, keys, KitchenStage, Machine, S, SEW } from "./props";

/** The bobbin on the winder's spindle (world). */
const ON: V3 = [(SEW.winder[0] + WINDER.bobbinX) * S, (SEW.winder[1] + WINDER.spindleY) * S, SEW.winder[2] * S];
const A: Record<string, CamAnchor> = {
  /** the winder on top of the machine, the spool and the hand wheel's edge beside it */
  winder: { look: [ON[0] + 0.12, ON[1] - 0.02, ON[2]], dir: [0.3, 0.3, 1], d: 2.4 },
  /** the bobbin itself on the spindle, big */
  bobbin: { look: [ON[0], ON[1] + 0.01, ON[2]], dir: [0.25, 0.28, 1], d: 1.5 },
};

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const whoever = m.at("whoever", 8);
  const taught = m.at("taught", 16);
  const top = m.at("top", 93);
  const round = m.at("round", 116);
  const end = p.beat.frames;
  // the bobbin fills from about a third to full over the line; it spins faster from "taught"
  const fill = keys(f, [[0, 0.32], [end, 0.97]], (t) => t);
  const spin = f * 0.55 + Math.max(0, f - taught) * 0.45;
  const loopK = k01(f, top, Math.max(10, round - top), (t) => t);
  const lit = k01(f, round, 8);
  const ring: V3[] = Array.from({ length: 65 }, (_, i) => {
    const a = (i / 64) * Math.PI * 2;
    return [ON[0] + 0.075 * Math.cos(a), ON[1] + 0.13 * Math.sin(a), ON[2] + 0.025 * Math.cos(a)];
  });
  return (
    <KitchenStage f={f}>
      <Camera3D keys={camKeys(p, A)} seed="v3022-share" drift={0.004} />
      <Focus at={ON} range={0.4} />
      <Machine pose={stitchPose(0)} cut={0} loop={null} wind={{ fill, spin }} glow={0.5 * lit} f={f} hit={[whoever, taught]} />
      <GlowLine points={ring} color="#ff3b30" width={11 + 5 * lit} k={loopK} opacity={0.85 + 0.15 * lit} dashed={lit < 0.5} dash={0.03} gap={0.015} flow={f * 0.004} />
    </KitchenStage>
  );
};
export default Share;
