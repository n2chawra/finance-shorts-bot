// Count: "पोर्टो रीको में नए साल की एक रात, {fact1} लोगों को ऐसी गोलियाँ लगीं।"
// A New Year street in Puerto Rico: "पोर्टो": the camera drifts down the colourful street under the palms; "नए":
// fireworks burst and the crowd raises their hands; "लोगों": the ambulance pulls up, beacon turning, and the hospital
// board counts up to the figure; "गोलियाँ": small red streaks fall out of the sky behind the crowd.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { AirRing, Firework, MuzzleFlash, Trail } from "../../three/daylight/baraat";
import { camFlow, k01, NewYear } from "./props";

type Params = { fig?: { hit?: string } };

const Count: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig?.hit ?? "";
  const pr = m.at("पोर्टो", 2);
  const ny = m.at("नए", 18);
  const ppl = m.at("लोगों", 44);
  const bul = m.at("गोलियाँ", 60);
  const pose = camFlow(f, [
    { at: 0, pos: [-8, 6, 14], look: [-2, 3, -3], fov: 52 },
    { at: pr, pos: [-4, 4.5, 13], look: [0, 3.5, -3], fov: 52 },
    { at: ny, pos: [-1, 3.0, 12], look: [1, 5, -4], fov: 54 },
    { at: ppl, pos: [4.6, 3.4, 10.5], look: [6, 3.8, -2.4], fov: 50 },
  ], 30);
  return (
    <NewYear f={f} pose={pose} cheer={k01(f, ny, 10)} amb={k01(f, ppl - 16, 22)} text={countText(fig, k01(f, ppl, 18))} label="गोली लगी" board={k01(f, ppl - 4, 8)}>
      <Punch f={f} hit={ny + 14} at={[-4, 16, -10]} amt={0.2}><Firework at={[-4, 16, -10]} k={f - ny + 14} color="#ff5fa2" seed="a" s={1.4} /></Punch>
      <Firework at={[4, 18, -12]} k={f - ny - 4} color="#7fe0ff" seed="b" s={1.4} />
      <Firework at={[-10, 15, -12]} k={f - ny - 22} color="#ffd34f" seed="c" s={1.2} />
      <Firework at={[9, 17, -14]} k={f - ny - 44} color="#9dff7a" seed="d" s={1.2} />
      {/* "गोलियाँ": three red streaks drop out of the sky in front of the hospital, one after another, each striking the
          street with a spark and a ring of dust */}
      {[0, 1, 2].map((i) => {
        const t = f - bul + 10 - i * 6;
        if (t < 0) return null;
        const x = 3.6 + i * 1.7, z = -0.4 - i * 0.6;
        const u = Math.min(1, Math.pow(t / 22, 1.6));
        const y = 12 - 11.85 * u;
        return (
          <group key={i}>
            {/* a solid red tracer (reads on the white wall) inside its glow */}
            {u < 1 && <mesh position={[x, y + 1, z]}><cylinderGeometry args={[0.07, 0.02, 2, 8]} /><meshBasicMaterial color="#e0241a" toneMapped={false} /></mesh>}
            {u < 1 && <Trail at={[x, y, z]} dir={[0, -1, 0]} len={3} width={0.12} hot={1} o={1} />}
            <MuzzleFlash at={[x, 0.15, z]} k={t - 22} s={1.8} />
            {t >= 22 && <AirRing at={[x, 0.05, z]} k={k01(f, bul - 10 + i * 6 + 22, 20)} r={0.6} color="#e8dcc8" />}
          </group>
        );
      })}
    </NewYear>
  );
};
export default Count;
