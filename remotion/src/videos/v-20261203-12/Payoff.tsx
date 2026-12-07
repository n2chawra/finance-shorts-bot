// "Kiribati's new land is {kaz_ratio} the size of Kazakhstan. Would you rather rule France or
// Kiribati?" Kiribati's new land and Kazakhstan side by side; a gold crown drops onto Kiribati; the sign drops in with
// the figure; waves ring the new land; Kazakhstan shrinks back a little; a French flag and Kiribati's pop up.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Lift } from "../../flat/map";
import { Crown, KIRIBATI_GROUPS, Map, On, Pole, Rings, Sign, Surf, mix } from "./props";
import { KZ_AT, TURN_F } from "./Turn";

type Params = { fig?: { ratio?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const ki = m.at("kiribati's", 2), wi = ki, la = m.at("new", 12), se = la + 20, si = m.at("size", 50), kz = m.at("kazakhstan", 62), ra = m.at("rather", 90), fr = m.at("france", 104), kb = m.at("kiribati", 116);
  const f = mix(TURN_F, { center: [-169, 5], scale: 900 }, m.lerp([wi - 4, wi + 18], [0, 1]) - m.lerp([kz, kz + 20], [0, 0.6]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(70, 0.008)}>
        <Map f={f} detail="50m">
          {KIRIBATI_GROUPS.map((g) => <Rings key={g.id} id={`p${g.id}`} pts={g.pts} look={{ land: 1, flag: "Kiribati", flagK: 1, lift: 1, glow: m.pulse(ki, 14) }} />)}
          {KIRIBATI_GROUPS.map((g) => <On key={`s${g.id}`} at={g.pts[0]!} draw={(x, y) => <Surf x={x} y={y} r={120} k={m.lerp([se, se + 8], [0, 1])} t={m.t} />} />)}
          <g opacity={1 - 0.25 * m.lerp([kz, kz + 14], [0, 1])}><Lift name="Kazakhstan" to={KZ_AT} k={1} fill="#00afca" flag="Kazakhstan" flagK={1} /></g>
          <On at={[-171, -2]} draw={(x, y) => <g>
            <Crown x={x} y={y - 120 + 60 * (1 - Math.min(1, m.pop(wi, 12)))} s={130} k={m.pop(wi, 12)} />
            <Pole x={x - 260} y={y + 300} flag="France" k={m.pop(ra, 10) * (1 + 0.15 * m.pulse(fr, 10))} t={m.t} s={1.4} />
            <Pole x={x + 200} y={y + 300} flag="Kiribati" k={m.pop(kb, 10) * (1 + 0.15 * m.pulse(m.at("which", 140), 10))} t={m.t} s={1.4} />
          </g>} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <Sign x={560} y={420} label="× KAZAKHSTAN" value={m.t >= si - 10 ? ratio : ""} k={m.pop(la, 12)} pulse={m.pulse(si, 10)} w={480} />
      </svg>
    </Stage>
  );
};
export default Payoff;
