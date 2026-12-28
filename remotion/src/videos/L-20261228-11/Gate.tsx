// The photo finishes: a stadium gate at night. A country's people stream through the turnstile and fill a tall glass tank
// with heads; the red bar is fixed on the glass. The tank stops under the bar (lamp red, gate shut) or slops over it (lamp
// green, gate open). The margin is Python's (`params.fig.miss`); the tank only shows over or under.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Glow, INK, Limb, Stage, Tag, Txt, View, motion, rng } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Crowd, GOLD, Peep, RED, Sky, clamp01, ease, fOf, kAct, on, zoomOf, type Any } from "./props";

const TX = 1130, TW = 330, BOT = 800, BAR = 380;
const Gate: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const st = acts.find((a) => a.do === "stream"), v = acts.find((a) => a.do === "verdict"), ok = !!v?.ok, vk = kAct(m, acts, "verdict", 10);
  const s0 = fOf(m, acts, "stream"), sEnd = Math.max(s0 + 20, fOf(m, acts, "verdict"));
  const lvl = 0.34 + ((st?.to ?? 0.9) - 0.34) * ease((m.t - s0) / (sEnd - s0));
  const barY = P.raised ? BAR : BAR + 190 * (1 - ease(kAct(m, acts, "raise", 18)));
  const top = BOT - (BOT - BAR) * lvl + (vk > 0 ? 0 : 0);
  const ban = m.pop(fOf(m, acts, "banner")), open = ease(Math.max(kAct(m, acts, "open", 14), ok ? kAct(m, acts, "verdict", 14) : 0)), shut = ease(kAct(m, acts, "shut", 9)), spill = kAct(m, acts, "spill", 30), cheer = on(m, acts, "cheer") ? 1 : 0;
  const run = kAct(m, acts, "runner", 26), going = m.t >= s0 && m.t < sEnd + 8;
  const r = rng("tank");
  const heads = Array.from({ length: 15 * 9 }, (_, i) => ({ x: TX - TW / 2 + 24 + (i % 9) * 35.5 + (Math.floor(i / 9) % 2) * 9, row: Math.floor(i / 9), c: Math.floor(r() * 6), h: r() }));
  const SK = ["#8d5a3a", "#c98d62", "#f0c39a", "#6b4128", "#e0a97a", "#a86f48"], HA = [INK, "#8a5a2e", RED, GOLD, "#3f8fb5", INK];
  return (
    <Stage p={p} bg="#1b2247" vignette={0.3}>
      <View zoom={zoomOf(m, P.camera)} cx={980 + m.wave(200, 14)} cy={545}>
        <Sky t={m.t} top="#141a3a" low="#4a3f7a" clouds={2} />
        <g data-probe="skip">
          <path d="M-300,560 Q960,250 2220,560 V820 H-300 Z" fill="#4b5488" stroke={INK} strokeWidth={7} />{Array.from({ length: 20 }, (_, i) => <line key={i} x1={-200 + i * 124} x2={-200 + i * 124} y1={560 - 150 * Math.sin((i / 19) * Math.PI)} y2={820} stroke="#333b6b" strokeWidth={12} />)}
          {[250, 700, 1560, 1840].map((x, i) => <g key={x}><rect x={x - 8} y={130} width={16} height={330} fill="#8a8fa8" stroke={INK} strokeWidth={5} /><rect x={x - 66} y={96} width={132} height={64} rx={8} fill="#fff7cf" stroke={INK} strokeWidth={6} /><Glow x={x} y={128} r={150 + m.wave(40, 5, i)} color="#fff2b0" o={0.5} /></g>)}
          <rect x={-300} y={800} width={2600} height={500} fill="#6d6f94" stroke={INK} strokeWidth={7} />{Array.from({ length: 17 }, (_, i) => <path key={i} d={`M${-260 + i * 150},806 l-60,330`} stroke="#585a7e" strokeWidth={5} />)}
        </g>
        {/* the gate: two posts, a lintel, the banner, the turnstile, the shutter */}
        <Block x={560} y={330} w={56} h={480} fill="#d9533f" /><Block x={850} y={330} w={56} h={480} fill="#d9533f" /><Block x={530} y={270} w={406} h={78} fill="#fbf4e2" shadow="bottom" />
        <Txt x={733} y={311} size={46} fill={INK}>ESTIMATE</Txt>
        <rect x={619} y={350 + 0} width={228} height={Math.max(0, 440 * shut)} fill="#a9adc4" stroke={INK} strokeWidth={6} data-probe="skip" />{shut > 0 ? Array.from({ length: 9 }, (_, i) => (350 + i * 48 < 350 + 440 * shut ? <line key={i} x1={620} x2={846} y1={350 + i * 48} y2={350 + i * 48} stroke={INK} strokeWidth={4} /> : null)) : null}
        {ban > 0 ? <g transform={`translate(733 ${352 - (1 - ban) * 260}) scale(1 ${Math.min(1.05, ban)}) skewX(${m.wave(46, 2)})`} data-probe="skip"><rect x={-104} y={0} width={208} height={146} fill={INK} /><FlagArt name={P.who} x={-98} y={6} w={196} h={134} wave /></g> : null}
        {/* people streaming in from the left, through, and up the chute into the tank */}
        <Crowd x={-20} y={812} w={520} rows={3} per={8} s={150} t={m.t} cheer={cheer} seed={`q${P.who}`} dy={42} />
        {going ? Array.from({ length: 11 }, (_, i) => { const u = ((m.t * 0.022 + i / 11) % 1), x = 470 + u * 560, up = clamp01((u - 0.68) / 0.32); return <Peep key={i} x={x} y={842 - up * 90 - Math.sin(up * Math.PI) * 60} s={150 - up * 60} i={i * 5 + 1} up={0.3 + up} walk={m.t * 0.6} />; }) : null}
        {run > 0 && run < 1 ? <Peep x={300 + run * 730} y={860 - Math.abs(Math.sin(run * 22)) * 16} s={210} i={3} up={0.7} walk={m.t * 1.1} /> : null}
        <g transform={`translate(733 700) rotate(${going ? m.t * 9 : open * 80})`} data-probe="skip">{[0, 120, 240].map((a) => <g key={a} transform={`rotate(${a})`}><rect x={0} y={-8} width={86} height={16} rx={8} fill={GOLD} stroke={INK} strokeWidth={5} /></g>)}<circle r={18} fill="#8a8fa8" stroke={INK} strokeWidth={6} /></g>
        {/* the tank of heads and the bar on the glass */}
        <g data-probe="skip">
          <rect x={TX - TW / 2 - 14} y={250} width={TW + 28} height={BOT - 236} rx={18} fill="#bfe3f2" opacity={0.32} />
          {heads.map((q, i) => { const y = BOT - 22 - q.row * 33; return y > top + 6 ? <g key={i} transform={`translate(${q.x} ${y + Math.sin(m.t / 5 + i) * 2.5 - cheer * Math.abs(Math.sin(m.t / 4 + i)) * 10})`}><circle r={18} fill={SK[q.c]} stroke={INK} strokeWidth={4} /><path d="M-18,-1 A18,18 0 0 1 18,-1 Q0,-12 -18,-1 Z" fill={HA[(q.c + i) % 6]} /><circle cx={-6} cy={3} r={2.6} fill={INK} /><circle cx={6} cy={3} r={2.6} fill={INK} /></g> : null; })}
          {spill > 0 && spill < 1 ? Array.from({ length: 12 }, (_, i) => { const q = spill * 30, d = i % 2 ? 1 : -1; return <circle key={i} cx={TX + d * (TW / 2 + 8 + q * (2 + (i % 5)))} cy={BAR - 10 - q * (6 - (i % 4)) + q * q * 0.5} r={16} fill={SK[i % 6]} stroke={INK} strokeWidth={4} />; }) : null}
          <rect x={TX - TW / 2 - 14} y={250} width={TW + 28} height={BOT - 236} rx={18} fill="none" stroke={INK} strokeWidth={10} /><path d={`M${TX - TW / 2 + 12},290 V760`} stroke="#ffffff" strokeWidth={10} opacity={0.6} strokeLinecap="round" />
          <Limb a={[TX - TW / 2 - 56, barY]} b={[TX + TW / 2 + 56, barY]} w={18} color={RED} />
        </g>
        <Tag x={TX + TW / 2 + 62} y={barY - 38} w={140} h={74} text="BAR" size={48} bg={RED} fg="#ffffff" />
        {/* the lamp and the margin */}
        <g data-probe="skip"><rect x={TX - 42} y={160} width={84} height={84} rx={16} fill="#33385e" stroke={INK} strokeWidth={7} /><circle cx={TX} cy={202} r={29} fill={vk > 0 ? (ok ? "#54d17a" : "#ff4b3e") : "#6d6f94"} stroke={INK} strokeWidth={5} /></g>{vk > 0 ? <Glow x={TX} y={202} r={170} color={ok ? "#54d17a" : "#ff4b3e"} o={0.7 * vk} /> : null}
        {vk > 0 ? <Tag x={TX + TW / 2 + 40} y={barY + 74} w={Math.max(250, (P.fig?.miss?.length ?? 0) * 46 + 60)} h={104} text={P.fig?.miss ?? ""} size={72} bg={ok ? "#54d17a" : GOLD} k={m.pop(fOf(m, acts, "verdict"))} hit={fOf(m, acts, "shut")} /> : null}
        {vk > 0 ? <Tag x={TX + TW / 2 + 40} y={barY + 190} w={250} h={66} text={ok ? "TO SPARE" : "SHORT"} size={42} bg="#fffaf0" k={m.pop(fOf(m, acts, "verdict") + 5)} /> : null}
        {cheer ? Array.from({ length: 14 }, (_, i) => { const q = m.t - fOf(m, acts, "cheer"), v0 = 15 + (i % 5) * 3; return <path key={i} d="M-24,8 h48 l-8,-6 q-4,-22 -16,-22 t-16,22 Z" transform={`translate(${40 + i * 62 + q * ((i % 3) - 1) * 2} ${640 - v0 * q + 0.55 * q * q}) rotate(${q * 8 * ((i % 2) * 2 - 1)})`} fill={HA[(i + 2) % 6]} stroke={INK} strokeWidth={4} data-probe="skip" />; }) : null}
      </View>
    </Stage>
  );
};
export default Gate;
