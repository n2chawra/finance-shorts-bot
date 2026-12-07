// "Venice came next, handed over after Austria lost a war to Prussia and Italy." A gondola rocks on the lagoon and
// VENICE writes on; the Austrian flag over Venetia lowers; the Austrian soldier walks off north; a broken sword drops
// on Austria; Prussia's flag waves to the north; Venetia fills with Italy's flag.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Limb, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Gondola, ItalyFlag, LAZIO, Map, On, Patch, Pole, Soldier, Sword, VENETIA, VENICE, VENICEF, mix } from "./props";

const Venice: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ve = m.at("venice", 2), ha = m.at("handed", 18), au = m.at("austria", 32), lo = m.at("lost", 44), pr = m.at("prussia", 56), it = m.at("italy", 74);
  const walk = m.lerp([au, au + 40], [0, 1]);
  const f = mix({ center: [12.2, 45.55], scale: 13500 }, VENICEF, m.lerp([ha - 2, ha + 14], [0, 1]) * 0.5 + m.lerp([pr - 4, pr + 14], [0, 0.5]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <ItalyFlag screen k={1} />
          <Patch id="lazV" ring={LAZIO} fill="#efd98f" k={1} />
          <Patch id="venV" ring={VENETIA} fill="#e9c46a" k={1 - m.lerp([it, it + 14], [0, 1])} flag="Austria" flagK={0.85 * (1 - m.lerp([ha, ha + 18], [0, 1]))} trace={m.lerp([it, it + 24], [0, 1])} />
          <On at={[12.45, 45.3]} draw={(x, y) => <Gondola x={x} y={y} s={130} t={m.t} k={m.pop(ve, 12)} />} />
          <On at={[12.0, 45.75]} draw={(x, y) => <Pole x={x} y={y} flag="Austria" k={1 - m.lerp([lo, lo + 10], [0, 1])} t={m.t} lower={m.lerp([ha, ha + 20], [0, 1])} />} />
          <On at={[12.0, 45.75]} draw={(x, y) => <Pole x={x} y={y} flag="Italy" k={m.pop(it, 12)} t={m.t} />} />
          <On at={[11.7 + 0.2 * walk, 45.95 + 0.9 * walk]} draw={(x, y) => (m.t >= au - 6 ? <Soldier x={x} y={y} s={64} coat="#f4ecd8" hat="#1d1a2b" step={walk > 0 && walk < 1 ? m.t / 3 : 0} /> : null)} />
          <On at={[13.1, 46.65]} draw={(x, y) => <Sword x={x} y={y} s={90} k={m.pop(lo, 12)} />} />
          <On at={[11.2, 46.85]} draw={(x, y) => {
            const k = Math.min(1, m.pop(pr, 12));
            return k > 0 ? (
              <g transform={`translate(${x},${y}) scale(${k})`}>
                <Limb a={[0, 0]} b={[0, -150]} w={7} color="#6b4a2a" sw={2} />
                <g transform={`translate(4,-145) skewY(${3 * Math.sin(m.t / 7)})`}>
                  <rect x={0} y={0} width={96} height={32} fill="#1d1a2b" stroke={INK} strokeWidth={3} />
                  <rect x={0} y={32} width={96} height={32} fill="#ffffff" stroke={INK} strokeWidth={3} />
                </g>
              </g>
            ) : null;
          }} />
          <MapLabel at={[12.33, 45.05]} text="VENICE" size={60} k={m.pop(ve, 12)} type={m.lerp([ve, ve + 12], [0, 1])} />
          <MapLabel at={[13.3, 46.95]} text="AUSTRIA" size={50} k={m.pop(au, 12)} />
          <MapLabel at={[11.2, 47.25]} text="PRUSSIA" size={48} k={m.pop(pr, 12)} type={m.lerp([pr, pr + 12], [0, 1])} fill="#ffe08a" />
        </Map>
      </View>
    </Stage>
  );
};
export default Venice;
