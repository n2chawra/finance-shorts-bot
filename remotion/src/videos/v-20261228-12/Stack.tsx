// Stack (the turn): "So stack their people instead. The Spanish tower leads, but India's climbs past it, past Arabic,"
// Over the dimmed world map, on "stack" people pile up into towers on each block's colour, rising one after another on
// "stack" and "people" (heights from the population table in params.data, summed over each block's members, on the scale
// Payoff shares); on "Spanish" the orange tower tops out highest and on "leads" its flag goes up with a LEADS stamp; on
// "climbs" India's tower, its flag on top, climbs beside them, the camera tilting up with it, and passes the Spanish top
// and then on "Arabic" the gold one. No figure is drawn.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { ImpactRing, Stamp } from "../../flat/life";
import { AR, BLOCK_COL, INDIA, Map, PT, SEA, SP, TOWER_BASE, Tower, WORLD, block, membersOf, sumOf, towerH, type Data } from "./props";

export const TX = { sp: 180, ar: 375, pt: 590, india: 820, china: 820 };

const Stack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const d = (p.beat.params as { data?: Data }).data;
  const st = m.at("stack", 10), pe = m.at("people", 23), sp = m.at("spanish", 59), le = m.at("leads", 80), cl = m.at("climbs", 110), ar = m.at("arabic", 151);
  const S = sumOf(d?.pop, membersOf(d, "spanish", SP)), A = sumOf(d?.pop, membersOf(d, "arabic", AR)), P = sumOf(d?.pop, membersOf(d, "portuguese", PT)), I = sumOf(d?.pop, ["India"]), C = sumOf(d?.pop, ["China"]);
  const top = Math.max(I, C, S + A + P, 1);
  const H = (v: number) => towerH(v, top);
  // India's tower: level with the Spanish top a little after "climbs", just past the gold top on "Arabic"
  const iH = m.lerp([cl, cl + 22], [0, H(S) * 1.03]) + m.lerp([ar - 10, ar + 8], [0, H(Math.max(S, A)) * 1.08 - H(S) * 1.03]);
  const lineAt = (v: number) => TOWER_BASE - H(v);
  return (
    <Stage p={p} bg={SEA} vignette={0.32}>
      <View zoom={1.1 - 0.06 * m.lerp([cl, ar + 8], [0, 1]) + m.wave(80, 0.008)} cy={1100}>
        <Map f={WORLD} colors={{ ...block(SP, BLOCK_COL.spanish!, m.t), ...block(AR, BLOCK_COL.arabic!, m.t), ...block(PT, BLOCK_COL.portuguese!, m.t), India: { fill: INDIA, k: 1 } }} political={0.06} />
        <rect x={0} y={0} width={1080} height={1920} fill="#0d1b2a" opacity={0.5 * m.lerp([0, st + 8], [0, 1])} />
        <rect x={0} y={TOWER_BASE} width={1080} height={20} fill={INK} opacity={0.5 * m.lerp([0, st + 8], [0, 1])} />
        <Tower x={TX.sp} base={TOWER_BASE} h={H(S)} k={m.lerp([st, sp + 4], [0, 1])} color={BLOCK_COL.spanish!} label="SPANISH" t={m.t} flag={m.t >= le} />
        <Tower x={TX.ar} base={TOWER_BASE} h={H(A)} k={m.lerp([st + 6, pe + 26], [0, 1])} color={BLOCK_COL.arabic!} label="ARABIC" t={m.t} ly={118} />
        <Tower x={TX.pt} base={TOWER_BASE} h={H(P)} k={m.lerp([pe, pe + 24], [0, 1])} color={BLOCK_COL.portuguese!} label="PORTUGUESE" t={m.t} />
        {m.t >= cl - 2 ? <Tower x={TX.india} base={TOWER_BASE} h={Math.max(1, iH)} k={1} color={INDIA} label="INDIA" t={m.t} flag flagName="India" /> : null}
        <ImpactRing x={TX.india} y={TOWER_BASE - iH} r={90} p={m.lerp([ar, ar + 16], [0, 1])} color="#ffffff" />
        <ImpactRing x={TX.india} y={TOWER_BASE - iH} r={90} p={m.lerp([cl + 20, cl + 36], [0, 1])} color="#ffffff" />
        {/* the line India's top has to beat: the leader's top, dashed across */}
        {m.t >= le ? <line x1={60} x2={1000} y1={lineAt(S)} y2={lineAt(S)} stroke="#ffffff" strokeWidth={5} strokeDasharray="18 14" opacity={0.7 * (1 - m.lerp([ar, ar + 10], [0, 1]))} /> : null}
        <Stamp x={TX.sp + 60} y={lineAt(S) - 150} text="LEADS" size={60} rot={-8} k={m.lerp([le - 2, le + 4], [0, 1]) * (1 - m.lerp([cl + 16, cl + 24], [0, 1]))} hit={le} />
      </View>
    </Stage>
  );
};
export default Stack;
