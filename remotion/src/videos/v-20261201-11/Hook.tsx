// Hook: "Why is there a hole in the Sahara that sinks below sea level?" North Africa from high up on the old map, a
// dark hollow in Egypt's north-west pulsing from frame 0; a ring circles it on "hole", SAHARA writes across the
// desert, the camera dives towards the hollow on "sinks" and a SEA LEVEL line runs in from the Mediterranean on "sea".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Txt, View, motion } from "../../flat/kit";
import { MapLabel, useAt } from "../../flat/map";
import { Basin, LOW, Map, MID, SeaWaves, frameOn, mix, mixLL } from "./props";

export const WIDE_S = 2400, HOOK_END_S = 5200;

const Ring: React.FC<{ k: number }> = ({ k }) => {
  const xy = useAt()(MID);
  if (!xy || k <= 0) return null;
  const r = 120;
  const len = 2 * Math.PI * r;
  return <circle cx={xy[0]} cy={xy[1]} r={r} fill="none" stroke="#e8453c" strokeWidth={12} strokeDasharray={`${len * Math.min(1, k)} ${len}`} transform={`rotate(-90 ${xy[0]} ${xy[1]})`} />;
};

const SeaLine: React.FC<{ k: number }> = ({ k }) => {
  const at = useAt();
  const a = at([22, 31.2]), b = at([33, 31.2]);
  if (!a || !b || k <= 0) return null;
  const x1 = mix(a[0], b[0], Math.min(1, k));
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={x1} y2={a[1]} stroke="#ffffff" strokeWidth={8} strokeDasharray="26 16" />
      {k > 0.6 ? <Txt x={Math.max(170, a[0] + 230)} y={a[1] - 46} size={50} fill="#ffffff" stroke="#1d1a2b">SEA LEVEL</Txt> : null}
    </g>
  );
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const wh = m.at("why", 2), ho = m.at("hole", 20), sa = m.at("sahara", 40), si = m.at("sinks", 60), se = m.at("sea", 80);
  const dive = m.lerp([si - 4, m.end], [0, 1]);
  const s = mix(WIDE_S, HOOK_END_S, dive);
  const c = mixLL(frameOn([24, 28.5], WIDE_S, 150), frameOn(MID, HOOK_END_S, 200), dive);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map center={c} scale={s} colors={{ Egypt: { fill: "#e2bd7a", k: 0.6 } }}>
          <SeaWaves t={m.t} />
          <Basin k={1} rings={mix(0.5, 1, dive)} glow={0.5 + 0.5 * m.pulse(wh + 6, 12) + 0.5 * Math.abs(m.wave(40, 0.5))} />
          <Ring k={m.lerp([ho, ho + 16], [0, 1])} />
          <MapLabel at={[23.5, 26.8]} text="SAHARA" size={mix(96, 70, dive) * (1 + 0.15 * m.pulse(sa + 6, 10))} />
          <MapLabel at={[LOW[0], 28.8]} text="EGYPT" size={52} k={m.lerp([si, si + 12], [0, 1])} />
          <SeaLine k={m.lerp([se, se + 16], [0, 1])} />
        </Map>
      </View>
    </Stage>
  );
};
export default Hook;
