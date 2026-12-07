// "The Mediterranean is cut off from the ocean, and under the hot sun, it starts to dry out, as it did once before."
// The whole sea on the map: MEDITERRANEAN writes across it, a lock gate closes on the Gibraltar ridge on "cut", the
// Atlantic's waves stop against it, a blazing sun rises on "sun", the sea pales with white salt spreading on "dry"
// and a faint old salt crust flashes on "before".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Glow, INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { MED, Map, Waves, frameOn, mix } from "./props";

const Lock: React.FC<{ k: number; ping: number }> = ({ k, ping }) => {
  const xy = useAt()([-5.7, 35.95]);
  if (!xy || k <= 0) return null;
  const q = Math.min(1, k);
  const x = xy[0], y = xy[1];
  return (
    <g>
      <rect x={x - 70} y={y - 80} width={36} height={130} fill="#c9b49a" stroke={INK} strokeWidth={5} />
      <rect x={x + 34} y={y - 80} width={36} height={130} fill="#c9b49a" stroke={INK} strokeWidth={5} />
      <rect x={x - 34} y={y - 70 + 60 * (1 - q)} width={68} height={110 * q} fill="#7a5a3a" stroke={INK} strokeWidth={5} />
      {q > 0.6 ? <g transform={`translate(${x} ${y - 130})`}>
        <path d="M-18,0 V-18 A18,18 0 0 1 18,-18 V0" fill="none" stroke={INK} strokeWidth={9} />
        <rect x={-28} y={-2} width={56} height={46} rx={8} fill="#ffc43d" stroke={INK} strokeWidth={5} />
      </g> : null}
      <circle cx={x} cy={y - 110} r={90 * ping} fill="none" stroke="#e8453c" strokeWidth={8} opacity={ping} />
    </g>
  );
};

const Salt: React.FC<{ k: number; flash: number }> = ({ k, flash }) => {
  const at = useAt();
  const xy = MED.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (xy.length < 3 || (k <= 0 && flash <= 0)) return null;
  const d = xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z";
  return (
    <g>
      <path d={d} fill="#eef0ea" opacity={0.75 * Math.min(1, k)} stroke="#ffffff" strokeWidth={6} />
      {flash > 0 ? <path d={d} fill="none" stroke="#fff3b0" strokeWidth={18} opacity={flash} /> : null}
    </g>
  );
};

const Med: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const me = m.at("mediterranean", 2), cu = m.at("cut", 24), oc = m.at("ocean", 40), su = m.at("sun", 70), dr = m.at("dry", 90), be = m.at("before", 120);
  const out = m.lerp([dr - 4, dr + 24], [0, 1]);
  const s = mix(1450, 1280, out);
  const sunY = mix(560, 330, m.lerp([su, su + 20], [0, 1]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={frameOn([8.5, 37.5], s, 160)} scale={s}>
          <Waves t={m.t} at={[[-9, 36], [-11, 38], [-10, 34], [18, 34.5], [5, 39], [27, 34]]} k={1} />
          <Salt k={m.lerp([dr, m.end], [0, 1])} flash={m.pulse(be + 6, 12)} />
          <Lock k={m.lerp([cu, cu + 12], [0, 1])} ping={m.pulse(oc + 6, 12)} />
          <MapLabel at={[11.5, 35.0]} text="MEDITERRANEAN" size={58} type={m.lerp([me, me + 18], [0, 1])} />
        </Map>
      </View>
      <g opacity={m.lerp([su - 4, su + 10], [0, 1])}>
        <Glow x={760} y={sunY} r={200} color="#ffd34d" o={0.8} />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + m.t / 60;
          return <line key={i} x1={760 + 92 * Math.cos(a)} y1={sunY + 92 * Math.sin(a)} x2={760 + 130 * Math.cos(a)} y2={sunY + 130 * Math.sin(a)} stroke="#ffb020" strokeWidth={12} strokeLinecap="round" />;
        })}
        <Ball x={760} y={sunY} r={74} fill="#ffd34d" sw={6} />
      </g>
    </Stage>
  );
};
export default Med;
