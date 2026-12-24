// "If Your Country Is Too Low, It's Deleted": the low coasts at street height. Three places, one per `params.variant`:
// a Dutch polder behind its sea dike (the fields lower than the sea beside them), a coral atoll a hand above the
// lagoon, and a Greek harbour town whose temple roof stops just under the floor line. The sea climbs on the `tide`
// acts; the country's figure stands on a height post and a near miss on a measuring stick (both from `params.fig`).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion, rng } from "../../flat/kit";
import { Breaker, Seabird } from "../../flat/nature";
import { Bubbles, FlagPole, FloorLine, GapStick, HeightPost, Sky, Water, actsOf, clamp01, ease, fOf, frameOf, kAct, level, on, zoomOf, type Any, type M } from "./props";

type S = { m: M; acts: Any[]; P: Any };

const Cow: React.FC<{ x: number; y: number; t: number; flip?: boolean; wet?: boolean }> = ({ x, y, t, flip, wet }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    {[-34, -14, 18, 36].map((dx, i) => <line key={i} x1={dx} y1={-30} x2={dx + Math.sin(t / 6 + i) * 3} y2={0} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
    <ellipse cx={0} cy={-52} rx={58} ry={34} fill="#fbf4e2" stroke={INK} strokeWidth={5} />
    <ellipse cx={-14} cy={-60} rx={20} ry={14} fill={INK} /><ellipse cx={26} cy={-44} rx={14} ry={10} fill={INK} />
    <g transform={`rotate(${wet ? -18 : Math.sin(t / 14) * 8} 58 -66)`}><ellipse cx={72} cy={-70} rx={26} ry={20} fill="#fbf4e2" stroke={INK} strokeWidth={5} /><ellipse cx={90} cy={-64} rx={11} ry={9} fill="#f2a9a0" stroke={INK} strokeWidth={3} /><circle cx={70} cy={-76} r={4} fill={INK} /></g>
    <path d={`M-58,-56 q-22,${10 + Math.sin(t / 5) * 8} -12,34`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
  </g>
);

const Mill: React.FC<{ x: number; y: number; k: number; t: number; s?: number }> = ({ x, y, k, t, s = 1 }) => {
  if (k <= 0) return null;
  const e = ease(k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * e}) translate(${-x} ${-y})`}>
      <path d={`M${x - 62},${y} L${x - 34},${y - 250} L${x + 34},${y - 250} L${x + 62},${y} Z`} fill="#a9623b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${x - 40},${y - 250} L${x},${y - 300} L${x + 40},${y - 250} Z`} fill="#4a4f63" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={x - 16} y={y - 60} width={32} height={60} rx={14} fill="#5b3a24" stroke={INK} strokeWidth={5} />
      <rect x={x - 13} y={y - 190} width={26} height={30} fill="#bfe6f2" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${t * 2.4} ${x} ${y - 262})`}>
        {[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a} ${x} ${y - 262})`}><line x1={x} y1={y - 262} x2={x} y2={y - 440} stroke={INK} strokeWidth={8} /><rect x={x + 4} y={y - 440} width={44} height={130} fill="#fbf4e2" stroke={INK} strokeWidth={4} opacity={0.95} /></g>)}
      </g>
      <circle cx={x} cy={y - 262} r={12} fill="#ffd84a" stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** The Dutch polder: sea, dike, and fields that lie below the sea until it comes over the top. */
const Polder: React.FC<S> = ({ m, acts, P }) => {
  const tide = level(m, acts, 0, "tide", 36);
  const seaY = 720 - 240 * tide, DIKE = 560, FIELD = 770;
  const over = clamp01((DIKE - seaY) / 70);
  const inY = FIELD - over * (FIELD - seaY);                   // the water inside the polder once the dike is topped
  const dikeK = kAct(m, acts, "dike", 22), raft = on(m, acts, "raft");
  const cowY = (x: number) => (raft || inY < FIELD - 50 ? Math.min(FIELD, inY + 8 + Math.sin(m.t / 8 + x) * 4) : FIELD);
  const r = rng("tulips24");
  const tulips = Array.from({ length: 34 }, (_, i) => ({ x: 860 + i * 28 + r() * 10, c: ["#e8453c", "#ffd84a", "#f08bb4", "#ff9440"][i % 4]! }));
  const hut = acts.find((a) => a.do === "hut");
  const down = kAct(m, acts, "flagdown", 24);
  const spray = m.t - fOf(m, acts, "spray");
  return (
    <g>
      {/* the flat land behind: a farmhouse, a row of poplars, a church spire far off */}
      <g data-probe="skip">
        <rect x={840} y={FIELD - 150} width={1500} height={150} fill="#a9d08a" />
        {Array.from({ length: 11 }, (_, i) => <g key={i} transform={`rotate(${Math.sin(m.t / 20 + i) * 2} ${1140 + i * 78} ${FIELD - 150})`}><ellipse cx={1140 + i * 78} cy={FIELD - 250} rx={22} ry={100} fill="#4f9a55" stroke={INK} strokeWidth={4} /></g>)}
        <rect x={1840} y={FIELD - 250} width={160} height={100} fill="#f4e9cf" stroke={INK} strokeWidth={5} /><path d={`M1820,${FIELD - 250} L1920,${FIELD - 330} L2020,${FIELD - 250} Z`} fill="#c8553d" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={880} y={FIELD - 290} width={26} height={140} fill="#d9d2c0" stroke={INK} strokeWidth={4} /><path d={`M872,${FIELD - 290} L893,${FIELD - 360} L914,${FIELD - 290} Z`} fill="#5b5f6e" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={840} y={FIELD - 16} width={1500} height={12} fill="#3f8fb5" opacity={0.8} />
      </g>
      <rect x={-300} y={FIELD} width={2600} height={500} fill="#7fb35a" stroke={INK} strokeWidth={6} />
      <rect x={-300} y={FIELD + 46} width={2600} height={460} fill="#6a9c49" />
      {tulips.map((tu, i) => <g key={i} opacity={inY < FIELD - 30 ? 0.4 : 1}><line x1={tu.x} y1={FIELD} x2={tu.x} y2={FIELD - 26 - Math.sin(m.t / 9 + i) * 3} stroke="#3d7a35" strokeWidth={5} /><ellipse cx={tu.x} cy={FIELD - 32 - Math.sin(m.t / 9 + i) * 3} rx={9} ry={12} fill={tu.c} stroke={INK} strokeWidth={3} /></g>)}
      <Mill x={1090} y={FIELD} k={kAct(m, acts, "mills", 16)} t={m.t} />
      <Mill x={1500} y={FIELD - 6} k={clamp01((m.t - fOf(m, acts, "mills") - 6) / 16)} t={m.t + 20} s={0.82} />
      <HeightPost x={1740} y={FIELD} h={190} text={P.fig?.mean ?? ""} k={kAct(m, acts, "post", 12)} hit={fOf(m, acts, "post")} />
      {/* the cows, on a raft once the water is in */}
      {[920, 1290].map((x, i) => (
        <g key={x}>
          {raft && inY < FIELD - 20 ? <rect x={x - 90} y={cowY(x) - 4} width={180} height={22} rx={8} fill="#b5834a" stroke={INK} strokeWidth={5} /> : null}
          <Cow x={x} y={cowY(x)} t={m.t} flip={i === 1} wet={spray > 0 && spray < 30 && i === 0} />
        </g>
      ))}
      <Water y={inY} t={m.t} x0={690} w={1700} o={over > 0 ? 0.78 : 0} amp={over > 0 ? 8 : 0} />
      {/* the sea on the far side of the dike */}
      <Water y={seaY} t={m.t} x0={-300} w={over > 0.5 ? 2600 : 960} amp={8} />
      {/* the dike: stone blocks stacking up from the shore */}
      {dikeK > 0 ? (
        <g opacity={over > 0.6 ? 0.55 : 1}>
          <path d={`M520,${FIELD + 30} L610,${DIKE + (1 - ease(dikeK)) * 200} L780,${DIKE + (1 - ease(dikeK)) * 200} L900,${FIELD + 30} Z`} fill="#8f9a86" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={560 + (i % 5) * 60 + (i > 4 ? 26 : 0)} y={DIKE + 30 + Math.floor(i / 5) * 70 + (1 - m.pop(fOf(m, acts, "dike") + i * 2)) * -300} width={54} height={30} rx={6} fill="#a8b39c" stroke={INK} strokeWidth={4} />)}
          <path d={`M610,${DIKE} L780,${DIKE}`} stroke="#7fb35a" strokeWidth={14} strokeLinecap="round" opacity={dikeK} />
        </g>
      ) : null}
      <FlagPole x={700} y={DIKE} h={210} w={108} name={P.flag ?? "Netherlands"} k={kAct(m, acts, "flag", 18)} down={down} />
      {spray > 0 && spray < 40 ? <Breaker x={560} y={DIKE + 10} s={110} t={m.t} crash={spray / 40} color="#2f7fa8" /> : null}
      {on(m, acts, "rope") ? <FloorLine y={506} t={m.t} k={kAct(m, acts, "rope", 20)} text={P.fig?.floor} tagX={380} /> : null}
      {hut ? (() => {
        const u = (m.t - frameOf(m, hut)) / 70; if (u < 0) return null;
        const x = 260 + u * 520, tip = ease((u - 0.45) * 2.4) * 70, sink = ease((u - 0.6) * 2.5) * 150, y = seaY + sink;
        const pl = acts.find((a) => a.do === "plate");
        return (
          <g transform={`rotate(${tip + Math.sin(m.t / 7) * 4} ${x} ${y})`} opacity={1 - clamp01((u - 0.9) * 6)}>
            <rect x={x - 70} y={y - 110} width={140} height={110} fill="#c8553d" stroke={INK} strokeWidth={6} /><path d={`M${x - 86},${y - 110} L${x},${y - 176} L${x + 86},${y - 110} Z`} fill="#fbf4e2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <rect x={x - 18} y={y - 70} width={36} height={70} fill="#fbf4e2" stroke={INK} strokeWidth={5} />
            <FlagPole x={x + 60} y={y - 110} h={130} w={84} name={hut.flag ?? "Denmark"} k={1} />
            {pl && m.t >= frameOf(m, pl) ? <Tag x={x - 105} y={y - 290} w={210} h={72} text={P.fig?.[pl.fig] ?? ""} size={42} bg="#fbf4e2" k={clamp01((m.t - frameOf(m, pl)) / 8)} /> : null}
          </g>
        );
      })() : null}
      {over > 0.5 ? <Bubbles x={1090} y={FIELD - 120} t={m.t} from={0} top={inY} /> : null}
    </g>
  );
};

/** The coral atoll: a ring of sand a hand above the lagoon, three palms each flying one island country's flag. */
const Atoll: React.FC<S> = ({ m, acts, P }) => {
  const tide = level(m, acts, 0, "tide", 44);
  const seaY = 700 - 130 * tide, TOP = 650;
  const sandK = ease(kAct(m, acts, "sand", 20));
  const flags = actsOf(acts, "flag");
  const hutK = kAct(m, acts, "hut", 16), afloat = clamp01((TOP - seaY) / 40);
  return (
    <g>
      <rect x={-300} y={560} width={2600} height={8} fill="#bfe6f2" opacity={0.7} />
      <Water y={640} t={m.t * 0.6} deep="#49b3c4" amp={4} o={1} />
      <ellipse cx={980} cy={TOP + 70 + (1 - sandK) * 90} rx={690} ry={76} fill="#f3e2b3" stroke={INK} strokeWidth={6} />
      <ellipse cx={980} cy={TOP + 60 + (1 - sandK) * 90} rx={560} ry={40} fill="#fbf0cf" />
      {[720, 990, 1250].map((x, i) => {
        const k = ease(clamp01((m.t - fOf(m, acts, "palms") - i * 4) / 18)), sway = Math.sin(m.t / 16 + i) * 14;
        if (k <= 0) return null;
        const tx = x + 40 + sway, ty = TOP + 20 - 300 * k;
        const fl = flags.find((a) => a.i === i);
        return (
          <g key={x}>
            <path d={`M${x},${TOP + 20} Q${x + 10},${TOP - 120 * k} ${tx},${ty}`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d={`M${x},${TOP + 20} Q${x + 10},${TOP - 120 * k} ${tx},${ty}`} fill="none" stroke="#9a6b3c" strokeWidth={16} strokeLinecap="round" />
            {[-150, -100, -40, 30, 90, 150].map((a, j) => <path key={j} d={`M${tx},${ty} q${Math.cos((a * Math.PI) / 180) * 70},${-60 + Math.abs(a) * 0.3} ${Math.cos((a * Math.PI) / 180) * 150},${40 + Math.sin(m.t / 10 + j) * 10}`} fill="none" stroke="#2f8f4e" strokeWidth={18} strokeLinecap="round" />)}
            {fl ? <FlagPole x={x - 60} y={TOP + 24} h={250} w={120} name={fl.flag} k={clamp01((m.t - frameOf(m, fl)) / 14)} down={afloat} /> : null}
          </g>
        );
      })}
      {hutK > 0 ? (
        <g transform={`translate(${afloat * 260} ${(1 - ease(hutK)) * -300 + afloat * (seaY - TOP) + Math.sin(m.t / 8) * 5 * afloat}) rotate(${afloat * 12} 1500 ${TOP})`}>
          {[1440, 1560].map((x) => <line key={x} x1={x} y1={TOP + 30} x2={x} y2={TOP - 40} stroke={INK} strokeWidth={10} />)}
          <rect x={1410} y={TOP - 130} width={180} height={94} fill="#c99a5b" stroke={INK} strokeWidth={6} /><path d={`M1386,${TOP - 130} L1500,${TOP - 210} L1614,${TOP - 130} Z`} fill="#8a6a3a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={1478} y={TOP - 100} width={44} height={64} fill="#5b3a24" stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
      {hutK > 0 ? <g transform={`translate(${1120 + Math.sin(m.t / 10) * 60} ${TOP + 34})`}><ellipse cx={0} cy={0} rx={22} ry={14} fill="#e8453c" stroke={INK} strokeWidth={4} />{[-1, 1].map((s) => <path key={s} d={`M${s * 18},-4 q${s * 16},-18 ${s * 26},${-6 + Math.sin(m.t / 4) * 5}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />)}</g> : null}
      <HeightPost x={470} y={TOP + 50} h={150} text={P.fig?.mean ?? ""} k={kAct(m, acts, "post", 12)} hit={fOf(m, acts, "post")} />
      <Water y={seaY} t={m.t} amp={7} o={tide > 0.02 ? 0.8 : 0} />
      <Seabird x={300 + m.t * 3} y={300 + Math.sin(m.t / 12) * 30} s={44} t={m.t} />
    </g>
  );
};

/** The Greek harbour: white houses up a hill to a temple; the water climbs the steps, the floor line just clears the roof. */
const Harbour: React.FC<S> = ({ m, acts, P }) => {
  const tide = level(m, acts, 0, "tide", 44);
  const QUAY = 780, ROOF = 338, LINE = 316;
  const seaY = QUAY + 10 - (QUAY + 10 - LINE) * tide;
  const r = rng("greek24");
  const houses = Array.from({ length: 16 }, (_, i) => { const row = Math.floor(i / 4), col = i % 4; return { x: 880 + col * 150 + row * 46 + r() * 20, y: QUAY - row * 96, w: 120 + r() * 30, h: 86, i }; });
  const cat = tide > 0.85;
  return (
    <g>
      <path d={`M700,${QUAY + 20} L900,${QUAY - 20} L1100,${QUAY - 330} L1300,${ROOF + 60} L1560,${ROOF + 70} L1760,${QUAY - 200} L2200,${QUAY - 60} L2200,1300 L700,1300 Z`} fill="#c9b98f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-300} y={QUAY} width={1300} height={60} fill="#a99f8c" stroke={INK} strokeWidth={6} />
      {/* terraces and olive trees on the bare slopes */}
      <g data-probe="skip">
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${1560 + i * 20},${ROOF + 120 + i * 70} q160,-26 ${330 + i * 30},10`} fill="none" stroke={INK} strokeWidth={4} opacity={0.3} />)}
        {[[1640, ROOF + 150], [1760, ROOF + 250], [1880, ROOF + 330], [1700, ROOF + 380], [1960, ROOF + 450], [760, QUAY - 20]].map(([x, y], i) => <g key={i}><line x1={x} y1={y} x2={x} y2={y! - 40} stroke={INK} strokeWidth={8} /><ellipse cx={x} cy={y! - 62 + Math.sin(m.t / 14 + i) * 2} rx={38} ry={28} fill="#7d9a5c" stroke={INK} strokeWidth={5} /></g>)}
      </g>
      {houses.map((h) => {
        const k = m.pop(fOf(m, acts, "houses") + h.i * 2);
        return k > 0 ? (
          <g key={h.i} transform={`translate(0 ${(1 - k) * 60})`} opacity={clamp01(k * 2)}>
            <rect x={h.x} y={h.y - h.h} width={h.w} height={h.h} fill="#ffffff" stroke={INK} strokeWidth={5} /><rect x={h.x} y={h.y - h.h} width={h.w} height={12} fill="#2f6fb0" />
            <rect x={h.x + 16} y={h.y - 50} width={26} height={50} fill="#2f6fb0" stroke={INK} strokeWidth={4} /><rect x={h.x + h.w - 44} y={h.y - 60} width={24} height={26} fill="#bfe6f2" stroke={INK} strokeWidth={4} />
          </g>
        ) : null;
      })}
      {/* the temple on the hilltop: its roof is the country's own height */}
      {on(m, acts, "houses") ? (
        <g transform={`translate(0 ${(1 - m.pop(fOf(m, acts, "houses") + 20)) * 80})`}>
          <rect x={1310} y={ROOF + 146} width={250} height={20} fill="#efe6cf" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={1322 + i * 54} y={ROOF + 40} width={22} height={106} fill="#fbf4e2" stroke={INK} strokeWidth={4} />)}
          <path d={`M1296,${ROOF + 40} L1435,${ROOF} L1574,${ROOF + 40} Z`} fill="#efe6cf" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      ) : null}
      {actsOf(acts, "flag").map((a, i) => <FlagPole key={i} x={1250} y={ROOF + 166} h={220} w={114} name={a.flag ?? "Greece"} k={clamp01((m.t - frameOf(m, a)) / 16)} down={clamp01((ROOF + 60 - seaY) / 60)} />)}
      {on(m, acts, "boats") ? [330, 560].map((x, i) => {
        const y = Math.min(QUAY + 14, seaY) + Math.sin(m.t / 8 + i * 2) * 6, k = m.pop(fOf(m, acts, "boats") + i * 5);
        return (
          <g key={x} transform={`translate(${(1 - k) * -400} 0) rotate(${Math.sin(m.t / 10 + i) * 5} ${x} ${y})`}>
            <path d={`M${x - 90},${y - 20} L${x + 90},${y - 20} L${x + 60},${y + 18} L${x - 60},${y + 18} Z`} fill={i ? "#2f6fb0" : "#e8453c"} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <line x1={x} y1={y - 20} x2={x} y2={y - 150} stroke={INK} strokeWidth={6} /><path d={`M${x + 5},${y - 148} L${x + 70},${y - 40} L${x + 5},${y - 40} Z`} fill="#fbf4e2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {cat && i === 1 ? <g><ellipse cx={x - 40} cy={y - 36} rx={22} ry={15} fill="#f29a3c" stroke={INK} strokeWidth={4} /><circle cx={x - 20} cy={y - 50} r={12} fill="#f29a3c" stroke={INK} strokeWidth={4} /><path d={`M${x - 62},${y - 40} q-16,-20 -4,${-34 + Math.sin(m.t / 5) * 6}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" /></g> : null}
          </g>
        );
      }) : null}
      <Water y={seaY} t={m.t} amp={8} />
      {on(m, acts, "rope") ? <FloorLine y={LINE} t={m.t} k={kAct(m, acts, "rope", 20)} text={P.fig?.floor} tagX={420} /> : null}
      <GapStick x={1640} y1={LINE} y2={ROOF} k={kAct(m, acts, "gap", 12)} text={P.fig?.miss ?? ""} hit={fOf(m, acts, "gap")} />
      {tide > 0.6 ? <Bubbles x={1100} y={QUAY - 200} t={m.t} from={0} top={seaY} /> : null}
    </g>
  );
};

const Shore: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const acts: Any[] = P.acts ?? [];
  const z = zoomOf(m, P.camera);
  const focus = P.variant === "harbour" ? [1250, 520] : P.variant === "atoll" ? [960, 520] : [1000, 540];
  return (
    <Stage p={p} bg="#9fd8ee" vignette={0.24}>
      <View zoom={z} cx={focus[0]! + m.wave(220, 14)} cy={focus[1]! + m.wave(170, 5)}>
        <Sky t={m.t} />
        {P.variant === "atoll" ? <Atoll m={m} acts={acts} P={P} /> : P.variant === "harbour" ? <Harbour m={m} acts={acts} P={P} /> : <Polder m={m} acts={acts} P={P} />}
      </View>
    </Stage>
  );
};
export default Shore;
