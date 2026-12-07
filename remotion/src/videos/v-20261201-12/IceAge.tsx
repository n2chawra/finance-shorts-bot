// "That really happened. In the last ice age, the sea stood {fact4} metres lower, and people crossed here on foot."
// The land bridge stays; a TRUE stamp lands on it, ice sheets spread white over Canada to the east, the gauge drops to
// the ice-age level with its board, then the camera goes close as a small group of people sets off from the Russian
// side and walks across the bridge, footprints trailing behind.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { BER, RU_SHORE, US_SHORE } from "./Hook";
import { BERING, Gauge, Map, Planted, Shelf, Walker, frameOn, mix, mixLL, type LL } from "./props";

type Params = { fig?: { depth?: string } };

const ICE: LL[] = [[-141, 60], [-139, 69.5], [-128, 70.5], [-112, 72], [-112, 56], [-124, 54], [-133, 57]];

const Ice: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const at = useAt();
  const xy = ICE.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 3 || k <= 0) return null;
  const ox = xy[0]![0];
  const pts = xy.map((p) => [mix(ox + 400, p[0], Math.min(1, k)), p[1]] as [number, number]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z";
  return <path d={d} fill="#f6fbff" stroke="#9fc3d8" strokeWidth={8} strokeLinejoin="round" opacity={0.92 + 0.04 * Math.sin(t / 20)} />;
};

const Crossing: React.FC<{ go: number; t: number; k: number }> = ({ go, t, k }) => {
  const at = useAt();
  const a = at(mixLL(RU_SHORE, [-172.5, 65.2], 0.5)), b = at(mixLL(US_SHORE, [-165.8, 65.2], 0.5));
  if (!a || !b || k <= 0) return null;
  const q = Math.min(1, go);
  const lead = [mix(a[0], b[0], q), mix(a[1], b[1], q)];
  return (
    <g opacity={Math.min(1, k * 2)}>
      {q > 0 ? Array.from({ length: Math.floor(q * 14) }, (_, i) => {
        const f = i / 14;
        return <ellipse key={i} cx={mix(a[0], b[0], f) + (i % 2 ? 8 : -8)} cy={mix(a[1], b[1], f) + 6} rx={7} ry={4} fill="#8a6a3a" opacity={0.7} />;
      }) : null}
      {[0, 1, 2, 3].map((i) => (
        <Walker key={i} x={lead[0]! - i * 58} y={lead[1]! + (i % 2) * 14} s={i === 0 ? 120 : 100} t={t + i * 7} walking={q > 0 && q < 1} color={["#8a4b2a", "#5b6e3a", "#7a3b5a", "#3b5a7a"][i]} />
      ))}
    </g>
  );
};

const Stamp: React.FC<{ k: number }> = ({ k }) => {
  const xy = useAt()(BER);
  if (!xy || k <= 0) return null;
  const s = 1 + (1 - Math.min(1, k)) * 0.4;
  return (
    <g transform={`translate(${xy[0]} ${xy[1] - 160}) scale(${s}) rotate(-8)`} opacity={Math.min(1, k * 2)}>
      <rect x={-150} y={-55} width={300} height={110} rx={12} fill="#ffffff" fillOpacity={0.8} stroke="#2e8b57" strokeWidth={10} />
      <text x={0} y={22} fontFamily="Poppins" fontWeight={800} fontSize={70} fill="#2e8b57" textAnchor="middle">TRUE</text>
    </g>
  );
};

const IceAge: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const re = m.at("really", 6), ic = m.at("ice", 36), st = m.at("stood", 54), lo = m.at("lower", 80), pe = m.at("people", 100), cr = m.at("crossed", 112), fo = m.at("foot", 130), am = m.at("america", 150);
  const close = m.lerp([pe - 4, pe + 20], [0, 1]);
  const s = mix(2300, 3200, close);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={frameOn(mixLL([BER[0] - 2.5, BER[1]], [BER[0] - 1.5, BER[1]], close), s, 220)} scale={s} lon0={180}
          colors={{ Russia: { fill: "#d9a77a", k: 0.8 }, "United States of America": { fill: "#9fb8d6", k: 0.8 } }}>
          <Shelf area={BERING} k={1} t={m.t} />
          <Ice k={m.lerp([ic, ic + 24], [0, 1])} t={m.t} />
          <Planted at={[-175.8, 67.3]} flag="Russia" k={1} t={m.t} w={110} />
          <Planted at={[-162.5, 65.0]} flag="United States of America" k={1} t={m.t} w={110} />
          <g opacity={1 - m.lerp([pe - 6, pe + 6], [0, 1])}><Stamp k={m.lerp([re, re + 10], [0, 1])} /></g>
          <MapLabel at={[-156, 68.6]} text="AMERICA" size={56} k={m.lerp([am, am + 10], [0, 1])} />
          <Crossing k={m.lerp([pe, pe + 8], [0, 1])} go={m.lerp([cr, am + 4], [0, 1])} t={m.t + 2 * m.pulse(fo, 10)} />
        </Map>
      </View>
      <Gauge drop={mix(0.09, 0.125, m.lerp([st, st + 20], [0, 1]))} value={`${depth} M`} k={1} pulse={m.pulse(lo + 4, 8)} t={m.t} />
    </Stage>
  );
};
export default IceAge;
