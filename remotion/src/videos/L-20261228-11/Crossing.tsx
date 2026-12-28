// Japan's round: a huge city crossing under neon at night. The signal goes red, the bar's crates land across the street,
// Germany's flag blows away; crowds step off every corner, a commuter train slides over, umbrellas open, and still the
// crates loom over them all; the neon dies tower by tower. The headcount and the bar come from `params.fig`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Tag, View, motion, rng } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { CrateStack, FlagPole, GOLD, Peep, RED, Sky, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const NEON = ["#ff5d8f", "#4fd6e8", "#ffd84a", "#8a7bff", "#5fe08a", "#ff8f4a"];
const Crossing: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [], fig = P.fig ?? {};
  const cr = m.t - fOf(m, acts, "crates"), land = clamp01((cr + 9) / 9), ger = m.t - fOf(m, acts, "germany"), flag = m.pop(fOf(m, acts, "flag")), cross = m.t - fOf(m, acts, "cross"), tr = m.t - fOf(m, acts, "train"), um = m.t - fOf(m, acts, "umbrellas"), loom = ease(kAct(m, acts, "loom", 24)), dark = m.t - fOf(m, acts, "dark"), red = on(m, acts, "signal");
  const r = rng("tokyo28"), jolt = cr > 0 ? Math.sin(cr * 1.8) * 13 * Math.exp(-cr / 9) : 0;
  const towers = Array.from({ length: 11 }, (_, i) => ({ x: -90 + i * 190, w: 150 + r() * 44, h: 380 + r() * 260, c: i % 6, seed: r() }));
  return (
    <Stage p={p} bg="#1a1838" vignette={0.32}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + jolt + m.wave(230, 12)} cy={552 + jolt * 0.5}>
        <Sky t={m.t} top="#15122f" low="#5a3a78" clouds={0} />
        <g data-probe="skip">
          {towers.map((q, i) => { const off = dark >= i * 2.2; return <g key={i}><rect x={q.x} y={660 - q.h} width={q.w} height={q.h} fill={["#3a3768", "#463f78", "#2f3560"][i % 3]} stroke={INK} strokeWidth={7} />{Array.from({ length: Math.floor(q.h / 54) }, (_, a) => [0, 1, 2, 3].map((b) => <rect key={`${a}${b}`} x={q.x + 14 + b * (q.w / 4.4)} y={680 - q.h + a * 52} width={20} height={26} fill={off ? "#2a2850" : (a * 3 + b + i) % 4 ? "#ffe9a8" : "#5a578c"} />))}
            <rect x={q.x + q.w * 0.62} y={690 - q.h} width={46} height={q.h * 0.55} rx={8} fill={off ? "#2a2850" : NEON[q.c]} stroke={INK} strokeWidth={6} opacity={off || Math.sin(m.t / 9 + i * 2) > -0.85 ? 1 : 0.55} />{[0, 1, 2].map((j) => <path key={j} d={`M${q.x + q.w * 0.62 + 11},${716 - q.h + j * 64} h24 M${q.x + q.w * 0.62 + 23},${706 - q.h + j * 64} v34 M${q.x + q.w * 0.62 + 11},${738 - q.h + j * 64} h24`} stroke={off ? "#3a3768" : "#fffdf6"} strokeWidth={6} strokeLinecap="round" />)}</g>; })}
          {/* the flag down the front of a tower */}
          {flag > 0 ? <g transform="translate(812 170)"><rect x={-8} y={-8} width={336} height={226 * Math.min(1, flag)} fill={INK} /><g transform={`scale(1 ${Math.min(1, flag)})`}><FlagArt name="Japan" x={0} y={0} w={320} h={210} wave /></g></g> : null}
          {/* the railway bridge and its train */}
          <rect x={-300} y={560} width={2600} height={34} fill="#6b6f9a" stroke={INK} strokeWidth={7} />{[100, 640, 1240, 1800].map((x) => <rect key={x} x={x} y={592} width={36} height={130} fill="#565a86" stroke={INK} strokeWidth={6} />)}
          {tr >= 0 ? [0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${2000 - tr * 21 + i * 424} 556)`}><rect x={0} y={-112} width={412} height={110} rx={12} fill="#f4f8fb" stroke={INK} strokeWidth={8} /><rect x={0} y={-34} width={412} height={16} fill="#54b36a" />{[0, 1, 2, 3, 4].map((j) => <g key={j}><rect x={22 + j * 77} y={-94} width={58} height={50} rx={6} fill="#ffe9a8" stroke={INK} strokeWidth={5} /><circle cx={42 + j * 77} cy={-62} r={13} fill={["#c98d62", "#f0c39a", "#8d5a3a"][(i + j) % 3]} stroke={INK} strokeWidth={3} /><circle cx={63 + j * 77} cy={-58} r={12} fill={["#f0c39a", "#8d5a3a", "#e0a97a"][(i + j) % 3]} stroke={INK} strokeWidth={3} /></g>)}</g>) : null}
          <path d="M-300,700 H2300 V1300 H-300 Z" fill="#474a6e" stroke={INK} strokeWidth={7} />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${240 + i * 112},740 h58 L${196 + i * 120 + 70 - (6 - i) * 14},1080 h-84 L${240 + i * 112},740 Z`} fill="#f4f1e8" />)}
        </g>
        {/* the bar across the street, looming when even this crowd isn't enough */}
        {land > 0 ? <g transform={`translate(${1610 - loom * 60} ${724 + (1 - land) ** 2 * -1100}) scale(${1 + loom * 0.22})`}><CrateStack x={0} y={0} n={4} t={m.t} jump={clamp01(1 - cr / 24)} text={fig.bar} w={176} hit={fOf(m, acts, "loom")} /></g> : null}
        <FlagPole x={330} y={760} h={440} w={240} name="Germany" k={ger >= 0 ? 0 : 1} />
        {ger >= 0 && ger < 60 ? <g transform={`translate(${334 - ger * 13} ${330 - ger * 11}) rotate(${-ger * 7})`} data-probe="skip"><FlagArt name="Germany" x={0} y={0} w={240} h={160} wave /></g> : null}
        {/* the signal */}
        <g data-probe="skip"><rect x={588} y={470} width={20} height={320} fill="#8a8fa8" stroke={INK} strokeWidth={6} /><rect x={548} y={360} width={100} height={176} rx={14} fill="#22203a" stroke={INK} strokeWidth={7} /><circle cx={598} cy={404} r={31} fill={red && cross < 0 ? "#ff4b3e" : "#4b2a38"} /><circle cx={598} cy={490} r={31} fill={!red || cross >= 0 ? "#54d17a" : "#234434"} /></g>
        {/* the crowd: waiting on the corners, then all over the crossing */}
        {Array.from({ length: 54 }, (_, i) => { const q = rng(`c${i}`), side = i % 2 ? 1 : -1, row = i % 6, y = 800 + row * 40 + q() * 16, home = side < 0 ? 40 + q() * 480 : 1420 + q() * 460, go = Math.max(0, cross - q() * 14), x = home - side * go * (5.4 + q() * 2.6), s = 118 + row * 9, up = um >= 0 && i % 3 === 0 ? clamp01((um - (i % 9)) / 7) : 0;
          return { y, el: <g key={i}><Peep x={x} y={y} s={s} i={i * 5} walk={go > 0 ? m.t * 0.7 : 0} hop={go > 0 ? Math.abs(Math.sin(m.t / 4 + i)) * 5 : 0} up={up * 0.7} />{up > 0 ? <g transform={`translate(${x + s * 0.16} ${y - s * 0.86}) scale(${up})`} data-probe="skip"><line x1={0} y1={0} x2={0} y2={-s * 0.55} stroke={INK} strokeWidth={6} /><path d={`M${-s * 0.62},${-s * 0.42} Q0,${-s * 1.15} ${s * 0.62},${-s * 0.42} Q${s * 0.4},${-s * 0.56} ${s * 0.2},${-s * 0.42} Q0,${-s * 0.56} ${-s * 0.2},${-s * 0.42} Q${-s * 0.4},${-s * 0.56} ${-s * 0.62},${-s * 0.42} Z`} fill={NEON[i % 6]} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g> : null}</g> }; }).sort((a, b) => a.y - b.y).map((q) => q.el)}
        {on(m, acts, "cross") ? <Tag x={436} y={226} w={360} h={112} text={fig.pop ?? ""} size={78} bg="#fffaf0" k={m.pop(fOf(m, acts, "train"))} hit={fOf(m, acts, "loom")} /> : null}
        {dark > 0 ? <rect x={-400} y={-400} width={2800} height={2000} fill="#0d0c20" opacity={0.42 * clamp01(dark / 24)} data-probe="skip" /> : null}
        {red && cross < 0 ? <circle cx={598} cy={404} r={64} fill={RED} opacity={0.3 + m.wave(16, 0.1)} data-probe="skip" /> : null}{um >= 0 ? <g data-probe="skip" stroke="#9fc4ff" strokeWidth={4} opacity={0.45}>{Array.from({ length: 40 }, (_, i) => { const x = (i * 157) % 2100 - 60, y = ((m.t * 26 + i * 97) % 1100) - 60; return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 46} />; })}</g> : null}
        {flag < 0 ? <circle r={1} fill={GOLD} /> : null}
      </View>
    </Stage>
  );
};
export default Crossing;
