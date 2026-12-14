// "बँटवारा सूखे मौसम का है, जनवरी से मई तक, जब गंगा में पानी सबसे कम होता है।" The camera rises from the barrage along the
// river to the whole Ganga from the Himalaya on "बँटवारा"; a hard sun comes up and the plains along the river dry to brown
// and crack on "सूखे"; the month strip drops on "जनवरी" and lights tile by tile to "मई"; a bright surge runs down the Ganga
// from the mountains to Farakka on "गंगा" while the camera follows it down toward the barrage, and the river thins and
// pales on "कम".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion, rng } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Barrage, F, FARAKKA, FOAM, GANGA, MapView, Months, OnMap, Pill, River, lerpFrame } from "./props";

const CRACKS = (() => { const r = rng("cracks"); return Array.from({ length: 30 }, () => [79.2 + r() * 8.4, 24.8 + r() * 2.4] as [number, number]); })();

const Season: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bt = m.at("batwara", 9), su = m.at("sukhe", 26), ja = m.at("january", 75), ma = m.at("may", 93), ga = m.at("ganga", 124), ka = m.at("kam", 171);
  const frame = lerpFrame(lerpFrame({ center: [87.6, 25.0], scale: 11000 }, F.wide, m.lerp([bt - 4, bt + 40], [0, 1])),
    { center: [86.2, 25.5], scale: 6600 }, m.lerp([ga - 4, ga + 44], [0, 1]));
  const dry = m.lerp([su, su + 26], [0, 1]);
  const thin = m.lerp([ka - 4, ka + 20], [0, 1]);
  const sunK = m.pop(su - 2, 14);
  return (
    <Stage p={p} bg="#2a3a4c" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <MapView frame={frame} flagK={1}>
          <River via={GANGA} w={110} color="#b98b4b" t={m.t} flow={0} o={dry * (0.45 + 0.08 * Math.sin(m.t / 4))} />
          {CRACKS.map((c, i) => (
            <OnMap key={i} at={c}>{(x, y) => {
              const g = m.lerp([su + 4 + (i % 6) * 3, su + 18 + (i % 6) * 3], [0, 1]);
              return g > 0 ? <path d={`M ${x - 30} ${y} l 16 -12 l 14 14 l 20 -9 M ${x} ${y - 3} l 6 20 M ${x + 20} ${y - 6} l 10 -14`} stroke="#6e4f24" strokeWidth={5} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${g} 1`} opacity={0.85} data-probe="skip" /> : null;
            }}</OnMap>
          ))}
          <River via={GANGA} w={18 - 11 * thin} color={thin > 0.5 ? "#8fc3e6" : undefined} t={m.t} flow={1 - 0.6 * thin} />
          <River via={GANGA} k={m.lerp([ga - 2, ga + 30], [0, 1])} w={10} color={FOAM} t={m.t} flow={0} o={1 - m.lerp([ga + 30, ga + 44], [0, 1])} />
          <OnMap at={FARAKKA}>{(x, y) => (
            <g>
              <Alive x={x} y={y} hit={ga + 30}><Barrage x={x} y={y} t={m.t} s={0.45} /></Alive>
              <Pill x={x - 150} y={y + 90} k={m.pop(bt + 30, 10)} text="फरक्का" size={48} />
            </g>
          )}</OnMap>
        </MapView>
      </View>
      {sunK > 0 ? (
        <Alive x={190} y={560} k={sunK} hit={ka} idle={0.6}>
          <g transform={`translate(190 560) rotate(${m.t * 0.8})`} data-probe="skip">
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-7} y={-125} width={14} height={40} rx={7} fill="#ffb238" transform={`rotate(${i * 30})`} />)}
          </g>
          <circle cx={190} cy={560} r={74} fill="#ffcf3d" stroke={INK} strokeWidth={6} />
        </Alive>
      ) : null}
      <Alive x={540} y={310} hit={ma}><Months x={540} y={250} k={m.pop(ja - 4, 10)} lit={(i) => m.lerp([ja + i * ((ma - ja) / 4), ja + i * ((ma - ja) / 4) + 8], [0, 1])} /></Alive>
    </Stage>
  );
};

export default Season;
