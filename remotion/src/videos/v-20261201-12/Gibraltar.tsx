// "But keep going. What happens at {fact3} metres? The ridge under the Strait of Gibraltar breaks the surface." The
// gauge falls again on "keep" and its board shows the new drop on "going"; the camera dives to the strait between
// Spain and Africa, the ridge shows as a dashed shape under the water, GIBRALTAR writes on, and the ridge rises out
// of the sea on "breaks", closing the strait with land on "surface".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { Gauge, Map, Planted, SILL, Shelf, Waves, frameOn, mix, type LL } from "./props";

type Params = { fig?: { depth?: string } };

const Ghost: React.FC<{ k: number }> = ({ k }) => {
  const at = useAt();
  const xy = SILL.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 3 || k <= 0) return null;
  const d = xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z";
  return <path d={d} fill="#8fc2cf" stroke="#ffffff" strokeWidth={6} strokeDasharray="16 10" opacity={Math.min(1, k)} />;
};

const Rocks: React.FC<{ k: number }> = ({ k }) => {
  const at = useAt();
  const a = at([-6.0, 35.94]), b = at([-5.5, 35.96]);
  if (!a || !b || k <= 0) return null;
  const n = 7;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = a[0] + ((b[0] - a[0]) * (i + 0.5)) / n, y = a[1] + ((b[1] - a[1]) * (i + 0.5)) / n;
        const h = (26 + (i % 3) * 12) * Math.min(1, k * 1.4 - i * 0.05);
        if (h <= 0) return null;
        return <path key={i} d={`M${x - 26},${y + 10} L${x - 6},${y - h} L${x + 4},${y - h * 0.7} L${x + 26},${y + 10} Z`} fill="#a88a5a" stroke="#1d1a2b" strokeWidth={4} strokeLinejoin="round" />;
      })}
    </g>
  );
};

const STRAIT: LL = [-5.7, 35.95];

const Gibraltar: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const ke = m.at("keep", 2), go = m.at("going", 12), ha = m.at("happens", 30), ri = m.at("ridge", 70), gi = m.at("gibraltar", 92), br = m.at("breaks", 106), su = m.at("surface", 120);
  const dive = m.lerp([ri - 4, ri + 24], [0, 1]);
  const s = Math.exp(mix(Math.log(5200), Math.log(30000), dive));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={frameOn([STRAIT[0] - 0.8 * 5200 / s, STRAIT[1]], s, 220)} scale={s} colors={{ Spain: { fill: "#e9c46a", k: 0.8 } }}>
          <Waves t={m.t} at={[[-7.5, 36.4], [-4.5, 36.2], [-6.6, 35.6], [-8.5, 35.2], [-3, 36.5]]} />
          <Ghost k={m.lerp([ri, ri + 10], [0, 1]) * (1 - m.lerp([br, br + 10], [0, 1]))} />
          <Shelf area={SILL} k={m.lerp([br, su + 8], [0, 1])} t={m.t} glow={m.pulse(su + 6, 14)} />
          <g opacity={m.pop(ha) * (1 - m.lerp([ri - 4, ri + 6], [0, 1]))}><MapLabel at={[-5.7, 36.0]} text="?" size={140} fill="#ffc43d" /></g>
          <Rocks k={m.lerp([br, su + 8], [0, 1])} />
          <MapLabel at={[-5.75, 36.25]} text="GIBRALTAR" size={mix(50, 60, dive)} type={m.lerp([gi, gi + 14], [0, 1])} />
          <Planted at={[-5.45, 36.45]} flag="Spain" k={1} t={m.t} w={110} />
        </Map>
      </View>
      <Gauge drop={mix(0.125, 0.28, m.lerp([ke, ke + 24], [0, 1]))} value={`${depth} M`} k={1} pulse={m.pulse(go + 4, 8)} t={m.t} />
    </Stage>
  );
};
export default Gibraltar;
