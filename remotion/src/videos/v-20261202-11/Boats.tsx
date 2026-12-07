// "So cars, fuel and food ride up the Amazon on river boats for days, and people fly in." On the Amazon below Iquitos: a
// river boat at the bank takes on a car, fuel drums and banana crates on their words, then sets off up the river toward
// the city; more boats follow; a sun and a moon swing over while they sail; a plane swoops in and lands by the city.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Glow, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { AMAZON, EndMark, City, IQUITOS, Map, NANAY, On, Plane, River, RiverBoat, Trees, along, on, useXY, type LL } from "./props";

const VIEW = on([-72.98, -3.62], 16000, 200);
const DOWN: LL[] = AMAZON.slice(10, 15).reverse(); // from downstream (east) up to Iquitos

const Fleet: React.FC<{ k: number; t: number; cargo: { car: number; fuel: number; food: number }; more: number }> = ({ k, t, cargo, more }) => {
  const xy = useXY(DOWN);
  if (xy.length < 2) return null;
  const lead = along(xy, 0.18 + 0.55 * k);
  return (
    <g>
      {[0.12, 0.05].map((d, i) => {
        if (more <= i * 0.4) return null;
        const q = along(xy, Math.max(0, 0.18 + 0.55 * k - d * 1.8 - 0.06));
        return <RiverBoat key={i} x={q[0]} y={q[1] + 10} s={120} t={t + i * 13} dir={-1} color={i ? "#2f8f5a" : "#c0392b"} />;
      })}
      <RiverBoat x={lead[0]} y={lead[1] + 10} s={220} t={t} cargo={cargo} dir={-1} />
    </g>
  );
};

const Boats: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("cars", 0), fu = m.at("fuel", 10), fo = m.at("food", 18), am = m.at("rivers", 30), bo = m.at("boats", 42), da = m.at("days", 52), fl = m.at("fly", 66), en = m.at("ends", 58), vi = m.at("visitors", 62);
  const sail = m.lerp([am, m.end], [0, 1], (x) => x);
  const sky = m.lerp([da - 4, fl], [0, 1], (x) => x);
  const sunA = Math.PI * (1 - sky * 2);
  const pl = m.lerp([vi - 4, fl + 26], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.lerp([bo, m.end], [0, 0.06])} cx={540 - m.lerp([am, m.end], [0, 60])}>
        <Map f={VIEW}>
          <Trees box={[[-73.3, -3.95], [-72.55, -3.3]]} n={80} s={40} t={m.t} seed="boats" avoid={(_, y) => y > 1340} />
          <River pts={AMAZON} t={m.t} width={60} />
          <River pts={NANAY} t={m.t} width={26} />
                    <On at={IQUITOS} draw={(x, y) => (
            <g>
              <City x={x} y={y} s={130} lights={1} t={m.t} />
              <rect x={x - 230} y={y + 120} width={200} height={26} rx={8} fill="#7a7f88" stroke="#1d1a2b" strokeWidth={4} />
              <Plane x={x - 130 - 380 * (1 - pl)} y={y + 120 - 360 * Math.pow(1 - pl, 1.6)} s={110} angle={30 * (1 - pl)} />
            </g>
          )} />
          <Fleet k={sail} t={m.t} cargo={{ car: m.pop(ca, 11), fuel: m.pop(fu, 11), food: m.pop(fo, 11) }} more={m.lerp([bo, bo + 14], [0, 1])} />
          <MapLabel at={[IQUITOS[0], IQUITOS[1] - 0.2]} text="IQUITOS" size={58} />
          <MapLabel at={[-72.6, -3.78]} text="AMAZON" size={58} k={m.pop(am, 12)} type={m.lerp([am, am + 14], [0, 1])} />
        </Map>
      </View>
      <EndMark x={930 - 60} y={1180} s={70} k={m.pop(en, 10)} />
      {sky > 0 ? (
        <g>
          <Glow x={540 + 330 * Math.cos(sunA)} y={420 - 200 * Math.sin(sunA)} r={90} color="#ffd866" o={0.6} />
          <Ball x={540 + 330 * Math.cos(sunA)} y={420 - 200 * Math.sin(sunA)} r={48} fill="#f2b134" sw={4} shadow={false} />
          <Ball x={540 + 330 * Math.cos(sunA + Math.PI)} y={420 - 200 * Math.sin(sunA + Math.PI)} r={40} fill="#f4efe0" sw={4} shadow={false} />
        </g>
      ) : null}
    </Stage>
  );
};
export default Boats;
