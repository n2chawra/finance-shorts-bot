// Pull: "हर तार कसकर खिंचा है, बाहरी छल्ला उसे थामे, तो किनारा झुक ही नहीं सकता।"
// High over the stadium, the roof's skin gone, only the rings and cables: "हर": every cable lights at once and yellow
// arrows start running out along each one; "खिंचा": pulled out wide, the arrows run faster, the inner ring glowing as
// every cable draws it outward, level, from every side at once; "बाहरी": the outer ring lights and the light runs round
// it, taking the pull all round; "झुक": a cut in close on one slice: its inner edge tries to dip, the taut cables flash
// and pull it straight back up level with the line of light where it belongs: it never dips.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, DTH, KB, KS, k01, LightLine, MOT, MoteraWorld, motion, onRing, PullArrows, RingGlow, RingSweep } from "./props";
import { Bowl, SEC_EDGE, SectorSet } from "./shots";

const Pull: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const har = m.at("हर", 3);
  const khincha = m.at("खिंचा", 40);
  const bahri = m.at("बाहरी", 62);
  const jhuk = m.at("झुक", 118);
  if (f >= jhuk - 1) {
    const g = f - jhuk;
    // the edge starts to dip and is pulled back: a small bump down, then held level
    const dip = g < 0 ? 0 : 0.5 * Math.sin(Math.min(1, g / 16) * Math.PI) * Math.exp(-Math.max(0, g - 8) / 10);
    // the fall's own side view of the bay over the crowd, so the viewer knows where the edge would go
    const pose = camPath(f, [KS(jhuk - 1, [58, 26, 21], [27, 27, 0], 46), KS(jhuk, [56, 27, 19], [27, 28, 0], 44, 30)], 22, 0.03, p.beat.frames);
    const blink = g < 6 ? Math.sin(((g + 1) / 7) * Math.PI) : 0;
    const e = SEC_EDGE(1);
    return (
      <MoteraWorld f={f} look={pose.look} near clear exposure={1.2 + 1.0 * blink}>
        <CamNow pose={pose} />
        <SectorSet f={f} n={0} tension={1 - dip} membrane={0.85} highlight="cables" glow={0.6 + 1.2 * dip}>
          <LightLine a={onRing(-DTH * 2.5, [e[0], e[1], 0])} b={onRing(DTH * 2.5, [e[0], e[1], 0])} k={k01(f, jhuk + 2, 8)} r={0.22} color="#8dffb0" f={f} hit={jhuk + 12} />
        </SectorSet>
      </MoteraWorld>
    );
  }
  const pose = camPath(f, [
    KB(0, [40, 112, 152], [0, 40, 70], 46),
    KB(khincha, [0, 340, 250], [0, 0, 0], 52, 26),
    KB(bahri, [-130, 124, 206], [0, 44, 80], 46, 24),
  ], 22, 0.03, p.beat.frames);
  const on = k01(f, har - 2, 8);
  const taut = k01(f, khincha - 2, 12);
  const out = k01(f, bahri - 2, 10);
  return (
    <MoteraWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 28 ? 40 : 24}>
      <CamNow pose={pose} />
      <Bowl membrane={0} cables={on} innerRing={taut} outerRing={out} crowd={{ wave: f * 0.03, waveK: 0.8 }} />
      <group scale={0.2}>
        <PullArrows f={f * (1 + taut)} k={on} s={(1.8 + 0.6 * taut) * (1 + 1.2 * Math.min(1, Math.max(0, (pose.pos[1] - 30) / 40)))} hit={khincha} />
        <RingGlow d={MOT.inner} y={(MOT.innerTop + MOT.innerBot) / 2} k={taut * (0.6 + 0.3 * Math.sin(f * 0.3))} r={2.2} />
        <RingSweep d={MOT.outer} y={(MOT.outerTop + MOT.outerBot) / 2} u={k01(f, bahri, 26)} k={out} r={3.2} f={f} hit={bahri + 24} />
      </group>
    </MoteraWorld>
  );
};
export default Pull;
