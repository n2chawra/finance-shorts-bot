// Frozen: "पर फ़र्क वहीं का वहीं, {gapn_ratio}, और बिल इसे {fact10} तक जमा रखता है।" The hook's two equal lenses (UP's
// and Keralam's chair with its crowd) side by side: the gap sign swings in on "फ़र्क", snaps level and thuds on "वहीं", the camera closes on
// the two lenses on "का"; UP's lens punches on "और", the bill slides under the sign on "बिल", frost creeps in over
// the sign from its edges on "इसे", a calendar with the year drops on "तक" and a block of ice grows up round it on
// "रखता": the gap is frozen in place.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Txt, View, motion, rng } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Board, F, KER, Lens, MapView, OnMap, SAND, TEAL, UP, lerpFrame, states } from "./props";

type Params = { fig?: { ratio?: string; year?: string } };

/** Frost over a w×h box at (x, y): crystals grow in from the edges as `p` goes 0 → 1, with a pale icy wash. */
const Frost: React.FC<{ x: number; y: number; w: number; h: number; p: number; seed: string; t: number }> = ({ x, y, w, h, p, seed, t }) => {
  if (p <= 0) return null;
  const R = rng(seed);
  const flakes = Array.from({ length: 26 }, () => {
    const edge = Math.floor(R() * 4), u = R(), depth = R();
    const fx = edge === 0 ? u * w : edge === 1 ? w - depth * w * 0.35 : edge === 2 ? u * w : depth * w * 0.35;
    const fy = edge === 0 ? depth * h * 0.4 : edge === 2 ? h - depth * h * 0.4 : u * h;
    return { fx, fy, depth, r: 14 + R() * 22, rot: R() * 60 };
  });
  return (
    <g transform={`translate(${x} ${y})`} data-probe="skip">
      <rect x={0} y={0} width={w} height={h} rx={28} fill="#d8f3ff" opacity={0.42 * p} />
      <rect x={0} y={0} width={w} height={h} rx={28} fill="none" stroke="#ffffff" strokeWidth={10} opacity={0.9 * p} />
      {flakes.map((f, i) => {
        const g = Math.max(0, Math.min(1, (p - f.depth * 0.6) / 0.4));
        if (g <= 0) return null;
        const tw = 0.75 + 0.25 * Math.sin(t / 5 + i);
        return (
          <g key={i} transform={`translate(${f.fx} ${f.fy}) rotate(${f.rot}) scale(${g})`} opacity={0.95}>
            {[0, 60, 120].map((a) => <line key={a} x1={-f.r} x2={f.r} y1={0} y2={0} transform={`rotate(${a})`} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" />)}
            <circle r={4} fill="#ffffff" opacity={tw} />
          </g>
        );
      })}
    </g>
  );
};

const Frozen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const fa = m.at("fro0", 0), va = m.at("fro1", 8), ka = m.at("fro2", 16), ise = m.at("fro3", 34), ra = m.at("fro4", 48), au = m.at("fro5", 26), bl = m.at("fro6", 30), v2 = m.at("fro7", 14), tk = m.at("fro8", 44);
  const swing = Math.sin(m.t / 4) * 14 * (1 - m.lerp([va, va + 8], [0, 1]));
  const ice = m.lerp([ise, ise + 24], [0, 1]);
  const block = m.lerp([ra - 2, ra + 18], [0, 1]);
  const close = m.lerp([ka, ka + 20], [0, 1]) * (1 - m.lerp([ise - 10, ise + 14], [0, 1]));
  const chill = Math.max(ice, block) * 0.6;
  return (
    <Stage p={p} bg="#0f2235" vignette={0.35}>
      <View zoom={1.03 + 0.1 * close + m.wave(66, 0.01)} cy={960 + 140 * close}>
        <MapView frame={lerpFrame(F.india, F.up, 0.1)} states={states({ lift: 0.4 }, { lift: 0.4 })} dim={0.7}>
          {/* the hook's two lenses side by side, the same size: only the crowd behind each chair differs */}
          <OnMap at={UP}>{(x, y) => (
            <Lens lx={285} ly={1080} sx={x} sy={y} r={205} k={1 + 0.08 * m.pulse(au + 3, 6)} crowd={1} n={84} t={m.t} rim={TEAL} seed="hu" label="यूपी" />
          )}</OnMap>
          <OnMap at={KER}>{(x, y) => (
            <Lens lx={795} ly={1080} sx={x} sy={y} r={205} k={1 + 0.08 * m.pulse(va + 3, 6)} crowd={1} n={56} t={m.t} rim={SAND} seed="hk" dot="#fff3df" label="केरलम" />
          )}</OnMap>
        </MapView>
        {[285, 795].map((cx) => <circle key={cx} cx={cx} cy={1080} r={205} fill="#cdefff" opacity={0.3 * chill} stroke="#ffffff" strokeWidth={8 * chill} data-probe="skip" />)}
        <g transform={`rotate(${swing} 540 420)`}>
          <Alive x={540} y={420} hit={va + 4}><Board x={540} y={420} k={m.pop(fa - 2, 10)} title="फ़र्क वहीं" value={f.ratio ?? ""} bg="#3c4a8a" hit={m.pulse(v2 + 2, 10)} /></Alive>
        </g>
        <Frost x={250} y={300} w={580} h={240} p={ice} seed="sign" t={m.t} />
        <g transform={`translate(${380 + 600 * (1 - m.lerp([bl, bl + 12], [0, 1]))} 660) rotate(${-4 + 4 * m.lerp([bl, bl + 14], [0, 1])})`} opacity={m.lerp([bl, bl + 4], [0, 1])}>
          <rect x={-150} y={-70} width={300} height={140} rx={10} fill="#f7f1e2" stroke={INK} strokeWidth={6} />
          <Txt x={0} y={6} size={56} fill={INK} weight={900}>बिल</Txt>
        </g>
        <Frost x={230} y={590} w={300} h={140} p={ice * 0.8} seed="bill" t={m.t} />
        <g transform={`translate(760 ${660 - 360 * (1 - Math.min(1, m.pop(tk, 9)))})`} opacity={m.lerp([tk - 2, tk + 4], [0, 1])}>
          <rect x={-120} y={-110} width={240} height={220} rx={18} fill="#ffffff" stroke={INK} strokeWidth={6} />
          <rect x={-120} y={-110} width={240} height={60} rx={18} fill="#3c4a8a" stroke={INK} strokeWidth={6} />
          <Txt x={0} y={36} size={66} fill={INK} weight={900}>{f.year ?? ""}</Txt>
          {/* the ice block grows up from the foot and closes over the calendar, with a glint and two cracks */}
          <g data-probe="skip">
            <rect x={-150} y={140 - 290 * block} width={300} height={290 * block} rx={26} fill="#bfe9ff" opacity={0.55} stroke="#ffffff" strokeWidth={6} />
            <path d={`M -120 ${130 - 250 * block} L -70 ${130 - 250 * block} L -110 ${130 - 160 * block}`} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={block} />
            <path d="M 60 120 L 90 70 L 70 30" fill="none" stroke="#ffffff" strokeWidth={4} opacity={block > 0.6 ? 0.8 : 0} />
          </g>
        </g>
      </View>
    </Stage>
  );
};
export default Frozen;
