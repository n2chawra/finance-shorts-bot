// "Every Country vs 5 Real Map Rules", round five: the map tips up into a side view. Each of the last three countries
// has its own mountain (Brazil's Pico da Neblina in rainforest, Russia's Elbrus in snow, China's Everest above the
// clouds) that grows to its real height on the words, measured against a red rope strung at the round's line. The
// heights are Python's numbers (`params.heights`, from the maths `cut`: the Factbook's highest points and the round's
// minimum), drawn to one scale; the signs carry Python's strings (`params.fig`). Climbers go up, plant flags, jump for
// the rope; Russia's mountain crumbles; China's breaks the rope.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion, rng, shade } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { FlagArt } from "../../flat/flags";
import { RoundSign } from "../../flat/eliminate";
import { Plaque, atOf, clamp01, ease, kOf, type Any, type M } from "./props";

const GROUND = 900;
const SCALE = 520;   // px for the round's line height
type Who = "br" | "ru" | "cn";
const X: Record<Who, number> = { cn: 620, ru: 1090, br: 1520 };
const NAME: Record<Who, string> = { br: "Brazil", ru: "Russia", cn: "China" };
const ROCK: Record<Who, string> = { br: "#5d7a4a", ru: "#7d7f8c", cn: "#8a7a6a" };

/** How far each mountain has grown (0 → 1 of its real height) at this frame: the beat's start state, then its acts. */
function grownAt(m: M, who: Who, start: Any, acts: Any[]): number {
  let g = start[who] ?? 0;
  for (const a of acts) {
    if ((a.do === "grow" && (a.who === who || a.who === "all"))) {
      const k = kOf(m, a.at, 30);
      g = g + ((a.k ?? 1) - g) * ease(k);
    }
    if (a.do === "sink" && a.who === who) g = g * (1 - ease(kOf(m, a.at, 24)));
  }
  return g;
}

const Mountain: React.FC<{ who: Who; h: number; t: number; shake: number; crumble: number; snow: boolean }> = ({ who, h, t, shake, crumble, snow }) => {
  if (h <= 2) return null;
  const x = X[who] + shake * Math.sin(t * 2.3) * 8;
  const w = Math.max(220, h * 0.9);
  const r = rng(`mt${who}`);
  const ridge = [0.18, 0.32, 0.45, 0.62, 0.78].map((u) => [x - w / 2 + u * w, GROUND - h * (0.55 + 0.35 * r())] as const);
  const peak: [number, number] = [x + 10, GROUND - h];
  const pts = [[x - w / 2 - 60, GROUND], ridge[0]!, ridge[1]!, peak, ridge[3]!, ridge[4]!, [x + w / 2 + 60, GROUND]];
  const d = "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L") + " Z";
  const cap = `M${peak[0] - h * 0.16},${peak[1] + h * 0.2} L${peak[0]},${peak[1]} L${peak[0] + h * 0.18},${peak[1] + h * 0.22} L${peak[0] + h * 0.06},${peak[1] + h * 0.16} L${peak[0] - h * 0.04},${peak[1] + h * 0.24} Z`;
  if (crumble > 0) {
    // the mountain breaks into chunks that fall and roll, dust rising
    const pieces = Array.from({ length: 9 }, (_, i) => i);
    return (
      <g>
        {pieces.map((i) => {
          const px = x - w / 2 + ((i + 0.5) / 9) * w, top = GROUND - h * (1 - Math.abs(i - 4) / 6);
          const fall = ease(clamp01((crumble - i * 0.04) / 0.7));
          return (
            <path key={i} d={`M${px - w / 18},${GROUND} L${px - w / 22},${top} L${px + w / 22},${top + 20} L${px + w / 18},${GROUND} Z`}
              fill={shade(ROCK[who], -0.1 * (i % 2))} stroke={INK} strokeWidth={5}
              transform={`translate(${(i - 4) * 30 * fall} ${fall * (GROUND - top) * 0.85}) rotate(${(i - 4) * 12 * fall} ${px} ${GROUND})`} />
          );
        })}
        {Array.from({ length: 16 }, (_, i) => {
          const u = clamp01(crumble * 1.4 - i * 0.03);
          return <circle key={`d${i}`} cx={x - w / 2 + (i / 15) * w} cy={GROUND - 40 - u * 160} r={30 + u * 50} fill="#cfc4b0" opacity={0.6 * (1 - u)} />;
        })}
      </g>
    );
  }
  return (
    <g>
      <path d={d} fill={ROCK[who]} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${peak[0]},${peak[1]} L${ridge[3]![0]},${ridge[3]![1]} L${x + w / 2 + 60},${GROUND} L${x + 30},${GROUND} Z`} fill={INK} opacity={0.14} />
      {snow ? <path d={cap} fill="#ffffff" stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : null}
      {who === "br" ? Array.from({ length: 14 }, (_, i) => {
        const tx = x - w / 2 - 40 + (i / 13) * (w + 80), ty = GROUND - 10 - (i % 3) * 14;
        return <g key={i}><line x1={tx} y1={ty} x2={tx} y2={ty + 30} stroke="#5a3a1e" strokeWidth={6} /><circle cx={tx} cy={ty - 6} r={22 + (i % 3) * 5} fill="#2e8b43" stroke={INK} strokeWidth={4} /></g>;
      }) : null}
    </g>
  );
};

const Peaks: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const acts: Any[] = P.acts ?? [];
  const fig: Record<string, string> = P.fig ?? {};
  const H = P.heights ?? {};
  const line = Number(H.line) || 1;
  const px = (metres: number) => (metres / line) * SCALE;
  const start: Any = P.start ?? {};
  const has = (d: string, who?: string) => acts.find((a) => a.do === d && (!who || a.who === who));
  const after = (a: Any) => (a ? m.t >= atOf(m, a.at) : false);
  const ropeY = GROUND - SCALE;
  // the camera (pixel space): params.pcam keys eased in from their words
  let cam = { x: 960, y: 560, z: 1 };
  for (const k of P.pcam ?? []) {
    const e = k.at ? ease((m.t - m.at(String(k.at), 0)) / 24) : 1;
    cam = { x: cam.x + (k.x - cam.x) * e, y: cam.y + (k.y - cam.y) * e, z: cam.z + (k.z - cam.z) * e };
  }
  const rumble = has("rumble");
  const rumbleK = rumble && after(rumble) ? Math.sin(m.t * 2.1) * 4 * Math.exp(-(m.t - atOf(m, rumble.at)) / 40) : 0;
  const ropeK = has("rope") ? kOf(m, has("rope").at, 20) : (start.rope ?? 0);
  const snap = has("snap") ? kOf(m, has("snap").at, 18) : 0;
  const gone = (who: Who) => (start.gone ?? []).includes(who);
  const who3: Who[] = ["cn", "ru", "br"];
  return (
    <Stage p={p} bg="#9fd3ec" vignette={0.25}>
      <defs>
        <linearGradient id="pkSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={after(has("summit", "cn")) ? "#f6c36a" : "#6fb6e0"} />
          <stop offset="1" stopColor="#cfeaf7" />
        </linearGradient>
      </defs>
      <View zoom={cam.z} cx={cam.x} cy={cam.y + rumbleK}>
        <rect x={-400} y={-400} width={2720} height={1900} fill="url(#pkSky)" />
        {/* far hills, drifting */}
        <path d={`M-400,${GROUND - 60} Q0,${GROUND - 160} 400,${GROUND - 70} T1200,${GROUND - 90} T2300,${GROUND - 60} L2300,${GROUND} L-400,${GROUND} Z`} fill="#a9c7b5" opacity={0.7} transform={`translate(${m.wave(300, 20)} 0)`} />
        {/* the height grid: faint lines every eighth of the line height, the scale the mountains are drawn to */}
        {Array.from({ length: 14 }, (_, i) => <line key={i} x1={-200} y1={GROUND - (i * SCALE) / 8} x2={2100} y2={GROUND - (i * SCALE) / 8} stroke="#ffffff" strokeWidth={2} opacity={0.35} />)}
        {who3.map((w) => {
          if (gone(w)) return null;
          const g = grownAt(m, w, start, acts);
          const h = px(Number(H[w]) || 0) * g;
          const sh = has("shake", w) && after(has("shake", w)) ? 1 : 0;
          const cr = has("crumble", w) ? kOf(m, has("crumble", w).at, 40) : 0;
          return <Mountain key={w} who={w} h={h} t={m.t} shake={sh} crumble={cr} snow={w !== "br" || g > 0.9} />;
        })}
        {/* the ground */}
        <rect x={-400} y={GROUND} width={2720} height={500} fill="#7a9a52" stroke={INK} strokeWidth={6} />
        <rect x={-400} y={GROUND + 40} width={2720} height={460} fill="#6b8a46" />
        {/* the three countries' flags at the foot of their mountains */}
        {who3.map((w, i) => {
          if (gone(w)) return null;
          const f = has("climbers") || start.flags || has("rumble") ? 1 : 0;
          const k = has("rumble") ? m.lerp([atOf(m, "last") || 0, (atOf(m, "last") || 0) + 14 + i * 4], [0, 1]) : f;
          if (k <= 0) return null;
          return (
            <g key={`fl${w}`} transform={`translate(${X[w] - 190} ${GROUND - 120 * ease(k)})`}>
              <line x1={0} y1={0} x2={0} y2={120} stroke={INK} strokeWidth={7} />
              <FlagArt name={NAME[w]} x={3} y={0} w={96} h={64} wave />
            </g>
          );
        })}
        {/* the rope at the round's line, on posts; it snaps when China's mountain breaks through */}
        {ropeK > 0 ? (
          <g>
            <line x1={80} y1={ropeY} x2={80} y2={GROUND} stroke={INK} strokeWidth={10} />
            <line x1={1840} y1={ropeY} x2={1840} y2={GROUND} stroke={INK} strokeWidth={10} />
            {snap <= 0 ? (
              <path d={`M80,${ropeY} Q960,${ropeY + 12 + Math.sin(m.t / 14) * 4} ${80 + 1760 * ease(ropeK)},${ropeY}`} fill="none" stroke="#d8323c" strokeWidth={11} strokeDasharray="34 14" />
            ) : (
              <g>
                <path d={`M80,${ropeY} Q300,${ropeY + 220 * snap} ${X.cn - 20},${ropeY + 420 * snap}`} fill="none" stroke="#d8323c" strokeWidth={11} strokeDasharray="34 14" />
                <path d={`M1840,${ropeY} Q1300,${ropeY + 200 * snap} ${X.cn + 40},${ropeY + 420 * snap}`} fill="none" stroke="#d8323c" strokeWidth={11} strokeDasharray="34 14" />
              </g>
            )}
            <Plaque x={260} y={ropeY - 70} text={fig.min ?? ""} k={ropeK} color="#ffd9d0" size={40} />
          </g>
        ) : null}
        {/* climbers: at the foot, then up to the summit on `summit`, a flag planted */}
        {who3.map((w) => {
          if (gone(w)) return null;
          const show = has("climbers") ? kOf(m, has("climbers").at, 12) : start.climbers ? 1 : 0;
          if (show <= 0) return null;
          const g = grownAt(m, w, start, acts);
          const top = GROUND - px(Number(H[w]) || 0) * g;
          const sm = has("summit", w);
          const up = sm ? kOf(m, sm.at, 26) : (start.top ?? []).includes(w) ? 1 : 0;
          const cr = has("crumble", w) ? kOf(m, has("crumble", w).at, 30) : 0;
          if (cr >= 1) return null;
          const jump = has("jump", w) && after(has("jump", w)) ? Math.abs(Math.sin((m.t - atOf(m, has("jump", w).at)) / 5)) * 40 : 0;
          const cx = X[w] - 150 + 160 * ease(up), cy = GROUND + (top - GROUND) * ease(up) - jump + cr * 200;
          return (
            <g key={`cl${w}`}>
              <Char x={cx} y={cy} s={80} outfit="tee" top={w === "cn" ? "#d8323c" : w === "ru" ? "#1f5fbf" : "#2e9e5b"} hat="#ffd84a"
                face={cr > 0 ? "shock" : jump > 0 ? "worried" : "grin"} armR={jump > 0 ? [175, 0] : [40 + 20 * Math.sin(m.t / 4), 20]} armL={[20, 10]} />
              {up >= 1 ? (
                <g transform={`translate(${X[w] + 14} ${top}) rotate(${cr * 50})`}>
                  <line x1={0} y1={0} x2={0} y2={-90} stroke={INK} strokeWidth={6} />
                  <FlagArt name={NAME[w]} x={2} y={-90} w={78} h={52} wave />
                </g>
              ) : null}
            </g>
          );
        })}
        {/* each summit's height on a sign beside it, once it has grown */}
        {who3.map((w) => {
          if (gone(w)) return null;
          const g = grownAt(m, w, start, acts);
          const top = GROUND - px(Number(H[w]) || 0) * g;
          const sm = has("summit", w) ?? (has("grow", w) && w === "cn" ? has("grow", w) : null);
          const k = sm ? kOf(m, sm.at, 14) : (start.top ?? []).includes(w) ? 1 : 0;
          const cr = has("crumble", w) ? kOf(m, has("crumble", w).at, 10) : 0;
          return k > 0 && g > 0.95 ? <Plaque key={`h${w}`} x={X[w] + 200} y={top + 60} text={fig[w] ?? ""} k={k * (1 - cr)} size={40} /> : null;
        })}
        {/* the gap between Russia's summit and the rope */}
        {has("gap") ? (() => {
          const k = kOf(m, has("gap").at, 14);
          const top = GROUND - px(Number(H.ru) || 0);
          const cr = has("crumble", "ru") ? kOf(m, has("crumble", "ru").at, 10) : 0;
          return k > 0 && cr < 1 ? (
            <g opacity={1 - cr}>
              <line x1={X.ru + 60} y1={ropeY} x2={X.ru + 60} y2={ropeY + (top - ropeY) * ease(k)} stroke={INK} strokeWidth={16} />
              <line x1={X.ru + 60} y1={ropeY} x2={X.ru + 60} y2={ropeY + (top - ropeY) * ease(k)} stroke="#ffd84a" strokeWidth={10} />
              <Plaque x={X.ru + 260} y={(ropeY + top) / 2} text={fig.miss ?? ""} k={k} color="#ffe9a8" size={44} />
            </g>
          ) : null;
        })() : null}
        {/* mist on Brazil's peak, clouds tearing past */}
        {has("mist") && after(has("mist")) ? Array.from({ length: 6 }, (_, i) => (
          <ellipse key={`mi${i}`} cx={X.br - 200 + ((m.t * 2 + i * 80) % 420)} cy={GROUND - 200 - i * 22} rx={90} ry={26} fill="#ffffff" opacity={0.55} />
        )) : null}
        {has("clouds") && after(has("clouds")) ? Array.from({ length: 5 }, (_, i) => {
          const cx = 2000 - ((m.t - atOf(m, has("clouds").at)) * (10 + i * 3) + i * 300) % 2400;
          return <g key={`cd${i}`} opacity={0.75}><ellipse cx={cx} cy={-60 + i * 55} rx={130} ry={40} fill="#ffffff" stroke={INK} strokeWidth={4} /><ellipse cx={cx + 60} cy={-75 + i * 55} rx={80} ry={36} fill="#ffffff" /></g>;
        }) : null}
        {/* dust from the rumble */}
        {rumble && after(rumble) ? Array.from({ length: 12 }, (_, i) => {
          const u = clamp01((m.t - atOf(m, rumble.at)) / 40 - i * 0.02);
          return <circle key={`du${i}`} cx={160 + i * 140} cy={GROUND - u * 90} r={20 + u * 30} fill="#d9c9a8" opacity={0.6 * (1 - u)} />;
        }) : null}
      </View>
      {acts.filter((a) => a.do === "sign").map((a, i) => (
        <RoundSign key={`s${i}`} x={140} y={34} round={a.round} rule={a.rule} k={kOf(m, a.at, 16)} hit={atOf(m, a.hit)} color={a.color} size={52} maxW={980} />
      ))}
      <SourceLine p={p} />
    </Stage>
  );
};
export default Peaks;
