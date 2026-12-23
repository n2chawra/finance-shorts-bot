// Cables: "छत के अंदर स्टील के तार हैं, ठीक साइकिल की तीलियों जैसे।"
// The answer starts (the ? held since the hook goes). Above the roof outside the hero sector, the whole curve of the
// roof in the afternoon sun, the ? still in the air under its edge; "अंदर": the roof's PTFE skin fades away to nothing;
// "तार": under it the steel cables show and glow, reaching inward from the outer ring to the inner edge, the camera
// coming down over them (frame 0's view); "साइकिल": a bicycle wheel drawn in light lies down over the roof, turning,
// its laced spokes crossing; "तीलियों": the camera pulls up high over the bowl as the wheel stops and its spokes lie
// straight along the cables, every cable round the bowl one spoke of the same wheel.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, KB, k01, LightWheel, MoteraWorld, motion, ms } from "./props";
import { Bowl, NO_PILLAR, QAt } from "./shots";

const Cables: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const andar = m.at("अंदर", 22);
  const taar = m.at("तार", 50);
  const saikil = m.at("साइकिल", 80);
  const tiliyon = m.at("तीलियों", 100);
  const pose = camPath(f, [
    KB(0, [70, 128, 214], [0, 40, 95], 46),
    KB(4, [60, 120, 200], [0, 40, 95], 46, Math.max(16, taar - 6)),
    KB(taar - 8, [20, 250, 210], [0, 10, 40], 52, 26),
    KB(tiliyon, [0, 400, 150], [0, 0, 12], 54, 30),
  ], 22, 0.03, p.beat.frames);
  const skin = 0.94 * (1 - k01(f, andar - 2, 18));
  const glow = k01(f, taar - 2, 12);
  const wheel = k01(f, saikil - 2, 10) * (1 - 0.35 * k01(f, tiliyon + 30, 20));
  const align = k01(f, tiliyon + 2, 22);
  // the wheel turns and slows to a stop as its spokes find the cables
  const spin = 0.6 * (1 - align) * Math.max(0, 1 - (f - saikil) / 90) + 0.5 * (1 - align) * Math.sin((f - saikil) * 0.04);
  return (
    <MoteraWorld f={f} look={pose.look} shadowBox={pose.pos[1] > 28 ? 40 : 20}>
      <CamNow pose={pose} />
      <Bowl membrane={skin} cables={glow * (0.85 + 0.15 * Math.sin(f * 0.3))} crowd={pose.pos[1] > 28 ? { wave: Math.PI + f * 0.03, waveK: Math.min(1, (pose.pos[1] - 28) / 12) } : {}} />
      <group scale={0.2}>
        <LightWheel k={wheel} align={align} spin={spin} y={54} thick={7} spokeColor="#3fd8ff" f={f} hit={tiliyon + 24} />
      </group>
      {/* the hook's question, held until the cables show */}
      <QAt at={ms(NO_PILLAR)} cam={pose.pos} k={1 - k01(f, taar - 4, 12)} s={2.4} t={f + 380} />
    </MoteraWorld>
  );
};
export default Cables;
