// Land: "Not by land. Together they'd outsize Russia and China combined, but even the biggest alone falls short of
// Russia." Over the dimmed world map a brass balance rises on "land"; on "together" the three blocks drop onto the left
// pan one after another as slabs of land (each slab's height from the area table in params.data, summed over its
// members); on "Russia" Russia's slab drops on the right pan, China's joins it on "China", and the beam still tips to the
// three blocks, swinging and settling after each drop. On "biggest" the balance sinks away, the camera glides onto Russia
// and the gold Arabic block alone is carried over the globe and laid on Russia at true size (Drift); on "short" Russia's
// border lights all round the gold: its edges stick out everywhere. No figure is drawn.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, STROKE, Stage, View, motion } from "../../flat/kit";
import { Drift, MapLabel } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { AR, BLOCK_COL, Map, PT, SEA, SP, WORLD, block, membersOf, mixF, sumOf, type Data, type Frame } from "./props";

const RUSSIA_F: Frame = { center: [92, 60], scale: 430 };
const ARAB_HOME: [number, number] = [27, 25];
const RUSSIA_MID: [number, number] = [96, 62];

type Slab = { c: string; v: number; label: string; flag?: string; at: number };

const Pan: React.FC<{ x: number; y: number; slabs: Slab[]; unit: number; t: number; pop: (f: number) => number }> = ({ x, y, slabs, unit, t, pop }) => {
  let acc = 0;
  return (
    <g>
      <line x1={x - 160} y1={y} x2={x} y2={y - 420} stroke={INK} strokeWidth={4} />
      <line x1={x + 160} y1={y} x2={x} y2={y - 420} stroke={INK} strokeWidth={4} />
      {slabs.map((s, i) => {
        const k = pop(s.at);
        if (k <= 0) return null;
        const h = Math.max(54, s.v * unit);
        const y0 = y - acc - h;
        acc += h;
        const drop = (1 - Math.min(1, k)) * -420;
        const squash = k > 1 ? 1 - (k - 1) * 0.6 : 1;
        return (
          <g key={s.label} transform={`translate(${x} ${y0 + h + drop}) scale(${2 - squash} ${squash}) translate(${-x} ${-(y0 + h)})`}>
            <rect x={x - 150} y={y0 + 6} width={300} height={h} rx={14} fill={INK} opacity={0.25} />
            <rect x={x - 150} y={y0} width={300} height={h} rx={14} fill={s.c} stroke={INK} strokeWidth={5} />
            {s.flag ? <FlagArt name={s.flag} x={x - 136} y={y0 + h / 2 - 22} w={66} h={44} /> : null}
            <text x={s.flag ? x + 34 : x} y={y0 + h / 2 + 16} fontFamily="Poppins" fontWeight={900} fontSize={s.label.length > 8 ? 44 : 48} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={6} paintOrder="stroke">{s.label}</text>
          </g>
        );
      })}
      <path d={`M${x - 175},${y} q175,${70 + Math.sin(t / 9) * 2} 350,0 z`} fill="#c8963e" stroke={INK} strokeWidth={STROKE} />
    </g>
  );
};

const Land: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = (p.beat.params as { data?: Data }).data;
  const la = m.at("land", 21), to = m.at("together", 42), ru = m.at("russia", 73), ch = m.at("china", 84), bi = m.at("biggest", 134), sh = m.at("short", 167);
  const sp = membersOf(d, "spanish", SP), ar = membersOf(d, "arabic", AR), pt = membersOf(d, "portuguese", PT);
  const A = (n: string[]) => sumOf(d?.area, n);
  const left: Slab[] = [
    { c: BLOCK_COL.arabic!, v: A(ar), label: "ARABIC", at: to },
    { c: BLOCK_COL.spanish!, v: A(sp), label: "SPANISH", at: to + 6 },
    { c: BLOCK_COL.portuguese!, v: A(pt), label: "PORTUGUESE", at: to + 12 },
  ];
  const right: Slab[] = [
    { c: "#b9bccc", v: A(["Russia"]), label: "RUSSIA", flag: "Russia", at: ru },
    { c: "#e57373", v: A(["China"]), label: "CHINA", flag: "China", at: ch },
  ];
  const top = Math.max(1, left.reduce((a, b) => a + b.v, 0), right.reduce((a, b) => a + b.v, 0));
  const unit = 360 / top;
  const L = left.filter((s) => m.t >= s.at).reduce((a, b) => a + b.v, 0), R = right.filter((s) => m.t >= s.at).reduce((a, b) => a + b.v, 0);
  // the beam eases toward the heavier side; after each drop it swings past and settles
  const target = Math.max(-12, Math.min(12, ((L - R) / top) * 30));
  const last = [to, to + 6, to + 12, ru, ch].filter((e) => m.t >= e).pop();
  const wob = last === undefined ? 0 : Math.sin((m.t - last) / 3) * 6 * Math.exp(-(m.t - last) / 14);
  const tilt = target + wob;
  const rad = (tilt * Math.PI) / 180;
  const rise = m.lerp([la - 4, la + 12], [0, 1]);
  const away = m.lerp([bi - 14, bi + 2], [0, 1]);
  const cx = 540, cy = 560, arm = 280;
  const lx = cx - arm * Math.cos(rad), ly = cy + arm * Math.sin(rad), rx = cx + arm * Math.cos(rad), ry = cy - arm * Math.sin(rad);
  const f = mixF(WORLD, RUSSIA_F, m.lerp([bi - 14, bi + 8], [0, 1]));
  const lay = m.lerp([bi - 4, bi + 18], [0, 1]);
  const showDrift = m.t >= bi - 4;
  const colors = {
    ...block(sp, BLOCK_COL.spanish!, m.t), ...block(pt, BLOCK_COL.portuguese!, m.t),
    ...(showDrift ? {} : block(ar, BLOCK_COL.arabic!, m.t)),
    Russia: { fill: "#b9bccc", k: 1, flag: showDrift ? undefined : "Russia", trace: m.lerp([sh, sh + 16], [0, 1]), traceColor: "#ffffff", lift: 0.3 * m.pulse(ru + 4, 10) },
    China: { fill: "#e57373", k: m.lerp([ch, ch + 8], [0, 1]), lift: 0.3 * m.pulse(ch + 4, 10) },
  };
  return (
    <Stage p={p} bg={SEA} vignette={0.32}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={colors} political={0.08}>
          {showDrift ? <Drift names={ar} from={ARAB_HOME} to={RUSSIA_MID} k={lay} fill={BLOCK_COL.arabic!} edge={m.pulse(sh + 4, 12)} /> : null}
          {showDrift ? <MapLabel at={[96, 63]} text="ARABIC" size={60} k={m.lerp([bi + 12, bi + 20], [0, 1])} hit={sh} /> : null}
          {showDrift ? <MapLabel at={[70, 73]} text="RUSSIA" size={60} k={m.lerp([sh - 2, sh + 6], [0, 1])} hit={sh + 4} /> : null}
        </Map>
        <rect x={0} y={0} width={1080} height={1920} fill="#0d1b2a" opacity={0.4 * rise * (1 - away)} />
        {away < 1 ? (
          <g transform={`translate(0 ${(1 - rise) * 1500 + away * 1400})`}>
            <rect x={cx - 20} y={cy} width={40} height={560} fill="#8a6a2a" stroke={INK} strokeWidth={STROKE} />
            <rect x={cx - 160} y={cy + 540} width={320} height={46} rx={14} fill="#8a6a2a" stroke={INK} strokeWidth={STROKE} />
            <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={INK} strokeWidth={36} strokeLinecap="round" />
            <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#d9a646" strokeWidth={26} strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={30} fill="#ffd84a" stroke={INK} strokeWidth={STROKE} />
            <Pan x={lx} y={ly + 420} slabs={left} unit={unit} t={m.t} pop={(fr) => m.pop(fr, 9, 190)} />
            <Pan x={rx} y={ry + 420} slabs={right} unit={unit} t={m.t} pop={(fr) => m.pop(fr, 9, 190)} />
          </g>
        ) : null}
      </View>
    </Stage>
  );
};
export default Land;
