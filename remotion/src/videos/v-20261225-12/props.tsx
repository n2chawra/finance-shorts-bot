// The hill every beat of "Which country rolls the farthest down a hill?" (v-20261225-12) shares: twelve real country
// cut-outs on one slope (the sim's track, renderer/physics/sim.py `roll`), drawn with the kit's physics pieces. A beat's
// `params.race` says which countries are solid (`focus`), which the camera follows (`follow`, its scale `s`), which part
// of the run it plays (`clock`: live from the push, a `replay` from a sim frame, or a `rewind` to the start line) and
// what lands on which word (`marks`: tags, signs with Python's figures, rings, the scoreboard, the hand that pushes).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, Txt, View, motion } from "../../flat/kit";
import { FlowArrow, ImpactRing, Ring, Sign } from "../../flat/life";
import {
  FinishLine, Hill, Leaderboard, RollRace, bodyOf, crossFrame, followCam, groundY, poseAt, rollLens, simOf, type SimTrack,
} from "../../flat/physics";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;
type M = ReturnType<typeof motion>;

/** Named colours: params name them, so no colour code sits in the script. */
const COL: Record<string, string> = { blue: "#3a6fb0", gold: "#ffd84a", red: "#d9483b" };
const col = (n?: string, d = "#d9483b") => (n ? COL[n] ?? d : d);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/** When a key happens, in story frames into the beat: a spoken word (`at`) or a second (`sec`). */
function keyT(m: M, k: Any, fps: number): number {
  if (typeof k.sec === "number") return k.sec * fps;
  if (k.at) return m.at(k.at, 0);
  return 0;
}

/** The experiment's frame this beat shows. Besides live / replay / rewind, a `warp` clock plays the simulation's own
 * frames through keys [{at|sec, f, ease?}]: between two keys the sim runs at an even speed (fast-forward, slow
 * motion or a rewind; `ease` eases into that key), so a beat can replay the part of the run its line is about without any motion drawn by hand. */
function simFrame(p: SceneProps, m: M, track: SimTrack, clock: Any): number {
  const last = track.frames - 1;
  const lim = (v: number) => Math.max(0, Math.min(last, v));
  if (clock?.mode === "replay") return lim((clock.start ?? 0) + m.t * (clock.rate ?? 1));
  if (clock?.mode === "rewind") return lim(last - m.t * (clock.rate ?? 30));
  if (clock?.mode === "warp") {
    const keys = ((clock.keys ?? []) as Any[]).map((k) => ({ t: keyT(m, k, m.fps), f: k.f as number, eased: !!k.ease })).sort((a, b) => a.t - b.t);
    if (!keys.length) return 0;
    if (m.t <= keys[0]!.t) return lim(keys[0]!.f);
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i]!, b = keys[i + 1]!;
      if (m.t < b.t) {
        const u = (m.t - a.t) / Math.max(1, b.t - a.t);
        return lim(a.f + (b.f - a.f) * (b.eased ? ease(u) : u));
      }
    }
    return lim(keys[keys.length - 1]!.f);
  }
  const s = simOf(p);
  return s ? s.f : 0;
}

/** A big cartoon hand in a sleeve that slides in from the left, draws back (anticipation) and shoves on its word. */
const Hand: React.FC<{ x: number; y: number; k: number; push: number; sc?: number }> = ({ x, y, k, push, sc = 1 }) => {
  if (k <= 0) return null;
  const dx = -320 * (1 - ease(k)) + 110 * push;
  const SK = "#f2c9a0", SKD = "#d9a37a";
  return (
    <g transform={`translate(${x + dx} ${y}) rotate(${-8 + 6 * Math.max(0, -push)}) scale(${sc})`}>
      {/* sleeve and cuff */}
      <path d="M-640,-70 L-190,-62 Q-170,0 -190,62 L-640,70 Z" fill="#3a6fb0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-330,-66 Q-322,0 -330,66" fill="none" stroke={INK} strokeWidth={5} opacity={0.35} />
      <rect x={-205} y={-74} width={44} height={148} rx={14} fill="#f4e9cf" stroke={INK} strokeWidth={7} />
      {/* palm, pressed flat toward the countries */}
      <path d="M-165,-62 Q-120,-92 -40,-86 L-10,-80 Q14,-70 14,-50 L14,58 Q12,82 -14,86 L-60,90 Q-140,92 -165,64 Z" fill={SK} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* four fingers up the palm's front edge, the thumb tucked over */}
      {[-66, -30, 6, 42].map((fy, n) => (
        <g key={fy}>
          <rect x={-6} y={fy} width={66 - n * 4} height={34} rx={17} fill={SK} stroke={INK} strokeWidth={7} />
          <path d={`M${18 - n * 2},${fy + 8} q6,9 0,18`} fill="none" stroke={SKD} strokeWidth={4} strokeLinecap="round" />
        </g>
      ))}
      <path d="M-120,-70 Q-90,-122 -40,-112 Q-14,-104 -26,-84 Q-62,-80 -96,-50 Z" fill={SK} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M-130,30 Q-96,44 -60,36" fill="none" stroke={SKD} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

export const RaceScene: React.FC<{ p: SceneProps; extra?: React.ReactNode; refX?: number }> = ({ p, extra, refX = 905 }) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const fig = (P.fig ?? {}) as Record<string, string>;
  const R = (P.race ?? {}) as Any;
  const sim = simOf(p);
  if (!sim) return null;
  const track = sim.track;
  const W = p.tl.width, H = p.tl.height;
  const f = simFrame(p, m, track, R.clock);
  // the camera: follows the leader among `follow` (or sits on `at` [x, y] in sim units), its scale eased between keys
  let s: number = R.s ?? 230;
  const kt = (k: Any) => (typeof k.sec === "number" ? k.sec * m.fps : m.at(k.at, 1e9));
  for (const k of (R.zoom ?? []) as Any[]) s = s + (k.s - s) * ease((m.t - kt(k)) / (k.dur ?? 20));
  let cam = R.at ? (R.at as [number, number]) : followCam(track, f, { names: R.follow, minX: R.minX ?? 0.6, maxX: R.maxX ?? 40, lift: R.lift ?? 0.8 });
  for (const k of (R.pan ?? []) as Any[]) {
    const e = ease((m.t - kt(k)) / (k.dur ?? 24));
    const to: [number, number] = k.to ?? followCam(track, f, { names: k.follow, minX: 0.6, lift: R.lift ?? 0.8 });
    cam = [cam[0] + (to[0] - cam[0]) * e, cam[1] + (to[1] - cam[1]) * e];
  }
  const lens = rollLens(s, cam[0] + m.wave(160, 0.03), cam[1], W * (R.px ?? 0.5), H * (R.py ?? 0.56));
  const crosses = track.bodies.map((b) => crossFrame(track, b)).filter((c) => c <= f);
  const flash = crosses.length ? Math.max(0, 1 - (f - Math.max(...crosses)) / 14) : 0;
  const pos = (name: string): [number, number] | null => {
    const b = bodyOf(track, name);
    if (!b) return null;
    const q = poseAt(b, f);
    return [lens.X(q[0]), lens.Y(q[1])];
  };
  // the referee (drawn by the beat at feet y 1330, x refX) is carried so his feet stay on the grass under him
  const gx = cam[0] + m.wave(160, 0.03) + (refX - W * (R.px ?? 0.5)) / s;
  const refDy = Math.max(-500, Math.min(360, lens.Y(groundY(track, gx)) - 1330));
  // `top` (and `topAt`: [{at, top}] from a word on) names the countries drawn over the rest
  let topNames = (R.top ?? []) as string[];
  for (const k of (R.topAt ?? []) as Any[]) if (m.t >= m.at(k.at, 1e9)) topNames = k.top as string[];
  const isTop = (n: string) => topNames.includes(n);
  const hidden = (n: string) => { const ev = (R.hideUntil ?? {})[n] as string | undefined; return !!ev && m.t < m.at(ev, 0); };
  const inFocus = (n: string) => (!R.focus || (R.focus as string[]).includes(n)) && !hidden(n);
  const marks: React.ReactNode[] = [];
  const screen: React.ReactNode[] = [];
  ((R.marks ?? []) as Any[]).forEach((mk, i) => {
    const at = typeof mk.sec === "number" ? mk.sec * m.fps : mk.at ? m.at(mk.at, 0) : 0;
    const k = mk.at || typeof mk.sec === "number" ? m.pop(at) : 1;
    const out = mk.out ? m.at(mk.out, 1e9) : undefined;
    const text: string = mk.fig ? fig[mk.fig] ?? "" : mk.text ?? "";
    const xy = mk.name ? pos(mk.name) : null;
    switch (mk.t) {
      case "tag": {
        if (!xy || k <= 0) break;
        const fs = mk.size ?? 50, w = text.length * fs * 0.66 + 50;
        marks.push(<Tag key={i} x={Math.max(30, Math.min(W - 180 - w, xy[0] - w / 2))} y={xy[1] - (mk.dy ?? 260)} w={w} h={fs * 1.55} text={text} size={fs}
          bg={col(mk.bg)} fg={mk.bg === "gold" ? INK : "#ffffff"} rot={mk.rot ?? -6} k={k} hit={at} out={out} />);
        break;
      }
      case "sign": {
        if (!xy || k <= 0) break;
        marks.push(<Sign key={i} x={Math.max(170, Math.min(W - 330, xy[0] + (mk.dx ?? 250)))} y={xy[1] - (mk.dy ?? -30)} text={text} size={60} pole={170} k={k} hit={at} out={out} seed={`s${i}`} />);
        break;
      }
      case "ring":
        if (xy) marks.push(<Ring key={i} x={xy[0]} y={xy[1]} r={mk.r ?? s * 0.62} k={m.lerp([at, at + 16], [0, 1])} hit={at} out={out} seed={`r${i}`} color={mk.color ? col(mk.color) : undefined} />);
        break;
      case "arrow": {
        // a sliding arrow down the slope ahead of the country, while the line says it slides
        if (!xy) break;
        const L0 = s * 0.9, dx = Math.cos(track.slope ?? 0.52), dy = Math.sin(track.slope ?? 0.52);
        marks.push(<FlowArrow key={i} from={[xy[0] + dx * L0 * 0.4, xy[1] + dy * L0 * 0.4 - s * 0.9]} to={[xy[0] + dx * L0 * 1.5, xy[1] + dy * L0 * 1.5 - s * 0.9]}
          k={m.lerp([at, at + 12], [0, 1])} hit={at} out={out} width={34} color={col(mk.color, "#ffd84a")} seed={`a${i}`} />);
        break;
      }
      case "impact": {
        // the shove lands: a ring bursts where the hand meets the cut-outs
        const hb = bodyOf(track, mk.name ?? "Russia");
        const q0 = hb ? poseAt(hb, 0) : null;
        if (q0) {
          const pp = (m.t - at) / 14;
          marks.push(<ImpactRing key={i} x={lens.X(q0[0]) - s * 0.35} y={lens.Y(q0[1])} r={s * 0.35} p={pp} color="#ffffff" width={10} />);
          marks.push(<ImpactRing key={`${i}b`} x={lens.X(q0[0]) - s * 0.35} y={lens.Y(q0[1])} r={s * 0.22} p={pp - 0.15} color="#ffd84a" width={8} />);
        }
        break;
      }
      case "square":
        if (xy) {
          const e = m.lerp([at, at + 18], [0, 1]), r = s * 0.48;
          const d = `M${xy[0] - r},${xy[1] - r} h${2 * r} v${2 * r} h${-2 * r} Z`;
          marks.push(<path key={i} d={d} fill="none" stroke="#ffd84a" strokeWidth={10} strokeDasharray={`${8 * r * e} ${8 * r}`} strokeLinecap="round" />);
        }
        break;
      case "hand": {
        // anchored where its country stood at the gate (it pushes, then pulls back out of the frame)
        const hb = bodyOf(track, mk.name ?? "Russia");
        const q0 = hb ? poseAt(hb, 0) : null;
        const x0: [number, number] | null = q0 ? [lens.X(q0[0]), lens.Y(q0[1])] : null;
        // `ready`: the hand only slides in to where the hook's first frame has it (the loop's last frames), no push
        if (x0 && mk.ready) marks.push(<Hand key={i} x={x0[0] - s * 0.6} y={x0[1]} k={m.lerp([at, at + 16], [0, 0.4])} push={0} sc={s / 300} />);
        else if (x0) marks.push(<Hand key={i} x={x0[0] - s * 0.6} y={x0[1]} k={m.lerp([0, 10], [0.4, 1]) * (1 - m.lerp([at + 22, at + 40], [0, 1]))} push={ease(m.lerp([at - 6, at + 4], [0, 1])) - 0.35 * ease(m.lerp([at - 18, at - 8], [0, 1])) * (1 - ease(m.lerp([at - 6, at], [0, 1]))) - ease(m.lerp([at + 10, at + 24], [0, 1]))} sc={s / 300} />);
        break;
      }
      case "board": {
        const figs = Object.fromEntries(Object.entries((mk.figs ?? {}) as Record<string, string>).map(([kk, v]) => [kk, fig[v] ?? ""]));
        screen.push(<Leaderboard key={i} track={track} f={mk.hold ? 0 : mk.final ? track.frames - 1 : f} x={160} y={mk.y ?? 300} w={760}
          figs={mk.hold || (mk.figsAt && m.t < m.at(mk.figsAt, 0)) ? {} : figs} title={mk.text ?? "FARTHEST"} k={k} rowH={58} only={mk.only} />);
        break;
      }
      case "qboard":
        screen.push(<g key={i} opacity={k * (out ? 1 - m.lerp([out, out + 8], [0, 1]) : 1)}>
          <rect x={330} y={(mk.y ?? 300)} width={420} height={210} rx={26} fill="#2b2f4a" stroke={INK} strokeWidth={8} />
          <Txt x={540} y={(mk.y ?? 300) + 60} size={48} fill="#ffd84a">FARTHEST</Txt>
          <Txt x={540} y={(mk.y ?? 300) + 150 + m.wave(40, 6)} size={96} fill="#ffffff">?</Txt>
        </g>);
        break;
      case "flash": {
        const o = Math.max(0, 1 - (m.t - at) / 9);
        if (m.t >= at && o > 0) screen.push(<rect key={i} x={0} y={0} width={W} height={H} fill="#ffffff" opacity={0.75 * o} />);
        break;
      }
      case "note": {
        const fs = 44, w = text.length * fs * 0.62 + 50;
        screen.push(<Tag key={i} x={(W - w) / 2} y={mk.y ?? 1240} w={w} h={fs * 1.5} text={text} size={fs} bg="#3a5a7a" fg="#ffffff" k={k} rot={-2} out={out} />);
        break;
      }
      default: break;
    }
  });
  // grass and dust kicked up where a solid country scrapes the ground, as hard as it moves in the simulation (read from
  // the sim's own poses, frame to frame); nothing here moves a country
  const spray: React.ReactNode[] = [];
  track.bodies.forEach((b) => {
    if (!inFocus(b.name)) return;
    const q = poseAt(b, f), q0 = poseAt(b, Math.max(0, f - 3));
    const v = Math.hypot(q[0] - q0[0], q[1] - q0[1]) / 3; // sim units per sim frame
    const turn = Math.abs(q[2] - q0[2]) / 3;
    const pow = clamp01((v - 0.004) / 0.03);
    if (pow <= 0.02) return;
    const gx0 = lens.X(q[0]), gy0 = lens.Y(groundY(track, q[0]));
    for (let i = 0; i < 7; i++) {
      const age = ((m.t + i * 2.3 + b.place * 1.7) % 12) / 12;
      const back = 40 + 170 * age * (0.6 + 0.4 * ((i * 37) % 5) / 4);
      const up = 110 * Math.sin(Math.PI * Math.min(1, age * 1.3)) * (0.5 + ((i * 13) % 4) / 6);
      const r = (12 + (i % 3) * 7) * (1 - age * 0.5) * (s / 300);
      const green = turn < 0.01 || i % 2 === 0;
      spray.push(<circle key={`${b.slug}${i}`} cx={gx0 - back * 0.87 * (s / 300)} cy={gy0 - back * 0.5 * (s / 300) - up * (s / 300)} r={r}
        fill={green ? "#6fbf4a" : "#c9a06a"} stroke={INK} strokeWidth={2} opacity={pow * (1 - age)} />);
    }
  });
  return (
    <Stage p={p} bg="#8fd0f0" vignette={0.2}>
      <View zoom={1.01 + m.wave(150, 0.006)}>
        <g>
          <Hill track={track} lens={lens} t={m.t} gate={R.gate !== false} />
          <FinishLine track={track} lens={lens} flash={flash} label="" />
          {/* the spray behind the cut-outs, so it flies off their back edge and never covers a flag */}
          {spray}
          {/* `top`: countries the line is about, drawn over the rest so a bigger neighbour never hides them */}
          <RollRace track={{ ...track, bodies: track.bodies.filter((b) => !isTop(b.name) && !hidden(b.name) && (R.ghosts !== false || inFocus(b.name))) }} f={f} lens={lens} focus={R.focus} tags={R.tags ?? true} />
          {topNames.length ? <RollRace track={{ ...track, bodies: track.bodies.filter((b) => isTop(b.name)) }} f={f} lens={lens} focus={R.focus} tags={false} /> : null}
          {/* a top country's name tag sits one row above the others' (they share the start gate) */}
          {topNames.map((n) => {
            const b = bodyOf(track, n);
            const xy = pos(n);
            if (!b || !xy) return null;
            let reach = 0;
            for (const r of b.shape) for (const [px, py] of r) reach = Math.max(reach, Math.hypot(px!, py!) * s);
            return <Tag key={`top${n}`} x={Math.max(24, Math.min(W - 324, xy[0] - 150))} y={Math.max(24, xy[1] - Math.min(reach, 260) - 110 - 84)} w={300} h={72} size={46} text={b.label.toUpperCase()} bg="#fff6e6" />;
          })}
          {marks}
        </g>
      </View>
      <g>{screen}</g>
      {extra ? <g transform={`translate(0 ${refDy})`}>{extra}</g> : null}
    </Stage>
  );
};
const props = { RaceScene };
export default props;
