// Tags: "पहला सुराग पटरी के बीच है: स्लीपर पर लगे टैग,"
// Cut to just ahead of the near engine's nose, looking down the rails into the fog, the sleepers running under it.
// "पहला": the camera dives down between the rails to sleeper height and races ahead of the engine over the sleepers.
// "स्लीपर": it slows over one concrete sleeper: a small yellow tag bolted between the rails on it (its pair on the next
// sleeper), the engine's headlight coming up behind. "टैग": close on the tag: its lid turns see-through, showing the
// coil round its edge and the chip in the middle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, FOG, FogLamp, k01, KavachWorld, KT, motion, RadioRings } from "./props";
import { K, Line, rel, TAG_AT } from "./shots";

const Tags: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pehla = m.at("पहला", 2);
  const sleeper = Math.max(m.at("स्लीपर", 48), pehla + 14);
  const tag = Math.max(m.at("टैग", 80), sleeper + 12);
  const a = TAG_AT - 34 + 0.2 * f;
  const y = KT.sleeperTop;
  const pose = camPath(f, [
    K(0, rel(a, [2.6, 2.3, 1.1]), rel(a, [9, y, 0]), 50),
    K(pehla, rel(a, [4.5, 0.78, 0.12]), rel(a, [14, y, 0]), 52, 18),
    // "स्लीपर" .. "टैग": one slow landing over the tagged sleeper, ending close on the tag as its lid turns see-through
    K(sleeper - 10, [TAG_AT - 0.9, y + 0.5, 0.34], [TAG_AT, y + 0.03, 0.01], 44, Math.max(22, tag - sleeper + 18)),
  ], 22, 0, p.beat.frames);
  return (
    <KavachWorld f={f} look={pose.look} fog={FOG.line} shadowBox={4} focus={f > sleeper ? [TAG_AT, y + 0.03, 0] : null}>
      <CamNow pose={pose} />
      <Line f={f} a={{ x: a, beam: 1, lamp: 1, lampS: 3 }} b={null}
        track={{ x0: TAG_AT - 80, x1: TAG_AT + 70, stones: 26, tagSee: k01(f, tag - 2, 14) }} sigHalo={0.2} station={null}>
        {/* "टैग": the tag's coil answers: rings of light spread from it */}
        <RadioRings id="tagr" at={[TAG_AT, y + 0.06, 0]} t={f} k={k01(f, tag, 8)} R={0.5} every={9} color="#ffd86a" />
        {/* "टैग": a soft light over the tag as its lid turns see-through */}
        <FogLamp id="tag" at={[TAG_AT, y + 0.09, 0]} k={0.35 * k01(f, tag - 2, 10)} s={0.32} color="#ffe08a" flare={0} f={f} hit={tag} />
      </Line>
    </KavachWorld>
  );
};
export default Tags;
