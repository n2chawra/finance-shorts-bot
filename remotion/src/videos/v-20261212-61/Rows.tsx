// "कतार पर कतार बिछाइए, फिर भी रूस का ज़्यादातर हिस्सा ख़ाली।" Western Siberia: a row of Keralams drops in on "कतार",
// a second row on the second "कतार", rows march east on "बिछाइए", the camera rises on "फिर", Russia's whole border
// traces on "रूस" and the bare rest pulses pale on "ख़ाली".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTiles } from "../../flat/india";
import { Alive } from "../../flat/life";
import { Arctic, F, FIRST, GREEN, GREEN2, RUS, TILES, lerpFrame, nearest, KTILT } from "./props";

const Rows: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const k1 = m.at("katar", 0), k2 = m.at("katar2", 14), bi = m.at("bichhaiye", 26), ph = m.at("phir", 46), ro = m.at("roos", 54), kh = m.at("khali", 80);
  const all = TILES();
  const first = nearest(all, FIRST);
  const west = all.map((ll, i) => ({ ll, i })).filter(({ ll, i }) => ll[0] < 92 && i !== first);
  // rows by latitude band: the first row the band nearest 60N, then the next, then the rest west to east
  const band = (ll: [number, number]) => Math.abs(ll[1] - 60);
  const when = (j: number, ll: [number, number]) => (band(ll) < 2.4 ? k1 + (ll[0] - 30) * 0.35 : band(ll) < 7 ? k2 + (ll[0] - 30) * 0.3 : bi + (ll[0] - 30) * 0.25 + (j % 3));
  const pts = west.map((w) => w.ll);
  const frame = lerpFrame(lerpFrame(F.sibWide, F.west, m.lerp([0, k2], [0, 1])), F.wide, m.lerp([ph - 4, ro + 26], [0, 1]));
  const pale = m.pulse(kh + 6, 22);
  return (
    <Stage p={p} bg="#2d5b80" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Arctic frame={frame} russia={{ fill: pale > 0.2 ? "#e9eef6" : RUS, trace: m.lerp([ro, ro + 30], [0, 1]), traceColor: "#ffffff" }}>
          <StateTiles state="Kerala" tilt={KTILT} at={[all[first]!]} north fill={GREEN} />
          <Alive x={540} y={900} hit={bi + 4}><StateTiles state="Kerala" tilt={KTILT} clip="Russia" at={pts} north fill={(i) => (i % 2 ? GREEN : GREEN2)} k={(i) => m.lerp([when(i, pts[i]!), when(i, pts[i]!) + 7], [0, 1])} /></Alive>
        </Arctic>
      </View>
    </Stage>
  );
};

export default Rows;
