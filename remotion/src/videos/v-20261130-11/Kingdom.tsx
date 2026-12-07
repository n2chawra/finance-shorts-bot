// "In {fact1}, almost the whole boot became the Kingdom of Italy. But two pieces were still missing." The year sign
// flips to the figure; the blue pieces sweep into one; a crown stamps on Turin; Italy's flag fills the joined boot;
// Venice and Rome stay as two holes that blink with question marks.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { BOOT, Crown, ItalyFlag, LAZIO, Map, Old, On, ORDER, Patch, QMark, ROME, TURIN, VENETIA, VENICE, YearSign, mix, type StateId, type StateLook } from "./props";

type Params = { fig?: { year?: string } };

const Kingdom: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const al = m.at("almost", 2), wh = m.at("whole", 12), ki = m.at("kingdom", 28), it = m.at("italy", 40), tw = m.at("two", 60), mi = m.at("missing", 74);
  const st: Partial<Record<StateId, StateLook>> = {};
  ORDER.forEach((id) => { st[id] = { k: 1, join: 1, glow: m.pulse(wh + 4, 12) }; });
  const f = mix({ center: [12.2, 41.4], scale: 4400 }, BOOT, m.lerp([0, wh + 10], [0, 1]));
  const g = mix(f, { center: [12.0, 43.4], scale: 5600 }, m.lerp([tw - 2, tw + 18], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <Map f={g}>
          <Old st={st} seam={1 - m.lerp([wh, wh + 14], [0, 1])} />
          <ItalyFlag k={m.lerp([it, it + 14], [0, 1])} trace={m.lerp([it, it + 26], [0, 1])} />
          <Patch id="venK" ring={VENETIA} fill="#e9c46a" k={1} trace={m.lerp([tw, tw + 20], [0, 1])} />
          <Patch id="lazK" ring={LAZIO} fill="#efd98f" k={1} trace={m.lerp([tw + 4, tw + 24], [0, 1])} />
          <On at={TURIN} draw={(x, y) => <Crown x={x} y={y - 30} s={90} k={m.pop(ki, 12)} />} />
          <MapLabel at={[11.2, 44.0]} text="ITALY" size={80} k={m.pop(it + 4, 12)} type={m.lerp([it + 4, it + 16], [0, 1])} />
          <On at={VENICE} draw={(x, y) => <QMark x={x} y={y - 60} size={110} k={m.pop(mi, 10) * (0.85 + 0.15 * Math.sin(m.t / 4))} t={m.t} />} />
          <On at={ROME} draw={(x, y) => <QMark x={x} y={y - 40} size={110} k={m.pop(mi + 4, 10) * (0.85 + 0.15 * Math.sin(m.t / 4 + 1))} t={m.t} />} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><YearSign text={year} k={m.pop(al, 12)} flip={m.lerp([al, al + 10], [0, 1])} /></svg>
    </Stage>
  );
};
export default Kingdom;
