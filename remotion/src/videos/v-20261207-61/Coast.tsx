// "और ऑस्ट्रेलिया में? भारत में उससे {pc_ratio} ज़्यादा लोग हैं, और वहाँ के ज़्यादातर बस समंदर के किनारे।" The camera crosses
// to a dark Australia on "और", a few dots fall on its name, pulls back on "ज़्यादा" to India packed with dots beside it and a
// times board stamps between them, Australia's dots slide to its rim on "वहाँ", the surf shimmers on "समंदर" and the dots
// string along the south-east coast on "किनारे".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion, rng } from "../../flat/kit";
import { StateUnion } from "../../flat/india";
import { Board, COAST, DotAt, IndiaDots, NightWorld, NIGHT, OnMap, STATES, Tag, W } from "./props";

type Params = { fig?: { ratio?: string } };

const Coast: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const bh = m.at("bharat", 30), au = m.at("aus", 8), zy = m.at("zyada", 40), wh = m.at("wahan", 60), sm = m.at("samandar", 80), kn = m.at("kinare", 90);
  const back = m.lerp([bh - 4, bh + 18], [0, 1]) * (1 - m.lerp([wh, wh + 20], [0, 1]));
  const close = m.lerp([sm - 6, sm + 20], [0, 1]);
  const base = W.aus;
  const center: [number, number] = [base.center[0] + (W.both.center[0] - base.center[0]) * back + (146 - base.center[0]) * close, base.center[1] + (W.both.center[1] - base.center[1]) * back + (-31 - base.center[1]) * close];
  const scale = base.scale + (W.both.scale - base.scale) * back + (W.close.scale * 1.2 - base.scale) * close;
  const r = rng("aus");
  const inland: [number, number][] = COAST.map(() => [122 + r() * 22, -31 + r() * 12]);
  const slide = m.lerp([wh, wh + 24], [0, 1]);
  return (
    <Stage p={p} bg={NIGHT} vignette={0.45}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.04 * m.pulse(zy + 2, 8)}>
        <NightWorld t={m.t} center={center} scale={scale} aus={{ fill: "#3a2622", trace: m.lerp([0, 16], [0, 1]), outline: "#d9452f" }}>
          <StateUnion names={STATES} fill="#2f4a63" k={m.lerp([bh - 6, bh + 6], [0, 1])} />
          <IndiaDots k={m.lerp([bh, zy + 10], [0, 1])} t={m.t} n={600} seed="in2" />
          {COAST.map((c, i) => {
            const from = inland[i]!, q = slide;
            const at: [number, number] = [from[0] + (c[0] - from[0]) * q, from[1] + (c[1] - from[1]) * q];
            return <DotAt key={i} at={at} r={7 + 3 * m.pulse(kn + 4 + i, 10)} o={m.lerp([au + i, au + i + 8], [0, 1])} drop={(1 - m.lerp([au + i, au + i + 8], [0, 1])) * 60} />;
          })}
          <OnMap at={[134, -24]}>{(x, y) => <Tag x={x} y={y - 20} k={m.pop(au, 10) * (1 - close)} text="ऑस्ट्रेलिया" size={56} />}</OnMap>
          <OnMap at={[151.8, -34.2]}>{(x, y) => (
            <g opacity={close * (0.5 + 0.5 * Math.sin(m.t / 5))} data-probe="skip">
              {[0, 1, 2].map((i) => <path key={i} d={`M ${x - 40 + i * 18} ${y - 200 + i * 40} q 30 60 0 140`} fill="none" stroke="#cfeeff" strokeWidth={6} strokeLinecap="round" />)}
            </g>
          )}</OnMap>
        </NightWorld>
      </View>
      <Board x={540} y={330} k={m.pop(zy, 10) * (1 - m.lerp([sm, sm + 10], [0, 1]))} label="भारत में लोग" value={ratio} bg="#1f4f8a" w={600} pulse={m.pulse(zy + 8, 10)} />
      <Alive x={540} y={300} hit={kn}><Tag x={540} y={300} k={m.pop(sm + 4, 10)} text="समंदर का किनारा" bg="#cfeeff" size={54} /></Alive>
    </Stage>
  );
};

export default Coast;
