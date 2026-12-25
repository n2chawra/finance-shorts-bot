// The Vatican's whole border on foot: an old brick wall with a great dome behind it. A walker with a measuring wheel
// sets off at breakfast and is back before lunch: the wall scrolls past, the sun climbs, the rope pays out behind.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { FlagPole, HeightPost, RED, Wheel, clamp01, ease, fOf, kAct, on, stride, zoomOf, type Any } from "./props";

const Wall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const P = p.beat.params as Any, acts: Any[] = P.acts ?? [];
  const f = fOf(m, acts, "walk"), stop = fOf(m, acts, "lunch"), went = Math.max(0, Math.min(m.t, stop) - f) * 9.5, going = m.t > f && m.t < stop;
  const sun = ease(kAct(m, acts, "sun", 60)), table = ease(kAct(m, acts, "lunch", 14)), wx = 720, G = 800;
  const guard = kAct(m, acts, "guard", 12);
  return (
    <Stage p={p} bg="#f7d9a8" vignette={0.24}>
      <View zoom={zoomOf(m, P.camera)} cx={960 + m.wave(200, 16)}>
        <rect x={-300} y={-200} width={2600} height={1100} fill="#a9d8ea" /><rect x={-300} y={-200} width={2600} height={1100} fill="#f7c98f" opacity={0.75 * (1 - sun)} />
        <circle cx={300 + 900 * sun} cy={560 - 400 * Math.sin((0.15 + 0.35 * sun) * Math.PI)} r={74} fill="#fff0a8" stroke="#ffd84a" strokeWidth={8} />
        {/* the dome and the roofs, sliding slower than the wall */}
        <g transform={`translate(${-went * 0.12} 0)`}>
          <g transform="translate(1040 470)"><rect x={-250} y={-20} width={500} height={150} fill="#e8d8b8" stroke={INK} strokeWidth={7} />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-228 + i * 60} y={0} width={30} height={96} rx={14} fill="#b99e74" stroke={INK} strokeWidth={4} />)}<path d="M-180,-20 Q-180,-240 0,-262 Q180,-240 180,-20 Z" fill="#8fa9b8" stroke={INK} strokeWidth={8} />{[-110, -56, 0, 56, 110].map((x) => <path key={x} d={`M${x * 1.4},-22 Q${x * 1.3},-190 ${x * 0.16},-258`} fill="none" stroke="#6d8796" strokeWidth={8} />)}<rect x={-34} y={-318} width={68} height={62} rx={8} fill="#e8d8b8" stroke={INK} strokeWidth={6} /><circle cx={0} cy={-334} r={18} fill="#ffd84a" stroke={INK} strokeWidth={5} /></g>
          {[380, 640, 1420, 1690, 1960].map((x, i) => <g key={x}><path d={`M${x},590 V${470 - (i % 2) * 40} h40 V590 Z`} fill="#4f8a55" stroke={INK} strokeWidth={5} /><ellipse cx={x + 20} cy={450 - (i % 2) * 40} rx={34} ry={96} fill="#4f8a55" stroke={INK} strokeWidth={6} /></g>)}
          <FlagPole x={760} y={580} h={280} w={150} name="Vatican" k={kAct(m, acts, "flag", 16)} />
        </g>
        {/* the wall, brick by brick, scrolling as he walks */}
        <rect x={-300} y={560} width={2600} height={250} fill="#c98d5e" stroke={INK} strokeWidth={8} />
        <g>{Array.from({ length: 5 }, (_, r) => Array.from({ length: 25 }, (_, i) => { const x = ((((i * 104 + (r % 2) * 52 - went) % 2600) + 2600) % 2600) - 320; return <rect key={`${r}${i}`} x={x} y={570 + r * 48} width={98} height={42} rx={5} fill={(i * 3 + r * 5) % 4 ? "#d99c6a" : "#b97a4d"} stroke="#8a5a38" strokeWidth={3} />; }))}</g>
        <rect x={-300} y={540} width={2600} height={30} fill="#e8d8b8" stroke={INK} strokeWidth={6} />
        {[0, 1].map((i) => { const x = ((((i * 1300 + 1500 - went) % 2600) + 2600) % 2600) - 320; return <g key={i}><rect x={x} y={500} width={150} height={310} fill="#d8a878" stroke={INK} strokeWidth={8} /><rect x={x - 12} y={476} width={174} height={34} fill="#e8d8b8" stroke={INK} strokeWidth={6} /><rect x={x + 52} y={590} width={46} height={80} rx={22} fill="#4a3a30" stroke={INK} strokeWidth={6} /></g>; })}
        <rect x={-300} y={G + 6} width={2600} height={500} fill="#a7a1a0" stroke={INK} strokeWidth={7} />
        {Array.from({ length: 34 }, (_, i) => { const x = ((((i * 160 - went) % 2720) + 2720) % 2720) - 380, y = G + 30 + (i % 3) * 60; return <ellipse key={i} cx={x} cy={y} rx={56} ry={13} fill="#c0bab6" stroke="#8b8583" strokeWidth={3} />; })}
        {on(m, acts, "walk") ? <g data-probe="skip"><line x1={Math.max(-300, wx - went)} y1={G + 70} x2={wx + 60} y2={G + 70} stroke={INK} strokeWidth={22} strokeLinecap="round" /><line x1={Math.max(-300, wx - went)} y1={G + 70} x2={wx + 60} y2={G + 70} stroke={RED} strokeWidth={14} strokeLinecap="round" /></g> : null}
        {guard > 0 ? <Char x={330} y={G + 50 + (1 - ease(guard)) * 300} s={104} outfit="suit" top="#f2b544" pants="#2f5fae" hair="cap" hairColor="#24344f" skin="#e8b48c" face="smirk" look={[1, 0]} armR={[20, 168]} armL={[10, 14]} /> : null}
        <Wheel x={wx + 118} y={G + 70} roll={went} hand={[wx + 34, G - 66]} r={42} />
        <Char x={wx} y={G + 74 + stride(m.t, going).bob} s={122} who="rohan" face={table > 0 ? "grin" : "happy"} look={[1, 0]} armR={[54, 72]} armL={stride(m.t, going).armL} />
        {table > 0 ? <g transform={`translate(1250 ${G + 80 + (1 - table) * 300})`}><rect x={-120} y={-120} width={240} height={18} fill="#fbf4e2" stroke={INK} strokeWidth={6} /><path d="M-120,-104 q30,44 60,0 t60,0 t60,0 t60,0" fill={RED} stroke={INK} strokeWidth={5} /><line x1={0} y1={-90} x2={0} y2={0} stroke={INK} strokeWidth={14} /><ellipse cx={-30} cy={-130} rx={62} ry={16} fill="#f2c230" stroke={INK} strokeWidth={5} />{[-60, -30, -4].map((x) => <circle key={x} cx={x} cy={-134} r={7} fill={RED} />)}<path d="M66,-120 v-40 q0,-14 -14,-30 h52 q-14,16 -14,30 v40 Z" fill="#8fd0ec" stroke={INK} strokeWidth={5} />{[0, 1].map((i) => <path key={i} d={`M${-50 + i * 40},-156 q12,-18 0,-34 q-12,-16 0,-32`} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.6 + 0.3 * Math.sin(m.t / 8 + i)} strokeLinecap="round" />)}</g> : null}
        {on(m, acts, "post") ? <HeightPost x={1580} y={G + 60} h={260} w={260} text={P.fig?.len ?? ""} k={kAct(m, acts, "post", 12)} hit={fOf(m, acts, "post")} /> : null}
        <g opacity={clamp01(kAct(m, acts, "pigeons", 6))}>{[0, 1, 2, 3].map((i) => { const u = Math.max(0, m.t - fOf(m, acts, "pigeons")); return <path key={i} d={`M${980 + i * 70 + u * 7 - 26},${760 - u * (5 + i)} q26,${-24 * Math.cos(m.t / 2 + i)} 26,0 q0,${-24 * Math.cos(m.t / 2 + i)} 26,0`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />; })}</g>
      </View>
    </Stage>
  );
};
export default Wall;
