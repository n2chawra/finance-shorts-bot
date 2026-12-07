// "It's Egypt's Qattara Depression, and its floor sits {fact1} metres below the sea." Egypt traces with its flag,
// QATTARA DEPRESSION writes on the hollow and a pin drops, a depth pole plunges to the floor and its sign counts down
// to the figure, the SEA LEVEL mark at its top flashing far above the floor.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, Limb, SourceLine, Stage, Txt, View, motion } from "../../flat/kit";
import { MapLabel, MapPin, useAt } from "../../flat/map";
import { HOOK_END_S } from "./Hook";
import { Basin, LOW, MID, Map, SeaWaves, Sign, frameOn, mix } from "./props";

type Params = { fig?: { depth?: string } };

const Pole: React.FC<{ k: number; flash: number }> = ({ k, flash }) => {
  const xy = useAt()(LOW);
  if (!xy || k <= 0) return null;
  const top = xy[1] - 330, h = 330 * Math.min(1, k);
  return (
    <g>
      <Limb a={[xy[0], top]} b={[xy[0], top + h]} w={16} color="#f4e6c4" sw={4} />
      {[0.25, 0.5, 0.75].map((q) => (q * 330 < h ? <line key={q} x1={xy[0] - 14} x2={xy[0] + 14} y1={top + q * 330} y2={top + q * 330} stroke={INK} strokeWidth={4} /> : null))}
      <Block x={xy[0] - 110} y={top - 26} w={220} h={18} fill={flash > 0 ? "#fff3b0" : "#e8453c"} r={6} shadow={false} />
      <Txt x={xy[0]} y={top - 62} size={46} fill="#ffffff" stroke={INK}>SEA LEVEL</Txt>
    </g>
  );
};

const Floor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const depth = (p.beat.params as Params).fig?.depth ?? "";
  const eg = m.at("egypt's", 2), qa = m.at("qattara", 16), fl = m.at("floor", 40), me = m.at("metres", 60), be = m.at("below", 76);
  const push = m.lerp([fl - 4, fl + 22], [0, 1]);
  const s = mix(HOOK_END_S, 9500, push) + 300 * m.lerp([fl, m.end], [0, 1]);
  return (
    <>
      <Stage p={p} bg="#5f9fae" vignette={0.35}>
        <View zoom={1.0 + m.wave(80, 0.008)}>
          <Map center={frameOn(MID, s, 220)} scale={s} colors={{ Egypt: { fill: "#e2bd7a", ...(push < 0.25 ? { flag: "Egypt" } : {}), k: 1, trace: m.lerp([eg, eg + 28], [0, 1]) } }}>
            <SeaWaves t={m.t} />
            <Basin k={1} rings={1} glow={0.3} />
            <MapPin at={MID} k={m.pop(qa)} r={30} />
            <MapLabel at={[MID[0], 30.75]} text="QATTARA DEPRESSION" size={52} type={m.lerp([qa, qa + 18], [0, 1])} />
            <Pole k={m.lerp([fl, fl + 14], [0, 1])} flash={m.pulse(be + 4, 10)} />
          </Map>
        </View>
        <Sign x={540} y={1180} w={560} title="BELOW THE SEA" value={`${depth} M`} k={m.lerp([fl + 4, fl + 18], [0, 1])} pulse={m.pulse(me + 4, 8) + m.pulse(be + 4, 8)} />
      </Stage>
      <SourceLine p={p} />
    </>
  );
};
export default Floor;
