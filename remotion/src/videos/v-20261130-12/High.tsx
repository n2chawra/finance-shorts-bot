// "Its top stood {fact5} metres above the waves, and soon plants and seabirds began to arrive on the bare rock." The
// island seen from above rises as stacked contour rings to its summit; a summit pin drops on the top and the height
// sign shows the figure; waves break round its foot; green plants sprout on the slopes; seabirds fly in and land.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Stage, View, motion } from "../../flat/kit";
import { MapPin } from "../../flat/map";
import { Bird, Map, On, SURTSEY, Scenery, Sign, Waves, blob } from "./props";

type Params = { fig?: { height?: string } };
const SUMMIT: [number, number] = [-20.607, 63.3045];

const High: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const height = (p.beat.params as Params).fig?.height ?? "";
  const to = m.at("top", 4), st = m.at("stood", 12), ab = m.at("above", 30), wa = m.at("waves", 40), pl = m.at("plants", 60), se = m.at("seabirds", 72), ar = m.at("arrive", 84), ba = m.at("bare", 96);
  const rise = m.lerp([to, st + 14], [0, 1]);
  const SHADES = ["#2e2a30", "#3a3438", "#4a4248", "#5c5458", "#6e6668"];
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.04 + m.lerp([ab - 2, ab + 14], [0, 0.1]) + m.wave(70, 0.008)} cx={540 + m.lerp([ba, ba + 30], [0, 50])}>
        <Map f={{ center: [-20.62, 63.315], scale: 75000 }}>
          <Scenery t={m.t} label={0} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Waves x={x} y={y + 280} t={m.t} n={6} big={1 + 0.4 * m.pulse(wa + 4, 10)} />
              <path d={blob(x, y, 270, 1.3)} fill="none" stroke="#eaf6f8" strokeWidth={14} opacity={0.6 + 0.3 * m.pulse(wa + 4, 10)} />
              {SHADES.map((c, i) => {
                const r = 250 * (1 - i * 0.18), lift = i * 26 * rise;
                return <path key={i} d={blob(x - i * 4, y - lift, r, 1.3 + i * 0.4)} fill={c} stroke="#1d1a2b" strokeWidth={5} opacity={i === 0 ? 1 : rise} />;
              })}
              {m.t >= pl ? [[-150, 40], [-90, -80], [110, -30], [150, 60], [-20, 120]].map(([dx, dy], i) => (
                <Ball key={i} x={x + dx!} y={y + dy!} r={20 * Math.min(1, m.pop(pl + i * 3, 12))} fill="#5aa35a" sw={3} shadow={false} />
              )) : null}
              {[0, 1, 2].map((i) => {
                const k = m.lerp([se + i * 4, se + i * 4 + 30], [0, 1]);
                return k > 0 ? <Bird key={i} x={x + 520 - 520 * k + i * 70} y={y - 420 + 300 * k - i * 50 + m.lerp([ar, ar + 12], [0, 120 + i * 30])} s={32} flap={m.t / 2 + i} /> : null;
              })}
            </g>
          )} />
          <MapPin at={SUMMIT} k={m.pop(st, 12)} color="#f2b134" r={34} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Sign x={560} y={430} label="METRES HIGH" value={height} k={m.pop(st - 2, 12)} w={400} /></svg>
    </Stage>
  );
};
export default High;
