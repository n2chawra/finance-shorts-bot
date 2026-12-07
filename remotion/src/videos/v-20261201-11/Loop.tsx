// "Canal or dry hole: which would you choose? It was never built, and that's why there's still a hole in the Sahara."
// The trench and clouds fade back to the dashed plan line, the lake drains away, two signs pop up (CANAL, DRY HOLE), a
// NEVER BUILT stamp lands on the line, and the camera pulls back up to North Africa from high, the hollow pulsing dark
// and SAHARA writing across the desert as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapRoute, useAt } from "../../flat/map";
import { HOOK_END_S, WIDE_S } from "./Hook";
import { Basin, COAST, Lake, Map, RIM, SeaWaves, Sign, along, frameOn, mix, mixLL } from "./props";

const BigStamp: React.FC<{ k: number }> = ({ k }) => {
  const xy: [number, number] = [540, 800];
  if (k <= 0) return null;
  const s = 1 + (1 - Math.min(1, k)) * 0.3;
  const x = xy[0];
  return (
    <g transform={`translate(${x} ${xy[1]}) scale(${s}) rotate(-12)`} opacity={Math.min(1, k * 2)}>
      <rect x={-300} y={-70} width={600} height={140} rx={12} fill="none" stroke="#c0392b" strokeWidth={10} />
      <text x={0} y={28} fontFamily="Poppins" fontWeight={800} fontSize={84} fill="#c0392b" textAnchor="middle">NEVER BUILT</text>
    </g>
  );
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ca = m.at("canal", 2), dr = m.at("dry", 14), ch = m.at("choose", 36), be = m.at("below", 54), ne = m.at("never", 74), bu = m.at("built", 76), st = m.at("still", 110), sa = m.at("sahara", 130);
  const up = m.lerp([bu - 2, m.end - 6], [0, 1]);
  const s = Math.exp(mix(Math.log(22000), Math.log(WIDE_S), up));
  const c = mixLL(frameOn(mixLL(along(0.3), RIM, 0.5), 22000, 200), frameOn([24, 28.5], WIDE_S, 150), up);
  void HOOK_END_S;
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map center={c} scale={s} colors={{ Egypt: { fill: "#e2bd7a", k: 0.6 } }}>
          <SeaWaves t={m.t} />
          <Basin k={1} rings={1} glow={0.5 * m.lerp([st, st + 10], [0, 1]) + 0.5 * m.pulse(st + 6, 12)} />
          <Lake k={0.5 * (1 - m.lerp([dr, dr + 26], [0, 1]))} t={m.t} />
          <g opacity={1 - up}>
            <MapRoute via={[COAST, RIM]} k={1} color="#ffffff" width={12} />
            
          </g>
          <MapLabel at={[23.5, 26.8]} text="SAHARA" size={mix(70, 96, up)} type={m.lerp([sa, sa + 18], [0, 1])} />
        </Map>
      </View>
      <g opacity={1 - m.lerp([bu, bu + 16], [0, 1])}>
        <g transform={`rotate(${4 * Math.sin(m.lerp([be, be + 20], [0, 1]) * Math.PI * 2)} 300 480)`}><Sign x={300} y={480} w={380} title="BUILD THE" value="CANAL" k={m.pop(ch)} tone="#cfe9f0" /></g>
        <g transform={`rotate(${-4 * Math.sin(m.lerp([be, be + 20], [0, 1]) * Math.PI * 2)} 640 1080)`}><Sign x={640} y={1080} w={480} title="LEAVE THE" value="DRY HOLE" k={m.pop(ch + 6)} /></g>
        <BigStamp k={m.lerp([ne, ne + 10], [0, 1])} />
      </g>
    </Stage>
  );
};
export default Loop;
