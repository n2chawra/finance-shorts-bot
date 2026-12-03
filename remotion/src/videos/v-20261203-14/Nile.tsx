// "Its neighbours shrink: Egypt, Libya and Algeria become thin green strips along the coast and the Nile." The countries
// round the Sahara light up; the sand pushes north over them; Egypt shrinks to its Nile valley, Libya and Algeria to
// their coasts, each with its flag; the thin green strips glow; waves lap the coast; the Nile draws in and a felucca
// sails down it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute } from "../../flat/map";
import { Biome, Felucca, Map, NILE, On, Pole, SAHARA, SAND, mix, type LL } from "./props";

const COAST_DZ: LL[] = [[-1.5, 35.3], [3, 36.6], [8.5, 36.9]];
const COAST_LY: LL[] = [[11.6, 33.0], [15.2, 32.3], [19.5, 31.2], [22.5, 32.7], [25, 31.6]];

const Nile: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ne = m.at("neighbours", 2), sh = m.at("shrink", 12), eg = m.at("egypt", 22), ly = m.at("libya", 32), al = m.at("algeria", 42), th = m.at("thin", 56), co = m.at("coast", 72), ni = m.at("nile", 84);
  const f = mix(mix({ center: [15, 14], scale: 420 }, { center: [16, 27], scale: 760 }, m.lerp([ne, sh + 10], [0, 1])), { center: [26, 27], scale: 1000 }, m.lerp([eg - 4, eg + 16], [0, 1]) - m.lerp([ly - 4, ly + 16], [0, 1]) * 0.6);
  const c = (at: number) => ({ fill: "#e9c27a", k: m.lerp([ne, ne + 10], [0, 0.6]) * (1 - m.lerp([at, at + 10], [0, 0.6])), trace: m.lerp([at, at + 14], [0, 1]) * (1 - m.lerp([at + 24, at + 34], [0, 1])) });
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f} lon0={0} political={0.25} detail="50m" colors={{ Egypt: { ...c(eg), flag: "Egypt" }, Libya: { ...c(ly), flag: "Libya" }, Algeria: { ...c(al), flag: "Algeria" } }}>
          <Biome id="nis" ring={SAHARA} color={SAND} k={1} texture="dune" t={m.t} lift={m.lerp([sh, sh + 10], [0, 0.6])} />
          <MapRoute via={NILE} k={m.lerp([eg, eg + 20], [0, 1]) } color="#4fb04a" width={16 + 6 * m.pulse(th, 12)} dash={false} />
          <MapRoute via={COAST_LY} k={m.lerp([ly, ly + 16], [0, 1])} color="#4fb04a" width={16 + 6 * m.pulse(th + 4, 12)} dash={false} />
          <MapRoute via={COAST_DZ} k={m.lerp([al, al + 16], [0, 1])} color="#4fb04a" width={16 + 6 * m.pulse(th + 8, 12)} dash={false} />
          <MapRoute via={NILE} k={m.lerp([ni, ni + 40], [0, 1])} color="#2f8fc9" width={6} dash={false} mover={(x, y) => <Felucca x={x} y={y} s={80} />} />
          <MapLabel at={[30.0, 24.5]} text="EGYPT" size={56} k={m.pop(eg, 12)} />
          <MapLabel at={[17.5, 28.5]} text="LIBYA" size={56} k={m.pop(ly, 12)} />
          <MapLabel at={[3.5, 33.0]} text="ALGERIA" size={56} k={m.pop(al, 12)} />
          <On at={[31.4, 28]} draw={(x, y) => <Pole x={x + 40} y={y} flag="Egypt" k={m.pop(eg + 2, 12)} t={m.t} s={1.1} />} />
          <On at={[33.5, 34.2]} draw={(x, y) => <g opacity={m.lerp([co, co + 8], [0, 1])} fill="none" stroke="#e8f4f2" strokeWidth={5}>
            {[0, 1, 2].map((i) => <path key={i} d={`M${x - 900 + i * 40 + ((m.t * 3) % 60)},${y + i * 18} q20,-10 40,0 t40,0 t40,0 t40,0`} />)}
          </g>} />
        </Map>
      </View>
    </Stage>
  );
};
export default Nile;
