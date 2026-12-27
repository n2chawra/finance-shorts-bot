// Gentle: "ऐसे हर टुकड़ा हल्का चढ़ता है, तो वही छोटे पहिये अब फिसलते नहीं।"
// The train goes on backing up the upper leg. "टुकड़ा": the three legs of the Z light up one after another along the
// hill, the lower leg, the short level headshunt, the upper leg, each a long gentle line across the slope; "हल्का": the
// camera comes in to a medium where, beside them, a red line runs straight up the same hill, steep: the way the
// what-if tried; "पहिये": close on the same small wheels that slipped, now rolling on the upper leg; "फिसलते": the wheel
// turns, the rail under it holds and the train rolls on smoothly, the camera keeping pace beside it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import {
  camPath, Chevrons, enginePoint, HillSet, HillWorld, hillLine, K, LegGlow, legPath, LHS, LLOW, LUP, REV_END_D, REV_V, routeBack, smooth, TAIL, TrainOn, view,
} from "./hillset";
import { REVERSE_WIDE } from "./Reverse";

const lower = legPath("lower"), shunt = legPath("headshunt"), upper = legPath("upper");
const steep = hillLine(-10, 1.6, -34);

const Gentle: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const tu = m.at("टुकड़ा", 29);
  const ha = Math.max(m.at("हल्का", 39), tu + 8);
  const va = Math.max(m.at("वही", 61), ha + 14);
  const pa = Math.max(m.at("पहिये", 99), va + 14);
  const fi = Math.max(m.at("फिसलते", 119), pa + 10);

  const d = REV_END_D + REV_V * f;
  const dim = 1 - 0.65 * smooth(pa, pa + 12, f);
  const wheel = (dd: number) => view(enginePoint(routeBack, dd, -1, [0, 0.6, 0]), 14, 10, 11, 32);
  const cam = camPath(f, [
    K(0, REVERSE_WIDE),
    K(ha, view([-6, 6, -4], 18, 24, 44, 38), 20),
    K(va, view(enginePoint(routeBack, REV_END_D + REV_V * (va + 16), -1, [0, 1, 0]), 22, 16, 18, 36), 16),
    K(pa, wheel(REV_END_D + REV_V * (pa + 14)), 14),
    K(fi, wheel(REV_END_D + REV_V * (fi + 12)), 24),
    K(fi + 24, wheel(REV_END_D + REV_V * end), Math.max(10, end - fi - 24)),
  ], 20, 0, end);
  return (
    <HillWorld f={f} pose={cam} focus={f >= pa ? cam.look : null}>
      <HillSet throw={1} t={f + 900} />
      <LegGlow path={lower} len={LLOW} k={smooth(tu, tu + 14, f)} o={dim} id="gl" />
      <LegGlow path={shunt} len={LHS} k={smooth(tu + 8, tu + 18, f)} o={dim} id="gs" />
      <LegGlow path={upper} len={LUP} k={smooth(tu + 14, tu + 34, f)} o={dim} id="gu" />
      <LegGlow path={steep} len={36} k={smooth(ha, ha + 16, f)} o={dim} color="#ff5a44" w={0.7} lift={0.12} id="gx" />
      {/* the coaches lead up the gentle upper leg: arrows on the rails ahead of them */}
      <Chevrons path={(u) => routeBack(d + Math.abs(TAIL) + 0.4 + u)} len={12} k={1 - smooth(va - 6, va + 4, f)} t={f + 60} scale={1.6} gap={2.6} id="gn" />
      <TrainOn route={routeBack} hit={fi + 900} d={d} dir={-1} t={f + 900} work={0.55} />
    </HillWorld>
  );
};
export default Gentle;
