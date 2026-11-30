// "भारत के {fact3} स्टेट्स में से, सबसे पहले गुजरात।" Every state flashes on "भारत"; the board with India's count of states
// drops on "स्टेट्स"; the line runs ashore on "पहले"; Gujarat paints from where the line touches on "गुजरात" as the camera
// pushes in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { StateUnion, INDIA_STATES } from "../../flat/india";
import { COL, CountBoard, F, GJ, LAT, MapView, Tags, TropicLine, lerpFrame } from "./props";

type Params = { fig?: { states?: string } };

const Gujarat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const n = (p.beat.params as Params).fig?.states ?? "";
  const bh = m.at("bharat", 2), st = m.at("states", 12), ph = m.at("pehle", 26), gj = m.at("gujarat", 36);
  const head = 69 + 5 * m.lerp([ph, gj + 16], [0, 1]);
  const frame = lerpFrame(lerpFrame(F.india, F.west, 0.35), F.west, m.lerp([gj - 4, gj + 22], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(gj + 2, 7)}>
        <MapView frame={frame} states={{
          ...(m.t >= gj ? { [GJ]: { fill: COL[GJ]!, paint: m.lerp([gj, gj + 14], [0, 1]), from: [68.9, LAT] as [number, number], lift: 0.3 } } : {}),
        }}>
          <StateUnion names={[...INDIA_STATES]} fill="#fff6d6" k={0.5 * m.pulse(bh + 6, 10)} />
          <TropicLine head={head} t={m.t} label={1} labelAt={64.5} />
          <Tags ks={{ [GJ]: m.pop(gj + 4, 12) }} size={56} />
        </MapView>
      </View>
      <CountBoard x={720} y={300} k={m.pop(st, 10)} label="भारत के स्टेट" value={n} />
      <SourceLine p={p} />
    </Stage>
  );
};

export default Gujarat;
