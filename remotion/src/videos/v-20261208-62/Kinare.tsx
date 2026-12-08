// "पोलैंड भी ज़रा सा बड़ा, उसके किनारे एमपी से बाहर झाँकते हैं।" Close on Poland laid over MP: it pulses and the
// scoreboard drops with Europe's first tick on "पोलैंड"; the camera slides west on "ज़रा"; Poland flushes red over
// its edges on "किनारे"; MP's border lights white under it on "एमपी"; Europe's second tick stamps on "झाँकते".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Lift } from "../../flat/map";
import { StateTag } from "../../flat/india";
import { AT, F, Laid, MP, MP_C, MapView, PL_C, RED, Score, lerpFrame, sxAt } from "./props";

const Kinare: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pl = m.at("poland", 2), za = m.at("zara", 12), kn = m.at("kinare", 24), mp = m.at("mp", 34), jh = m.at("jhankte", 44);
  const west = { center: [F.mp.center[0] - 1.2, F.mp.center[1]] as [number, number], scale: F.mp.scale * 1.15 };
  const frame = lerpFrame(lerpFrame(F.mp, west, m.lerp([za, za + 16], [0, 1])), F.mp, m.lerp([jh, jh + 16], [0, 1]));
  const red = m.lerp([kn, kn + 24], [0, 1]);
  return (
    <Stage p={p} bg="#163049" vignette={0.3}>
      <View zoom={1.03 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={{ [MP]: { fill: MP_C, lift: 0.5, trace: m.lerp([mp, mp + 20], [0, 1]), traceColor: "#ffffff" } }}>
          <Laid name="Poland" to={AT.mp} fill={PL_C} o={0.85} flagK={0.8} up={12 * m.pulse(pl + 4, 8)} />
          {red > 0 ? (
            <g opacity={0.5 * red}><Lift name="Poland" to={AT.mp} k={1} fill={RED} sx={sxAt(AT.mp[1])} /></g>
          ) : null}
          <StateTag state={MP} at={AT.mp} k={1} size={50} dy={-30} bg={MP_C} />
        </MapView>
      </View>
      <g opacity={red}><rect x={0} y={0} width={1080} height={1920} fill={RED} opacity={0.06 * m.pulse(kn + 10, 12)} /></g>
      <Alive x={540} y={1180} hit={jh}><Score x={540} y={1180} k={m.pop(pl, 11)} eu={m.t >= jh ? 2 : 1} in_={0} hitEu={m.pulse(pl + 6, 8) + m.pulse(jh + 4, 8)} /></Alive>
    </Stage>
  );
};

export default Kinare;
