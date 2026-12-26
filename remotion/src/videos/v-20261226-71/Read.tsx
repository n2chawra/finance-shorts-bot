// Read: "जिन पर से गुज़रते ही इंजन जान लेता है, वो कहाँ है।"
// Low beside the line at the tag, the engine's nose rolling up over it. "गुज़रते": the reader antenna under the engine
// slides over the tag and lights; rings of radio light pulse between them. "इंजन": a bead of light runs from the reader
// up the engine's nose into the cab, the camera pulling back to the front of the engine. "कहाँ": cut inside the cab: the
// Kavach screen on the desk wakes, its picture coming up: the engine now knows where it is on the line.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, FOG, FogLamp, k01, KavachWorld, KAVACH_SCREEN, LightBead, motion, RadioRings, READER_AT } from "./props";
import { cabPt, K, Line, locoA, readerA, rel, TAG_AT } from "./shots";
import type { V3 } from "../../three/daylight/stage";

const Read: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const guzar = m.at("गुज़रते", 20);
  const engine = Math.max(m.at("इंजन", 40), guzar + 12);
  const kahan = Math.max(m.at("कहाँ", 84), engine + 20);
  const a = TAG_AT + 1.87 + 0.3 * (f - guzar);
  const inside = f >= kahan;
  const S = KAVACH_SCREEN;
  const pose = inside
    ? camPath(f, [
      K(kahan, cabPt(a, [S[0] - 0.95, S[1] + 0.42, S[2] + 0.42]), cabPt(a, [S[0], S[1] - 0.02, S[2] + 0.05]), 46),
      K(kahan + 1, cabPt(a, [S[0] - 0.78, S[1] + 0.36, S[2] + 0.32]), cabPt(a, [S[0], S[1] - 0.02, S[2] + 0.04]), 44, 40),
    ], 22, 0, p.beat.frames)
    : camPath(f, [
      // low between the rails just past the tag, looking back at the engine's nose rolling over it: the reader under the
      // nose lights over the tag, rings pulsing between them; then a quick step aside before the nose arrives
      K(0, [TAG_AT + 6.2, 0.45, 0.25], [TAG_AT + 0.4, 0.5, 0], 50),
      K(guzar + 4, [TAG_AT + 8.5, 1.4, 3.6], [TAG_AT + 1.5, 0.8, 0], 48, 12),
      K(engine, rel(a, [5.5, 2.7, 9.5]), rel(a, [-3.5, 2.2, 0]), 46, 26),
    ], 22, 0, p.beat.frames);
  const lit = k01(f, guzar - 3, 6);
  const rd = readerA(a);
  // the bead's path in the engine's frame: from the reader, forward and up the nose to the cab's windscreen
  const path: V3[] = ([[READER_AT[0], READER_AT[1], 0.3], [9.75, 1.05, 1.1], [9.85, 2.5, 1.3], [9.55, 3.2, 1.05]] as V3[]).map((q) => locoA(a, q));
  return (
    <KavachWorld f={f} look={pose.look} fog={inside ? FOG.thick : FOG.line} shadowBox={inside ? 4 : 8}>
      <CamNow pose={pose} />
      <Line f={f}
        a={{ x: a, beam: 0.5, lamp: inside ? 0 : 0.5, lampS: 2, glowReader: inside ? 0 : lit * (1 - 0.6 * k01(f, guzar + 20, 20)), engine: !inside, coaches: inside ? 0 : 1 }}
        cab={inside ? { speed: 0.55, handle: 0, screen: k01(f, kahan, 22), hands: "desk", glance: 0.6 * k01(f, kahan + 6, 12), fog: 0.3, open: 0, label: "KAVACH", text: "", warn: "" } : null}
        b={null} track={{ x0: TAG_AT - 60, x1: TAG_AT + 60, stones: 26, tagSee: 0 }} sigHalo={0.2} station={null}>
        {!inside && <RadioRings id="tag" at={[TAG_AT, rd[1] - 0.12, 0]} t={f} k={lit * (1 - k01(f, engine + 10, 14))} R={3} every={8} xray />}
        {!inside && <LightBead id="up" pts={path} k={k01(f, engine - 2, 24)} r={0.09} f={f} hit={engine} xray />}
        {!inside && <FogLamp id="reader" at={rd} k={lit * (1 - 0.4 * k01(f, engine + 10, 14))} s={4.2} color="#7fe3ff" flare={0} f={f} hit={guzar} xray />}
      </Line>
    </KavachWorld>
  );
};
export default Read;
