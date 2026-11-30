// "So why did Rome hold out the longest? French soldiers guarded it, until {fact3}." The walls of Rome rise round the
// city and ROME writes on; the Pope's gold land round it glows; French soldiers stand at the gate under France's flag;
// the year sign flips to the figure and the French march away.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ItalyFlag, Keys, LAZIO, Map, On, Patch, Pole, ROME, ROMEF, Soldier, YearSign, mix } from "./props";

type Params = { fig?: { year?: string } };

const Rome: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const ro = m.at("rome", 8), lo = m.at("longest", 20), fr = m.at("french", 40), gu = m.at("guarded", 54), un = m.at("until", 70);
  const away = m.lerp([un + 6, un + 40], [0, 1]);
  const f = mix({ center: [12.6, 41.9], scale: 9000 }, ROMEF, m.lerp([fr - 4, fr + 14], [0, 1]) - m.lerp([un, un + 20], [0, 0.4]));
  const walls = Math.min(1, m.pop(ro, 12));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <ItalyFlag screen k={1} />
          <Patch id="lazR" ring={LAZIO} fill="#efd98f" k={1} trace={m.lerp([lo, lo + 24], [0, 1])} />
          <On at={ROME} draw={(x, y) => (
            <g>
              <circle cx={x} cy={y} r={110 * walls} fill="#d9c08e" stroke="#1d1a2b" strokeWidth={8} />
              {Array.from({ length: 12 }).map((_, i) => {
                const a = (i / 12) * Math.PI * 2;
                return <rect key={i} x={x + Math.cos(a) * 110 * walls - 12} y={y + Math.sin(a) * 110 * walls - 12} width={24} height={24} fill="#b89a62" stroke="#1d1a2b" strokeWidth={4} />;
              })}
              <Keys x={x} y={y} s={90} k={m.pop(lo, 12) * (1 - 0.5 * m.lerp([un, un + 10], [0, 1]))} />
            </g>
          )} />
          {[0, 1, 2].map((i) => (
            <On key={i} at={[12.33 - 0.12 * i - 2.2 * away, 41.78 - 0.05 * i + 0.6 * away]} draw={(x, y) => (m.t >= fr + i * 3 ? <Soldier x={x} y={y} s={62} coat="#2b4a9a" hat="#c8102e" step={away > 0 && away < 1 ? m.t / 3 + i : 0} face={away > 0 ? -1 : 1} /> : null)} />
          ))}
          <On at={[12.2 - 2.2 * away, 41.98 + 0.6 * away]} draw={(x, y) => <Pole x={x} y={y} flag="France" k={m.pop(gu, 12)} t={m.t} />} />
          <MapLabel at={[ROME[0] + 0.05, ROME[1] + 0.32]} text="ROME" size={64} k={m.pop(ro, 12)} type={m.lerp([ro, ro + 10], [0, 1])} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><YearSign text={year} k={m.pop(un, 12)} flip={m.lerp([un, un + 10], [0, 1])} /></svg>
    </Stage>
  );
};
export default Rome;
