// "Further down, it becomes the border between Laos and Thailand, flowing right past Vientiane, the capital of Laos."
// The camera glides down the river; a dashed border line runs along it; Laos fills on the north bank and Thailand on
// the south; a boat drifts down the border; a pin drops on Vientiane and a capital star stamps on it as its name writes on.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Boat, Map, On, River, mix, type Frame } from "./props";

const A: Frame = { center: [101.6, 18.6], scale: 5200 };
const B: Frame = { center: [102.6, 17.9], scale: 6500 };
const VIENTIANE: [number, number] = [102.6, 17.97];

const Star: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  if (k <= 0) return null;
  const q = 1.6 - 0.6 * Math.min(1, k);
  const pts = Array.from({ length: 10 }).map((_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r;
    return `${(x + rr * Math.cos(a) * q).toFixed(1)},${(y + rr * Math.sin(a) * q).toFixed(1)}`;
  }).join(" ");
  return <polygon points={pts} fill="#f2b134" stroke="#1d1a2b" strokeWidth={4} strokeLinejoin="round" opacity={Math.min(1, k * 2)} />;
};

const Vientiane: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fu = m.at("further", 2), bo = m.at("border", 18), la = m.at("laos", 34), th = m.at("thailand", 44), fl = m.at("flowing", 56), vi = m.at("vientiane", 70), ca = m.at("capital", 86);
  const f = mix(A, B, m.lerp([fu, vi + 10], [0, 1]));
  const drift = m.lerp([fl, m.end], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(80, 0.008)}>
        <Map f={f} colors={{
          Laos: { fill: "#002868", k: m.lerp([la, la + 10], [0.15, 0.6]), flag: "Laos" },
          Thailand: { fill: "#a51931", k: m.lerp([th, th + 10], [0.15, 0.6]), flag: "Thailand" },
        }}>
          <River t={m.t} width={16} glow={m.lerp([bo, bo + 16], [0, 1])} />
          <On at={[101.66 + 0.9 * drift, 17.9 + 0.07 * drift]} draw={(x, y) => (m.t >= fl ? <Boat x={x} y={y - 6} s={70} t={m.t} /> : null)} />
          <MapPin at={VIENTIANE} k={m.pop(vi, 12)} r={30} />
          <On at={VIENTIANE} draw={(x, y) => <Star x={x} y={y - 110} r={38} k={m.pop(ca, 12)} />} />
          <MapLabel at={[102.6, 18.55]} text="VIENTIANE" size={58} k={m.pop(ca + 4, 12)} type={m.lerp([ca + 4, ca + 18], [0, 1])} />
          <MapLabel at={[101.4, 19.3]} text="LAOS" size={56} k={m.pop(la + 6, 12)} type={m.lerp([la + 6, la + 14], [0, 1])} />
          <MapLabel at={[102.4, 16.9]} text="THAILAND" size={56} k={m.pop(th + 6, 12)} type={m.lerp([th + 6, th + 16], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Vientiane;
