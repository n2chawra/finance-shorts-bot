// Tight: "तार सीधा खींच दें, तो गर्मी की दोपहर में सब ठीक दिखता है।"
// Same street, opening on the hook's last view: "तार": the wire is hauled up toward the dashed line, the sag arrow
// shrinking with it; "खींच": it snaps taut and twangs, the sparrows burst off; "गर्मी": the camera sinks and looks up as
// the sun swells high and the light turns to summer noon; "ठीक": the camera eases back to the whole street, the
// straight span lighting green from pole to pole.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { GhostWire, insulator, SagGauge, Span, SunDisc, wirePoint } from "../../three/daylight/powerline";
import { Birds, HOOK_END, SAG } from "./Hook";
import { camFlow, k01, Street } from "./props";

const Tight: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const wire = m.at("तार", 2);
  const pull = m.at("खींच", 16);
  const heat = m.at("गर्मी", 30);
  const ok = m.at("ठीक", 56);
  // "तार": hauled up toward the straight line (heavy, eased); "खींच": it snaps taut and twangs, the twang dying away
  const t = f - pull;
  const twang = t > 0 ? 0.12 * Math.exp(-t / 10) * Math.sin(t * 0.85) : 0;
  const sag = f < pull ? SAG - (SAG - 0.32) * k01(f, wire, Math.max(10, pull - wire)) : 0.015 + twang;
  const a = insulator(0, 2), b = insulator(1, 2);
  const hot = k01(f, heat, 30);
  const pose = camFlow(f, [
    HOOK_END,
    { at: heat, pos: [3.6, 2.3, 9.6], look: [-0.6, 6.5, -1.2], fov: 50 },
    { at: ok, pos: [0.6, 3.4, 13.5], look: [0, 5.9, -1.2], fov: 48 },
  ], 36);
  return (
    <Street f={f} pose={pose} weather="winter" heat={hot}>
      <SunDisc at={[-20, 44, -55]} k={hot} blaze={hot} t={f} size={7} />
      <Punch f={f} hit={pull} at={wirePoint(a, b, 0.5, 0)} amt={0.04}><Span sag={sag} /></Punch>
      <SagGauge a={a} b={b} sag={Math.max(0.02, sag)} line={1 - k01(f, pull + 4, 12)} drop={1 - k01(f, pull + 4, 12)} />
      <Birds f={f} hop={-100} sway={sag - SAG} fly={k01(f, pull, 34)} />
      <GhostWire a={a} b={b} sag={0.015} color="#3fdc74" k={k01(f, ok, 14)} r={0.03} />
    </Street>
  );
};
export default Tight;
