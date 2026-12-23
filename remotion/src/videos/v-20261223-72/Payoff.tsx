// Payoff: "और भागीरथी? आज भी पहाड़ के अंदर बहती है, और {fact4} मेगावॉट बिजली बनाती है।"
// Inside the mountain, the underground power house. "भागीरथी": the whole turbine unit cut open in its cavern, water
// lighting up the spiral casing as it rushes in from the pressure pipe; "अंदर"/"बहती": the camera comes in to the
// runner as the water hits its blades and it spins up; "बिजली": up to the control board, its lamps lit, the power figure
// on a sign above it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, FrancisUnit, K, k01, motion, Tag, TehriWorld } from "./props";

type Params = { fig?: { mw?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mw = (p.beat.params as Params).fig?.mw ?? "";
  const bhag = m.at("भागीरथी", 15);
  const bahti = m.at("बहती", 61);
  const bijli = m.at("बिजली", 113);
  // this unit is drawn at 1:1 in stage units; K takes metres and divides by 20, so these keys are given ×20
  const k = (at: number, pos: [number, number, number], look: [number, number, number], fov = 46, glide?: number) =>
    K(at, [pos[0] * 20, pos[1] * 20, pos[2] * 20], [look[0] * 20, look[1] * 20, look[2] * 20], fov, glide);
  const pose = camPath(f, [
    k(0, [17, 10, 27], [2, 3, 0], 50),
    k(bahti - 22, [8, 3.5, 16], [0, 0, 0], 44, 42),
    k(bijli - 3, [-15, 15, 10], [-5.5, 11.8, -12], 30, 1),
    k(bijli - 1, [-14.2, 14.4, 7.5], [-5.5, 11.8, -12], 30, 40),
  ], 22, 0, 149);
  const spin = 0.02 * Math.max(0, f - bhag) + 0.16 * Math.max(0, f - bahti) * k01(f, bahti, 20);
  return (
    <TehriWorld f={f} look={pose.look} inside shadowBox={16}>
      <CamNow pose={pose} />
      <FrancisUnit spin={spin} open={0.3 + 0.6 * k01(f, bhag, 30)} cut={1} cavern flow={k01(f, bhag - 4, 20)} board={f >= bijli ? 1 + Math.floor(f / 6) : 0} />
      <Tag at={[-6, 14.5, -11.4]} w={5} text={`${mw} मेगावॉट`} bg="#2a6fb0" f={f} hit={bijli} />
    </TehriWorld>
  );
};
export default Payoff;
