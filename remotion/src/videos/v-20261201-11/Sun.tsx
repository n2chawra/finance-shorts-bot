// "Here's the clever part: the desert sun dries the lake as fast as it fills, so it settles at {fact6} metres below
// the sea and the water never stops flowing." The light turns hot gold, a blazing sun rises over the lake, steam curls
// off it while water keeps pouring in, the lake's level line stops on its depth sign, the inflow arrow pulses and the
// turbines keep spinning.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Glow, INK, Stage, View, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { Basin, COAST, LOW, Lake, MID, Map, RIM, SeaWaves, Sign, Turbine, WATER, along, frameOn, mix, mixLL } from "./props";

type Params = { fig?: { level?: string } };

const Steam: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const xy = useAt()(LOW);
  if (!xy || k <= 0) return null;
  return (
    <g opacity={Math.min(1, k) * 0.85}>
      {[-180, -60, 60, 180].map((dx, i) => {
        const q = ((t / 40 + i * 0.27) % 1);
        const y = xy[1] - 20 - q * 200;
        return <path key={i} d={`M${xy[0] + dx},${y + 60} q-24,-30 0,-60 q24,-30 0,-60`} fill="none" stroke="#ffffff" strokeWidth={10} strokeLinecap="round" opacity={1 - q} />;
      })}
    </g>
  );
};

const Inflow: React.FC<{ t: number; pulse: number }> = ({ t, pulse }) => {
  const at = useAt();
  const a = at(COAST), b = at(RIM);
  if (!a || !b) return null;
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={46} strokeLinecap="round" />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={WATER} strokeWidth={30 + 10 * pulse} strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => {
        const q = (t / 26 + i / 4) % 1;
        return <circle key={i} cx={mix(a[0], b[0], q)} cy={mix(a[1], b[1], q)} r={7} fill="#f4fbfb" />;
      })}
    </g>
  );
};

const Sun: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const level = (p.beat.params as Params).fig?.level ?? "";
  const cl = m.at("clever", 6), su = m.at("sun", 26), dr = m.at("dries", 40), fi = m.at("fills", 70), se = m.at("settles", 96), me = m.at("metres", 120), ne = m.at("never", 150), fl = m.at("flowing", 170);
  const close = m.lerp([se - 4, se + 20], [0, 1]) * (1 - m.lerp([fl - 6, fl + 20], [0, 1]));
  const s = mix(14000, 17000, close);
  const hot = m.lerp([cl, cl + 16], [0, 1]);
  const sunY = mix(520, 260, m.lerp([su, su + 24], [0, 1]));
  return (
    <Stage p={p} bg={hot > 0.5 ? "#d9a35a" : "#5f9fae"} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)}>
        <Map center={frameOn(mixLL(MID, RIM, 0.35), s, 200)} scale={s} colors={{ Egypt: { fill: "#e2bd7a", k: 1 } }}>
          <SeaWaves t={m.t} />
          <Basin k={1} rings={1} />
          <Lake k={0.55 + 0.25 * m.lerp([0, se], [0, 1])} t={m.t} />
          <Inflow t={m.t} pulse={m.pulse(ne + 6, 12) + m.pulse(fi + 6, 12)} />
          <Steam t={m.t} k={m.lerp([dr, dr + 14], [0, 1])} />
          <SunTurbines t={m.t} lit={m.pulse(fl + 8, 14)} />
        </Map>
      </View>
      <rect x={0} y={0} width={1080} height={1920} fill="#ffb347" opacity={0.18 * hot} style={{ mixBlendMode: "multiply" }} />
      <g opacity={m.lerp([su - 4, su + 10], [0, 1])}>
        <Glow x={760} y={sunY} r={200} color="#ffd34d" o={0.8} />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2 + m.t / 60;
          return <line key={i} x1={760 + 92 * Math.cos(a)} y1={sunY + 92 * Math.sin(a)} x2={760 + 130 * Math.cos(a)} y2={sunY + 130 * Math.sin(a)} stroke="#ffb020" strokeWidth={12} strokeLinecap="round" />;
        })}
        <Ball x={760} y={sunY} r={74} fill="#ffd34d" sw={6} />
      </g>
      <Sign x={540} y={1200} w={600} title="LAKE: BELOW THE SEA" value={`${level} M`} k={m.lerp([se - 2, se + 12], [0, 1])} pulse={m.pulse(me + 6, 8)} />
    </Stage>
  );
};

const SunTurbines: React.FC<{ t: number; lit: number }> = ({ t, lit }) => {
  const at = useAt();
  const p1 = at(along(0.3)), p2 = at(along(0.68));
  if (!p1 || !p2) return null;
  return (
    <g>
      <Turbine x={p1[0] - 80} y={p1[1] + 10} s={90} spin={t * 9} k={1} lit={lit} />
      <Turbine x={p2[0] + 80} y={p2[1] + 10} s={90} spin={t * 9} k={1} lit={lit} />
    </g>
  );
};
export default Sun;
