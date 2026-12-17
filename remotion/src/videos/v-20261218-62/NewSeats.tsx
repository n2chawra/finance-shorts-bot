// NewSeats: "बिल के बाद यूपी {fact11}, केरलम {fact12}: यूपी की नई सीटें ही केरलम की कुल से ज़्यादा।" UP's board rolls up from
// its old count to its new one on "यूपी" (after the bill) and UP lifts; Keralam's does the same on "केरलम"; then a
// tray slides up over the map: one chair for every ten seats (counted from the figures), UP's new chairs alone march
// into a row on "सीटें", Keralam's whole row marches in under it on "कुल", and on "ज़्यादा" UP's last chair punches
// while a dashed slot shows where Keralam's row runs out.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Board, Chair, F, MapView, SAND, TEAL, lerpFrame, states } from "./props";

type Params = { fig?: { up?: string; ker?: string; up0?: string; ker0?: string } };
const num = (s?: string) => parseFloat((s ?? "0").replace(/,/g, "")) || 0;
const roll = (from?: string, to?: string, k = 1) => String(Math.round(num(from) + (num(to) - num(from)) * k));

const NewSeats: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = (p.beat.params as Params).fig ?? {};
  const ba = m.at("new1", 0), up = m.at("new0", 8), ke = m.at("new2", 22), se = m.at("new3", 40), zy = m.at("new4", 56), na = m.at("new5", 34), ku = m.at("new6", 48);
  const nNew = Math.max(1, Math.round((num(f.up) - num(f.up0)) / 10));
  const nKer = Math.max(1, Math.round(num(f.ker) / 10));
  const gap = 900 / Math.max(nNew, nKer) > 170 ? 170 : 900 / Math.max(nNew, nKer);
  const x0 = 540 - ((Math.max(nNew, nKer) - 1) * gap) / 2;
  const tray = m.lerp([na - 16, na + 10], [0, 1]);
  const ku1 = m.lerp([up, up + 16], [0, 1]), ke1 = m.lerp([ke, ke + 16], [0, 1]);
  return (
    <Stage p={p} bg="#0f2235" vignette={0.35}>
      <View zoom={1.03 + m.wave(66, 0.01) + 0.04 * m.lerp([se, se + 20], [0, 1])}>
        <MapView frame={lerpFrame(F.india, F.up, 0.2)} states={states(
          { lift: 0.4 + 0.4 * m.lerp([up, up + 10], [0, 1]), trace: m.lerp([up, up + 16], [0, 1]) },
          { lift: 0.4 + 0.4 * m.lerp([ke, ke + 10], [0, 1]), trace: m.lerp([ke, ke + 16], [0, 1]) },
        )} dim={0.5} />
        <Alive x={300} y={330} hit={up + 16}><Board x={300} y={330} k={1} title="यूपी" value={m.t < up ? (f.up0 ?? "") : ku1 >= 1 ? (f.up ?? "") : roll(f.up0, f.up, ku1)} bg={TEAL} w={420} hit={m.pulse(up + 16, 10)} /></Alive>
        <Alive x={780} y={330} hit={ke + 16}><Board x={780} y={330} k={1} title="केरलम" value={m.t < ke ? (f.ker0 ?? "") : ke1 >= 1 ? (f.ker ?? "") : roll(f.ker0, f.ker, ke1)} bg={SAND} w={420} hit={m.pulse(ke + 16, 10)} /></Alive>
        <g transform={`translate(540 920) scale(${0.9 + 0.1 * tray}) translate(-540 -920)`} opacity={tray}>
          <rect x={50} y={640} width={980} height={560} rx={34} fill="#0f2235" opacity={0.9} stroke="#ffffff" strokeWidth={5} />
          <rect x={50} y={640} width={14} height={560} rx={7} fill={TEAL} />
          <Txt x={540} y={712} size={50} fill="#ffffff" weight={800}>यूपी की नई सीटें</Txt>
          {Array.from({ length: nNew }, (_, i) => {
            const k = m.pop(se - 4 + i * 3, 10);
            const cx = x0 + i * gap;
            return (
              <Alive key={i} x={cx} y={880} k={Math.min(1, k * 1.5)} hit={i === nNew - 1 ? zy + 2 : undefined} shadow={100}>
                <Chair x={cx - (1 - Math.min(1, k)) * 300} y={820} s={1.3} k={1} mp={false} tone={TEAL} />
              </Alive>
            );
          })}
          <Txt x={540} y={968} size={50} fill="#ffffff" weight={800}>केरलम की कुल सीटें</Txt>
          {Array.from({ length: nKer }, (_, i) => {
            const k = m.pop(ku - 4 + i * 3, 10);
            const cx = x0 + i * gap;
            return (
              <Alive key={i} x={cx} y={1136} k={Math.min(1, k * 1.5)} shadow={100}>
                <Chair x={cx - (1 - Math.min(1, k)) * 300} y={1076} s={1.3} k={1} mp={false} tone={SAND} />
              </Alive>
            );
          })}
          {nNew > nKer ? (
            <g opacity={m.lerp([zy - 2, zy + 6], [0, 1])} data-probe="skip">
              <rect x={x0 + nKer * gap - 75} y={1000} width={150 + (nNew - nKer - 1) * gap} height={150} rx={18} fill="none" stroke="#ffd84a" strokeWidth={8} strokeDasharray="18 12" />
              <line x1={x0 + (nNew - 1) * gap + 85} x2={x0 + (nNew - 1) * gap + 85} y1={760} y2={1150} stroke="#ffd84a" strokeWidth={6} opacity={0.9} strokeDasharray="10 10" />
            </g>
          ) : null}
          <rect x={50} y={640} width={980} height={560} rx={34} fill="none" stroke={INK} strokeWidth={3} />
        </g>
      </View>
    </Stage>
  );
};
export default NewSeats;
