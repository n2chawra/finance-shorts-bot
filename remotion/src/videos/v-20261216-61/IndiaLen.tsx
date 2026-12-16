// "और भारत, कश्मीर से कन्याकुमारी तक, {fact2} लंबा।" The camera swings west onto India on "और", India traces and lifts on
// "भारत", a pin drops on Kashmir on "कश्मीर", the ruler draws south to a pin on Kanyakumari on "कन्याकुमारी", the camera eases
// back and the length board drops on "तक", a light runs down the ruler while the figure is said and the ruler flashes end to end on "लंबा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, countText, motion } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Starfield } from "../../flat/space";
import { Board, F, IndiaView, KANYA, KASHMIR, MoonAt, OnMap, Pin, Ruler, SAFFRON, SIDE, SKY, STATES, Tag, figOf, lerpFrame, lerpLL, camSecs, secPan } from "./props";

const IndiaLen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), pct = fig.pct ?? 0, len = fig.len ?? "";
  const au = m.at("aur", 2), bh = m.at("bharat", 8), ks = m.at("kashmir", 18), kk = m.at("kanya", 32), tk = m.at("tak", 44), la = m.at("lamba", 60);
  // from where the radius beat left the camera, an eased ~1.3 s swing west onto India
  const frame = lerpFrame(lerpFrame(F.wide, F.moon, 0.72), F.india, m.lerp([0, au + 32], [0, 1]));
  // while the figure is said, a light runs down the ruler from Kashmir to Kanyakumari and lands on "लंबा"
  const run = m.lerp([tk + 16, la], [0, 1]);
  return (
    <Stage p={p} bg={SKY} vignette={0.35}>
      <Starfield w={1080} h={1920} t={m.t} n={90} k={0.6} />
      <View cx={540 + 0.5 * secPan(m, camSecs(p.beat.params, 30))} cy={m.lerp([au, au + 32], [960, 840])} zoom={1.02 + m.wave(70, 0.012) + 0.06 * m.lerp([kk, la], [0, 1])}>
        <IndiaView frame={frame} t={m.t}>
          <g opacity={1 - 0.5 * m.lerp([au, au + 16], [0, 1])}><MoonAt ll={SIDE} pct={pct} t={m.t} /></g>
          <StateUnion names={STATES} fill={SAFFRON} lift={0.2 + 0.4 * m.lerp([bh, bh + 10], [0, 1])} trace={m.lerp([bh, bh + 24], [0, 1])} />
          <Ruler a={KASHMIR} b={KANYA} k={m.lerp([ks + 4, kk + 6], [0, 1])} glow={m.pulse(la + 2, 12)} />
          {run > 0 && run < 1 ? <OnMap at={lerpLL(KASHMIR, KANYA, run)}>{(x, y) => <g data-probe="skip"><circle cx={x} cy={y} r={34} fill="#fff4b0" opacity={0.45} /><circle cx={x} cy={y} r={18} fill="#ffffff" stroke={INK} strokeWidth={5} /></g>}</OnMap> : null}
          <OnMap at={KASHMIR}>{(x, y) => <><Pin x={x} y={y} k={m.pop(ks, 10)} hit={m.pulse(ks + 8, 8) + m.pulse(tk + 18, 8)} /><Tag x={x + 210} y={y - 40} k={m.pop(ks + 2, 10)} text="कश्मीर" /></>}</OnMap>
          <OnMap at={KANYA}>{(x, y) => <><Pin x={x} y={y} k={m.pop(kk, 10)} hit={m.pulse(kk + 8, 8) + m.pulse(la + 2, 10)} /><Tag x={x + 250} y={y - 30} k={m.pop(kk + 2, 10)} text="कन्याकुमारी" /></>}</OnMap>
        </IndiaView>
      </View>
      <Board x={540} y={250} w={600} k={m.pop(tk, 12)} label="भारत · लंबाई" value={m.t >= tk + 22 ? len : countText(len, m.lerp([tk + 2, tk + 22], [0, 1]))} bg="#b5651d" pulse={m.pulse(la + 2, 10)} hit={la} />
    </Stage>
  );
};

export default IndiaLen;
