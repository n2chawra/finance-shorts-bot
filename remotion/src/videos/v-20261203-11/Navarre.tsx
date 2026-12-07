// "In {fact3}, Ferdinand's army crossed into Navarre, the little kingdom high in the Pyrenees." The year sign drops
// in; Ferdinand stands at the border with a column behind him; they march across into the hills; Navarre lights
// blue and traces; NAVARRE writes on as the camera pushes in; snowy peaks rise and Navarre turns gold.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { GOLD, Map, NORTHF, Old, On, PAMPLONA, Peak, RED, Royal, Soldier, YearSign, mix, type KId, type KLook } from "./props";

type Params = { fig?: { year?: string } };

const Navarre: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const fe = m.at("ferdinand's", 36), ar = m.at("army", 46), cr = m.at("crossed", 54), na = m.at("navarre", 70), li = m.at("little", 84), py = m.at("pyrenees", 104), bo = m.at("border", 120), fr = m.at("france", 134);
  const st: Partial<Record<KId, KLook>> = {
    castile: { k: 1, to: GOLD, join: 0.35 }, aragon: { k: 1 }, granada: { k: 1, to: RED, join: 1 },
    navarre: { k: 1, glow: m.pulse(na, 16) + 0.6 * m.pulse(40, 16), trace: m.lerp([na, na + 28], [0, 1]), to: GOLD, join: m.lerp([py, py + 16], [0, 1]) },
  };
  const f = mix({ center: [-2.3, 41.0], scale: 6400 }, NORTHF, m.lerp([li - 4, li + 20], [0, 1]));
  const go = m.lerp([cr, na + 20], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} colors={{ France: { fill: "#3f5fa8", k: m.lerp([bo, bo + 10], [0.4, 1]), flag: "France", trace: m.lerp([bo, bo + 24], [0, 1]) } }}>
          <Old st={st} />
          {[[-1.2, 42.95], [-0.5, 42.75], [-2.0, 43.05], [0.3, 42.7]].map((at, i) => <On key={i} at={at as [number, number]} draw={(x, y) => <Peak x={x} y={y} s={120} k={m.pop(py + i * 4, 12)} />} />)}
          <On at={[-1.35 - 0.25 * go, 41.75 + 0.6 * go]} draw={(x, y) => (
            <g>
              {[0, 1, 2].map((i) => <Soldier key={i} x={x + 120 + i * 80} y={y + 40} s={90 * Math.min(1, m.pop(ar + i * 3, 10))} coat={GOLD} hat={RED} step={go > 0 && go < 1 ? m.t / 3 + i : 0} />)}
              <Royal who="ferdinand" x={x} y={y + 40} s={145} k={m.pop(fe, 12)} step={go > 0 && go < 1 ? m.t / 3 : 0} armR={[110, 30]} />
            </g>
          )} />
          <MapLabel at={[0.4, 43.75]} text="FRANCE" size={56} k={m.pop(fr, 12)} type={m.lerp([fr, fr + 12], [0, 1])} />
          <MapLabel at={PAMPLONA} text="NAVARRE" size={60} dy={-40} k={m.pop(li, 12)} type={m.lerp([li, li + 12], [0, 1])} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><YearSign text={year} k={m.pop(2, 12)} flip={m.lerp([36, 46], [0, 1])} /></svg>
    </Stage>
  );
};
export default Navarre;
