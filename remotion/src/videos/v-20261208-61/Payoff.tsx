// "और पुर्तगाल का वो राज? {fact2} साल चला, और ख़त्म हुआ बस {fact3} घंटे से कुछ ज़्यादा में।" The sea off Goa: a ghost
// of the Portuguese flag rises on "राज?"; a long scroll of years unrolls from Goa across the sea with its years board on
// "चला"; it shakes on "ख़त्म"; a small clock drops on "बस", spins with its hours board on "घंटे"; scissors snip the
// scroll and it falls on "ज़्यादा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { type StateFx } from "../../flat/india";
import { AT, Clock, F, GOA, MapView, OnMap, Pole, SAFF, Scissors, Scroll, YearTag, freeStates, lerpFrame } from "./props";

type Params = { fig?: { years?: string; hours?: string } };

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const rj = m.at("raj", 4), ch = m.at("chala", 24), kh = m.at("khatam", 40), bs = m.at("bas", 50), gh = m.at("ghante", 58), zy = m.at("zyada", 72);
  const frame = lerpFrame(F.sea, F.region, m.lerp([bs - 2, bs + 16], [0, 0.5]));
  const states: Record<string, StateFx> = { ...freeStates(1), [GOA]: { fill: SAFF, lift: 0.7 } };
  const shake = kh > 0 ? Math.sin((m.t - kh) * 1.7) * 10 * m.pulse(kh + 5, 12) : 0;
  const cut = m.lerp([zy + 6, zy + 30], [0, 1]);
  return (
    <Stage p={p} bg="#0f2a44" vignette={0.32}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(zy + 4, 8)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <OnMap at={AT.pole}>{(x, y) => (
            <>
              <g opacity={0.55 * m.lerp([rj, rj + 10], [0, 1]) * (1 - m.lerp([zy + 4, zy + 16], [0, 1]))}>
                <Pole x={x} y={y} t={m.t} s={0.8} flags={[{ name: "Portugal", h: 1 }]} />
              </g>
            </>
          )}</OnMap>
        </MapView>
      </View>
      <Alive x={460} y={380} hit={kh}><YearTag x={460} y={380} k={m.pop(ch + 6, 10)} value={fg?.years ?? ""} unit="साल" fill="#7a4fb0" /></Alive>
      <g transform={`translate(${shake} 0)`}>
        <Scroll x={930} y={600} k={m.lerp([ch - 4, ch + 30], [0, 1])} len={780} fall={cut} t={m.t} />
      </g>
      <Clock x={780} y={850} k={m.pop(bs, 11)} spin={m.lerp([gh, gh + 26], [0, 1])} s={0.85} />
      <Alive x={560} y={1120} hit={zy}><YearTag x={560} y={1120} k={m.pop(gh, 10)} value={fg?.hours ?? ""} unit="घंटे" /></Alive>
      <Scissors x={560} y={600} k={m.pop(zy - 6, 12)} snip={m.lerp([zy, zy + 6], [0, 1])} s={0.9} />
    </Stage>
  );
};

export default Payoff;
