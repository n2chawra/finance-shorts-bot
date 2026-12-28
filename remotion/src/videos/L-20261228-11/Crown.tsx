// The crown changes heads: a stone podium in a square hung with flags. China takes the gold crown, calendar pages stream
// past, India climbs the other side and the crown flies across. The year it happened comes from `params.fig.year`.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, Tag, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { Crowd, Dust, GOLD, Houses, RED, Sky, Token, clamp01, ease, fOf, kAct, on, tokenH, zoomOf, type Any } from "./props";

const LIST = ["Brazil", "France", "Japan", "Nigeria", "Canada", "Mexico", "Indonesia", "Germany", "Kenya", "Australia"];
const Crown: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const cr = m.pop(fOf(m, acts, "crown")), ch = kAct(m, acts, "china", 18), pg = m.t - fOf(m, acts, "pages"), cl = kAct(m, acts, "climb", 26), sw = ease(kAct(m, acts, "swap", 20)), fl = kAct(m, acts, "flags", 30), done = sw >= 1;
  const hC = tokenH("China", 330), hI = tokenH("India", 330);
  // China steps from the ground to the top; when the crown goes it steps down one, and India comes up to the top
  const cx = 1500 - 430 * ease(ch) + 250 * sw, cy = 830 - 300 * ease(ch) + 150 * sw, ix = 330 + 250 * ease(cl) + 250 * sw, iy = 830 - 150 * ease(cl) - 150 * sw;
  const hopC = Math.abs(Math.sin(ch * Math.PI * 2)) * 60, hopI = Math.abs(Math.sin(cl * Math.PI * 2)) * 60;
  const kx0 = ch > 0.9 ? cx : 960, ky0 = ch > 0.9 ? cy - hC - 6 : 470, kx = kx0 + (ix - kx0) * sw, ky = ky0 + (iy - hI + 14 - ky0) * sw - Math.sin(sw * Math.PI) * 170;
  return (
    <>
    <Stage p={p} bg="#ffe7c2" vignette={0.26}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(230, 12)} cy={556}>
        <Sky t={m.t} top="#6fb4e0" low="#ffe9c9" sun={[960, 230, 62]} />
        <g data-probe="skip"><Houses x={-80} y={700} n={18} w={120} h={250} seed="square" />
          {LIST.map((n, i) => { const x = 80 + i * 196, k = ease(clamp01(fl * 2 - i * 0.1)); return <g key={n}><line x1={x} y1={760} x2={x} y2={270} stroke={INK} strokeWidth={13} /><line x1={x} y1={760} x2={x} y2={270} stroke="#e6dcc4" strokeWidth={6} /><circle cx={x} cy={264} r={11} fill={GOLD} stroke={INK} strokeWidth={5} /><g transform={`translate(0 ${(1 - k) * 330})`}><FlagArt name={n} x={x + 5} y={280} w={132} h={88} wave /></g></g>; })}
          <rect x={-300} y={740} width={2600} height={560} fill="#d8c39a" stroke={INK} strokeWidth={8} />{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${-300 + i * 180},744 l${(i - 7) * 26},520`} stroke="#b9a274" strokeWidth={6} />)}{[812, 900, 1000].map((y) => <line key={y} x1={-300} x2={2300} y1={y} y2={y} stroke="#b9a274" strokeWidth={6} />)}</g>
        <Crowd x={-10} y={800} w={430} rows={2} per={5} s={138} t={m.t} cheer={done ? 1 : 0.1} seed="sql" back /><Crowd x={1530} y={800} w={430} rows={2} per={5} s={138} t={m.t} cheer={done ? 1 : 0.1} seed="sqr" back />
        {/* the podium: three stone steps */}
        <g data-probe="skip"><rect x={440} y={680} width={1040} height={170} fill="#cfc8bc" stroke={INK} strokeWidth={9} /><rect x={700} y={530} width={520} height={320} fill="#e6e0d2" stroke={INK} strokeWidth={9} /><rect x={1160} y={534} width={56} height={312} fill="#c4bcab" /><path d="M700,570 h520 M440,720 h260 M1220,720 h260" stroke="#b0a793" strokeWidth={8} /><path d={`M960,628 l22,46 l50,6 l-37,34 l10,50 l-45,-25 l-45,25 l10,-50 l-37,-34 l50,-6 Z`} fill={GOLD} stroke={INK} strokeWidth={7} strokeLinejoin="round" /></g>
        {cl > 0 ? <Token id="cri" name="India" x={ix} y={iy - hopI * (cl < 1 ? 1 : 0)} size={330} mood={done ? "grin" : "neutral"} rot={m.wave(60, 1.5)} /> : null}
        {ch > 0 ? <Token id="crc" name="China" x={cx} y={cy - hopC * (ch < 1 ? 1 : 0)} size={330} mood={sw > 0.1 ? "sad" : ch >= 1 ? "proud" : "happy"} rot={m.wave(60, 1.5, 2)} /> : null}
        {ch <= 0.9 ? <g data-probe="skip"><path d="M850,530 q-16,-54 28,-56 h164 q44,2 28,56 Z" fill={RED} stroke={INK} strokeWidth={8} /></g> : null}
        {cr > 0 ? <g transform={`translate(${kx} ${ky - (1 - cr) * 420}) rotate(${sw * 360 + m.wave(40, 3)}) scale(${ch > 0.9 ? 1 : 1.35 + 0.0 * cr})`} data-probe="skip"><path d="M-78,0 L-92,-92 L-44,-48 L0,-116 L44,-48 L92,-92 L78,0 Z" fill={GOLD} stroke={INK} strokeWidth={8} strokeLinejoin="round" /><rect x={-80} y={-14} width={160} height={28} rx={8} fill="#e8a92e" stroke={INK} strokeWidth={7} />{[-92, 0, 92].map((x) => <circle key={x} cx={x} cy={x ? -96 : -120} r={13} fill={RED} stroke={INK} strokeWidth={5} />)}{[-44, 0, 44].map((x, i) => <circle key={x} cx={x} cy={0} r={8} fill={["#4fd6e8", RED, "#5fe08a"][i]} stroke={INK} strokeWidth={4} />)}</g> : null}
        <Dust x={960} y={530} k={clamp01((m.t - fOf(m, acts, "crown") - 5) / 20)} w={240} />
        {pg > 0 && pg < 90 ? <g data-probe="skip">{Array.from({ length: 16 }, (_, i) => { const q = pg * 1.0 - i * 2.4; if (q < 0) return null; const x = -120 + q * 34, y = 330 + ((i * 97) % 330) + Math.sin(q / 5 + i) * 34; return x > 2100 ? null : <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(q / 4 + i) * 26})`}><rect x={-42} y={-50} width={84} height={100} fill="#fffdf6" stroke={INK} strokeWidth={6} /><rect x={-42} y={-50} width={84} height={26} fill={RED} stroke={INK} strokeWidth={5} />{[0, 1, 2].map((a) => [0, 1, 2].map((b) => <rect key={`${a}${b}`} x={-30 + b * 23} y={-14 + a * 20} width={13} height={11} fill="#a9a08a" />))}</g>; })}</g> : null}
        {on(m, acts, "swap") ? <Tag x={810} y={690} w={300} h={118} text={P.fig?.year ?? ""} size={88} bg="#fffaf0" k={m.pop(fOf(m, acts, "swap") + 8)} hit={fOf(m, acts, "flags")} /> : null}
      </View>
    </Stage>
    {P.source ? <SourceLine p={p} y={842} /> : null}
    </>
  );
};
export default Crown;
