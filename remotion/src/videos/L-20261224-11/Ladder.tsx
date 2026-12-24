// "If Your Country Is Too Low, It's Deleted": the height ladder. A sea cliff marked like a giant ruler; each country
// is a rock tower standing as high as its mean elevation (the Factbook table, `params.data`, drawn to the ruler's
// scale); the floor is the water, climbing the ruler to each round's value (`rise` acts, Python's numbers) with a red
// floor line riding it. A tower the water passes goes under: its flag slides down, it cries, bubbles rise, and it
// stays as a ghost below the surface. The survivor waits cloaked above the clouds until the end.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, Tag, Txt, View, motion, shade } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { ShapeFace, type Mood } from "../../flat/faces";
import { RoundSign } from "../../flat/eliminate";
import { Breaker, Rain, Seabird } from "../../flat/nature";
import { Bubbles, Cloud, FlagPole, FloorLine, Sky, Water, actsOf, clamp01, ease, fOf, frameOf, kAct, level, on, short, type Any, type M } from "./props";

const BASE = 900, TALL = 600;     // the ruler's foot and how many pixels its span takes
const X0 = 430, X1 = 1790;        // the row of towers
const STONE = ["#b7a48a", "#a8977f", "#c2b196", "#9f8f7a"];

/** The ruler's window in metres at this frame: the beat's opening span, then each `span` act eased in. */
function spanAt(m: M, P: Any, acts: Any[]): [number, number] {
  let [lo, hi] = [Number(P.span?.[0]?.lo ?? 0), Number(P.span?.[0]?.hi ?? 1000)];
  for (const a of actsOf(acts, "span")) {
    const k = ease((m.t - frameOf(m, a)) / 30);
    lo += (a.lo - lo) * k; hi += (a.hi - hi) * k;
  }
  return [lo, hi];
}

const Tower: React.FC<{
  x: number; top: number; name: string; i: number; t: number; k: number; under: number; mood: Mood; text?: string; spot: number; hush: number; splash: number;
}> = ({ x, top, name, i, t, k, under, mood, text, spot, hush, splash }) => {
  if (k <= 0) return null;
  const y = BASE + 200 - (BASE + 200 - top) * ease(k);          // it rises out of the sea to its height
  const hop = spot > 0 ? -16 * Math.sin(Math.min(1, spot / 10) * Math.PI) : 0;
  const sq = 1 - 0.04 * hush * Math.sin(t / 3);
  const tint = under > 0 ? shade("#6f9fb8", -0.1) : STONE[i % STONE.length]!;
  return (
    <g transform={`translate(0 ${hop})`} opacity={under > 0 ? 0.55 + 0.45 * (1 - under) : 1}>
      <g transform={`translate(${x} ${y}) scale(1 ${sq}) translate(${-x} ${-y})`}>
        <path d={`M${x - 62},${BASE + 260} L${x - 52},${y + 26} L${x - 44},${y} L${x + 44},${y} L${x + 54},${y + 30} L${x + 62},${BASE + 260} Z`} fill={tint} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M${x + 14},${y} L${x + 44},${y} L${x + 54},${y + 30} L${x + 62},${BASE + 260} L${x + 22},${BASE + 260} Z`} fill={INK} opacity={0.13} />
        {[0.2, 0.45, 0.7].map((u, j) => <line key={j} x1={x - 40 + j * 9} y1={y + 60 + u * 300} x2={x - 8 + j * 14} y2={y + 66 + u * 300} stroke={INK} strokeWidth={3} opacity={0.3} />)}
        <rect x={x - 30} y={y - 34} width={50} height={34} fill="#f4e9cf" stroke={INK} strokeWidth={5} />
        <path d={`M${x - 38},${y - 34} L${x - 5},${y - 62} L${x + 28},${y - 34} Z`} fill="#c8553d" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <FlagPole x={x + 30} y={y} h={118} w={78} name={name} k={k} down={under} />
        <ShapeFace x={x - 2} y={y + 62} s={40} mood={mood} seed={`tw${name}`} />
      </g>
      {under < 0.5 ? <Txt x={x} y={y - 150} size={32} fill="#ffffff" stroke={INK}>{short(name)}</Txt> : null}
      {text && spot > 0 ? <Tag x={x - 105} y={y - 250} w={210} h={68} text={text} size={40} bg="#fbf4e2" k={clamp01(spot / 8)} /> : null}
      {splash > 0 && splash < 40 ? <ellipse cx={x} cy={y + 20} rx={40 + splash * 3} ry={10 + splash * 0.6} fill="none" stroke="#ffffff" strokeWidth={6} opacity={1 - splash / 40} /> : null}
    </g>
  );
};

const Ladder: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const acts: Any[] = P.acts ?? [];
  const values: Record<string, number> = P.data?.values ?? {};
  const texts: Record<string, string> = P.data?.text ?? {};
  const cols: string[] = P.cols ?? [];
  const [lo, hi] = spanAt(m, P, acts);
  const Y = (v: number) => BASE - ((v - lo) / Math.max(1, hi - lo)) * TALL;
  const floor = level(m, acts, Number(P.floor0) || 0);
  const wy = Math.min(BASE + 40, Y(floor));
  const all = (a: Any): string[] => (a.names === "all" ? cols : Array.isArray(a.names) ? a.names : a.name ? [a.name] : []);
  const shownAt = (n: string): number => (P.hidden ? Math.min(...actsOf(acts, "show").filter((a) => all(a).includes(n)).map((a) => frameOf(m, a) + all(a).indexOf(n) * 3), 1e9) : -20 - cols.indexOf(n) * 2);
  const inAct = (name: string, n: string) => actsOf(acts, name).some((a) => m.t >= frameOf(m, a) && all(a).includes(n));
  const mystery: string | undefined = P.mystery?.x?.[0];
  const sign = acts.find((a) => a.do === "sign");
  const ropeK = Math.max(kAct(m, acts, "rope", 20), kAct(m, acts, "rise", 20), sign ? 1 : 0);
  const step = hi - lo > 1600 ? 500 : 100;
  const ticks: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + step; v += step) ticks.push(v);
  const peakK = kAct(m, acts, "peak", 26);
  const high = clamp01(lo / 2600);
  const marks: number[] = (P.marks ?? []).map(Number);
  return (
    <Stage p={p} bg="#8fd0ec" vignette={0.24}>
      <View zoom={1.02 + m.wave(170, 0.008)} cx={960 + m.wave(240, 10)} cy={540}>
        <Sky t={m.t} high={high} />
        {/* far ranges: they sink away as the camera climbs the ruler */}
        <path d={`M-200,${760 + high * 200} L140,${560 + high * 200} L420,${700 + high * 200} L760,${520 + high * 200} L1100,${690 + high * 200} L1500,${540 + high * 200} L1800,${680 + high * 200} L2200,${600 + high * 200} L2200,1200 L-200,1200 Z`} fill="#a9c7c9" opacity={0.7} />
        {/* the cliff the ruler is cut into: layered rock with ledges and tufts, sliding past as the camera climbs */}
        <g data-probe="skip">
          <path d={`M190,1300 L190,262 ${Array.from({ length: 19 }, (_, i) => `L${190 + (i + 1) * 100},${250 + ((i * 37) % 5) * 9}`).join(" ")} L2200,1300 Z`} fill="#d6cab0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {ticks.map((v, i) => (Y(v) > 270 ? <rect key={`st${v}`} x={193} y={Y(v)} width={1900} height={Math.max(0, Math.min(Y(v - step) - Y(v), 1200))} fill={i % 2 ? "#cdbf9f" : "#d6cab0"} /> : null))}
          {ticks.map((v) => (Y(v) > 270 ? <line key={`sl${v}`} x1={193} y1={Y(v)} x2={2100} y2={Y(v)} stroke={INK} strokeWidth={3} opacity={0.22} strokeDasharray="60 22" /> : null))}
          {Array.from({ length: 70 }, (_, j) => {
            const v = lo + (((j * 0.6180339) % 1) * 1.3 - 0.15) * (hi - lo) - ((lo * 0.37 + j * 13) % ((hi - lo) * 0.05));
            const x = 260 + ((j * 263) % 1640), y = Y(Math.round(v / ((hi - lo) / 40)) * ((hi - lo) / 40));
            if (y < 290 || y > BASE + 30) return null;
            return j % 3 === 0
              ? <g key={`lg${j}`}><rect x={x} y={y} width={90} height={14} rx={6} fill="#b9aa8a" stroke={INK} strokeWidth={3} /><path d={`M${x + 20},${y} q4,-${18 + Math.sin(m.t / 9 + j) * 4} 10,0 q6,-${24 + Math.sin(m.t / 8 + j) * 4} 12,0 q4,-16 10,0`} fill="#7fa85a" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>
              : <path key={`cr${j}`} d={`M${x},${y} l14,22 l-8,18 l16,24`} fill="none" stroke={INK} strokeWidth={3} opacity={0.3} strokeLinecap="round" />;
          })}
        </g>
        {/* the snowy giant behind the towers (the tallest mountain on Earth, which saves nobody) */}
        {peakK > 0 ? (
          <g transform={`translate(0 ${(1 - ease(peakK)) * 520})`} data-probe="skip">
            <path d="M980,980 L1330,250 L1420,380 L1500,300 L1900,980 Z" fill="#8d97a6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <path d="M1330,250 L1250,420 L1310,390 L1350,450 L1420,380 L1470,430 L1500,300 L1420,380 Z" fill="#ffffff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {on(m, acts, "climber") ? <Char x={1334} y={252 - 40 * ease(kAct(m, acts, "climber", 16)) + 40} s={34} outfit="tee" face="happy" armR={[150 + m.wave(10, 20), 10]} /> : null}
          </g>
        ) : null}
        {on(m, acts, "cloud") ? <Cloud x={700 + (m.t - fOf(m, acts, "cloud")) * 9} y={330} s={2.6} t={0} o={0.95} /> : null}
        {/* the ruler: a stone wall with a notch every step, the seven floors marked red */}
        <rect x={70} y={-300} width={120} height={1700} fill="#d9cdb4" stroke={INK} strokeWidth={6} />
        <rect x={160} y={-300} width={30} height={1700} fill={INK} opacity={0.12} />
        {ticks.map((v) => <line key={v} x1={70} y1={Y(v)} x2={v % (step * 5) === 0 ? 190 : 130} y2={Y(v)} stroke={INK} strokeWidth={v % (step * 5) === 0 ? 7 : 4} />)}
        {marks.map((v, i) => {
          const k = P.acts?.some((a: Any) => a.do === "marks") ? m.pop(fOf(m, acts, "marks") + i * 5) : 1;
          return k > 0 ? <path key={`mk${i}`} d={`M190,${Y(v)} l${46 * k},-16 l0,32 Z`} fill="#e8453c" stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null;
        })}
        {on(m, acts, "lift") ? (() => {
          const u = ease((m.t - fOf(m, acts, "lift")) / 50);
          const y = BASE - 40 - u * (TALL + 60);
          return <g><line x1={130} y1={-300} x2={130} y2={y} stroke={INK} strokeWidth={5} /><rect x={96} y={y} width={68} height={76} rx={8} fill="#f2b544" stroke={INK} strokeWidth={5} /><rect x={110} y={y + 14} width={40} height={30} fill="#bfe6f2" stroke={INK} strokeWidth={4} /></g>;
        })() : null}
        {/* ghosts of the countries the earlier floors already took */}
        {(P.ghosts ?? []).map((n: string, i: number) => {
          const x = X0 + 90 + i * 250, lit = on(m, acts, "ghost") ? 0.2 * Math.sin(m.t / 5 + i) + 0.2 : 0;
          return <g key={`gh${n}`} opacity={0.4 + lit}><Tower x={x} top={Math.max(Y(values[n] ?? 0), wy + 60)} name={n} i={i} t={m.t} k={1} under={1} mood="cry" spot={0} hush={0} splash={0} /></g>;
        })}
        {/* Nepal's low southern plain, far down the ruler */}
        {on(m, acts, "plain") ? (
          <g opacity={kAct(m, acts, "plain", 14)} data-probe="skip">
            <rect x={X0 - 60} y={Y(80)} width={760} height={60} fill="#7fb35a" stroke={INK} strokeWidth={5} />
            {Array.from({ length: 9 }, (_, i) => <rect key={i} x={X0 - 30 + i * 80} y={Y(80) - 16 - 4 * Math.sin(m.t / 8 + i)} width={46} height={16} fill="#b8d977" stroke={INK} strokeWidth={3} />)}
            <ellipse cx={X0 + 560} cy={Y(80) - 44} rx={62} ry={40} fill="#8d97a6" stroke={INK} strokeWidth={5} /><path d={`M${X0 + 610},${Y(80) - 54} q40,10 28,${50 + m.wave(20, 6)}`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
          </g>
        ) : null}
        {/* the towers */}
        {cols.map((n, i) => {
          const v = values[n] ?? 0;
          const x = cols.length > 1 ? X0 + ((X1 - X0) * i) / (cols.length - 1) : (X0 + X1) / 2;
          const under = clamp01((floor - v) / Math.max(1, (hi - lo) * 0.03));
          const near = floor > v - (hi - lo) * 0.1;
          const mood: Mood = under > 0 ? "cry" : inAct("cheer", n) ? "proud" : near || inAct("sweat", n) ? "worried" : "neutral";
          const spotA = acts.find((a) => (a.do === "spot" || a.do === "dunk") && a.name === n);
          const spot = spotA ? m.t - frameOf(m, spotA) : 0;
          const dunkA = acts.find((a) => a.do === "dunk" && a.name === n);
          return (
            <g key={n}>
              <Tower x={x} top={Y(v)} name={n} i={i} t={m.t} k={clamp01((m.t - shownAt(n)) / 16)} under={under} mood={mood} text={texts[n]} spot={spotA?.do === "spot" ? spot : 0}
                hush={on(m, acts, "hush") ? 1 : 0} splash={dunkA ? m.t - frameOf(m, dunkA) : 0} />
              {under > 0 ? <Bubbles x={x} y={Y(v) - 20} t={m.t} from={0} top={wy} /> : null}
            </g>
          );
        })}
        {/* the survivor, cloaked, above everything */}
        {mystery && on(m, acts, "mystery") ? (() => {
          const k = kAct(m, acts, "mystery", 16), x = 1560, y = Math.max(330, Y(values[mystery] ?? hi));
          const flap = on(m, acts, "flap") ? 10 : 4;
          return (
            <g transform={`translate(0 ${(1 - ease(k)) * 300})`} opacity={clamp01(k * 2)}>
              <path d={`M${x - 62},${BASE + 260} L${x - 48},${y} L${x + 48},${y} L${x + 62},${BASE + 260} Z`} fill="#9f8f7a" stroke={INK} strokeWidth={6} />
              <path d={`M${x - 90 + m.wave(9, flap)},${y + 150} Q${x - 70},${y - 150} ${x},${y - 170} Q${x + 70},${y - 150} ${x + 96 - m.wave(11, flap)},${y + 150} Q${x},${y + 120 + m.wave(7, flap)} ${x - 90 + m.wave(9, flap)},${y + 150} Z`} fill="#5b3f8c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
              <Txt x={x} y={y - 30} size={130} fill="#ffd84a" stroke={INK} weight={900}>?</Txt>
            </g>
          );
        })() : null}
        {/* the water and the floor line riding it */}
        <Water y={wy} t={m.t} amp={6 + 6 * clamp01(Math.abs(level(m, acts, Number(P.floor0) || 0) - floor))} />
        <FloorLine y={wy} t={m.t} k={ropeK} text={P.fig?.floor} tagX={330} hit={fOf(m, acts, "rise") + 30} />
        {actsOf(acts, "wave").map((a, i) => { const u = (m.t - frameOf(m, a)) / 50; return u > 0 && u < 1 ? <Breaker key={`w${i}`} x={300 + u * 1300} y={wy + 6} s={90} t={m.t} crash={u} color="#2f7fa8" /> : null; })}
        {actsOf(acts, "boat").map((a, i) => {
          const u = m.t - frameOf(m, a); if (u < 0) return null;
          const x = 520 + u * 4, y = wy + Math.sin(m.t / 7) * 5;
          return <g key={`b${i}`} transform={`rotate(${Math.sin(m.t / 9) * 5} ${x} ${y})`} opacity={clamp01(u / 8)}><path d={`M${x - 60},${y - 14} L${x + 60},${y - 14} L${x + 40},${y + 14} L${x - 40},${y + 14} Z`} fill="#b5532f" stroke={INK} strokeWidth={5} /><line x1={x} y1={y - 14} x2={x} y2={y - 84} stroke={INK} strokeWidth={5} /><path d={`M${x + 4},${y - 82} L${x + 50},${y - 26} L${x + 4},${y - 26} Z`} fill="#fbf4e2" stroke={INK} strokeWidth={4} /></g>;
        })}
        {actsOf(acts, "birds").map((a, i) => { const u = m.t - frameOf(m, a); return u >= 0 ? <g key={`bd${i}`}><Seabird x={300 + u * 9} y={360 + Math.sin(u / 9) * 30} s={46} t={m.t} /><Seabird x={200 + u * 8} y={430 + Math.sin(u / 7) * 24} s={34} t={m.t} phase={2} /></g> : null; })}
        {on(m, acts, "glass") ? (() => { const u = ease((m.t - fOf(m, acts, "glass")) / 50); const x = X0 + (X1 - X0) * u; return <g><circle cx={x} cy={520} r={120} fill="#ffffff" opacity={0.18} stroke={INK} strokeWidth={10} /><line x1={x + 86} y1={606} x2={x + 170} y2={690} stroke={INK} strokeWidth={22} strokeLinecap="round" /></g>; })() : null}
        {on(m, acts, "snow") ? <Rain x={0} y={0} w={1920} h={900} t={m.t} k={kAct(m, acts, "snow", 20)} snow /> : null}
      </View>
      {sign ? <RoundSign x={250} y={28} round={sign.round} rule={sign.rule} k={clamp01((m.t - frameOf(m, sign)) / 16)} hit={sign.hit ? m.at(String(sign.hit), 1e9) : undefined} size={50} maxW={880} /> : null}
      {P.source ? <SourceLine p={p} /> : null}
    </Stage>
  );
};
export default Ladder;
