// "Alaska or Britain: which land bridge would you cross first? Tell me below. Either way, you could walk from Russia
// to Alaska." Back on the Bering land bridge: an ALASKA sign and a BRITAIN sign stand on the bridge, its new coast
// glows, a walker steps on, the signs wobble then fade, the walker sets off from the Russian shore and on "Russia" the
// sea fills back over the bridge as the camera returns to the first frame's framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { BER, RU_SHORE, S0 } from "./Hook";
import { BERING, Map, Planted, Shelf, Walker, Waves, frameOn, mix } from "./props";
import { Sign } from "./sign";

const Stepper: React.FC<{ go: number; t: number; k: number }> = ({ go, t, k }) => {
  const at = useAt();
  const a = at(RU_SHORE), b = at(BER);
  if (!a || !b || k <= 0) return null;
  return <Walker x={mix(a[0], mix(a[0], b[0], 0.45), go)} y={a[1]} s={240} t={t} walking={go > 0 && go < 1} />;
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const al = m.at("alaska", 2), br = m.at("britain", 20), bi = m.at("bridge", 40), cr = m.at("cross", 54), be = m.at("below", 80), ei = m.at("either", 96), wa = m.at("walk", 116), ru = m.at("russia", 130);
  const back = m.lerp([ru - 10, m.end], [0, 1]);
  const s = mix(2300, S0, back);
  const wob = 4 * Math.sin(m.lerp([be, be + 20], [0, 1]) * Math.PI * 2);
  const fade = 1 - m.lerp([ei, ei + 12], [0, 1]);
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.02 + m.wave(90, 0.01)}>
        <Map center={frameOn(BER, s, 220)} scale={s} lon0={180}
          colors={{ Russia: { fill: "#d9a77a", k: 0.8 }, "United States of America": { fill: "#9fb8d6", k: 0.8 } }}>
          <Waves t={m.t} at={[[-169, 64.6], [-168.4, 66.4], [-170.5, 63.5], [-167, 65.2]]} k={back} />
          <Shelf area={BERING} k={1 - back} t={m.t} glow={m.pulse(bi + 6, 14)} />
          <Planted at={[-179, 67.8]} flag="Russia" k={1} t={m.t} w={110} />
          <Planted at={[-162.5, 65.0]} flag="United States of America" k={1} t={m.t} w={130} />
          <Stepper k={m.lerp([cr, cr + 8], [0, 1])} go={m.t < wa ? m.lerp([cr, cr + 30], [0, 0.3]) * (1 - m.lerp([ei, ei + 10], [0, 1])) : 0} t={m.t} />
        </Map>
      </View>
      <g opacity={fade}>
        <g transform={`rotate(${wob} 330 520)`}><Sign x={330} y={520} w={420} title="CROSS TO" value="ALASKA" k={m.pop(al)} tone="#dbe6f3" /></g>
        <g transform={`rotate(${-wob} 700 1060)`}><Sign x={700} y={1060} w={420} title="CROSS TO" value="BRITAIN" k={m.pop(br)} /></g>
      </g>
    </Stage>
  );
};
export default Loop;
