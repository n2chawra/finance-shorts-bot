// Tickets (the cause): "कैसे? देश भर में तेलुगु टिकट तमिल से ज़्यादा बिके, {fact6}, और हर टिकट औसतन {tick_diff} महँगा," Two ticket
// windows on the map, Telugu's on Andhra Pradesh and Tamil's on Tamil Nadu, slide open on "कैसे?"; tickets pour out of
// both on "टिकट", Telugu's pile rising higher with its count board; on "हर" the camera goes close on one ticket of each,
// and on "महँगा," the Telugu ticket's gold tag rolls up the extra each ticket cost.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, STROKE, Txt, motion } from "../../flat/kit";
import { useAt } from "../../flat/map";
import { At, Board, CITY, FlyTickets, type M, MapBeat, Stack, Window, hindiStates, lit, paramsOf } from "./props";

const BigTicket: React.FC<{ x: number; y: number; name: string; k: number; t: number; tone: string; tag?: string; tagK?: number }> = ({ x, y, name, k, t, tone, tag, tagK = 0 }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y + 3 * Math.sin(t / 8)}) rotate(${-6 + 2 * Math.sin(t / 11)}) scale(${s})`}>
      <path d="M-170 -90 L170 -90 L170 -30 A30 30 0 0 0 170 30 L170 90 L-170 90 L-170 30 A30 30 0 0 0 -170 -30 Z" fill={tone} stroke={INK} strokeWidth={STROKE} />
      <line x1={90} y1={-84} x2={90} y2={84} stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
      <Txt x={-40} y={0} size={56} fill={INK} weight={800}>{name}</Txt>
      {tag && tagK > 0 ? (
        <g transform={`translate(60 -170) scale(${Math.min(1.05, tagK)})`} opacity={Math.min(1, tagK * 2)}>
          <rect x={-tag.length * 17 - 40} y={-44} width={tag.length * 34 + 80} height={88} rx={16} fill="#ffcd3a" stroke={INK} strokeWidth={STROKE} />
          <Txt x={0} y={0} size={58} fill="#b3261e" weight={800}>{`+${tag}`}</Txt>
        </g>
      ) : null}
    </g>
  );
};

const TEL_H = 440; // the Telugu pile at its full height (px, picture only)

/** Both ticket piles on one floor by the Chennai coast (Tamil's on Tamil Nadu, Telugu's in the sea beside it), fed by
 *  tickets flying from their windows; the count board swings onto Telugu's pile. */
const Piles: React.FC<{ m: M; fig: Record<string, string>; labels: Record<string, string> }> = ({ m, fig, labels }) => {
  const proj = useAt();
  const c = proj(CITY.Chennai!), v = proj(CITY.Vijayawada!), d = proj(CITY.Madurai!);
  if (!c || !v || !d) return null;
  const ti = m.at("ticket", 74), bk = m.at("bike", 107), ds = m.at("desh", 47), tm = m.at("tamil", 83), zy = m.at("zyada", 97), au = m.at("aur", 176);
  const base = d[1] + 150, telX = c[0] + 200, tamX = c[0] + 10;
  const telH = TEL_H * (m.lerp([ti, zy], [0.2, 0.6]) + m.lerp([zy, zy + 12], [0, 0.4]));
  const tamH = TEL_H * 0.88 * m.lerp([ti + 4, bk], [0.2, 1]);
  const loop = (f: number) => f + ((m.t - f) > 30 ? Math.floor((m.t - f) / 30) * 30 : 0);
  return (
    <g>
      <rect x={tamX - 120} y={base - 6} width={telX - tamX + 240} height={14} rx={7} fill={INK} opacity={0.55} />
      <FlyTickets from={Array.from({ length: 9 }, (_, i) => [v[0] - 230 + i * 6, v[1] - 180] as [number, number])} tx={telX} ty={base - telH} at={loop(ds)} t={m.t} dur={22} s={1.6} />
      <FlyTickets from={Array.from({ length: 6 }, (_, i) => [d[0] - 140 + i * 6, d[1] - 20] as [number, number])} tx={tamX} ty={base - tamH} at={loop(tm)} t={m.t} dur={22} tone="#ffb3a6" s={1.6} />
      <Stack x={telX} y={base} h={telH} k={m.lerp([ti, ti + 6], [0, 1])} t={m.t} tone="#ffd23f" w={150} hit={bk} />
      <Stack x={tamX} y={base} h={tamH} k={m.lerp([ti + 4, ti + 10], [0, 1])} t={m.t} tone="#ff9a8c" w={150} />
      <Board x={telX} y={base - TEL_H - 20} name={labels.ticket ?? ""} fig={fig.tickets} k={m.pop(bk + 4, 9)} t={m.t} swingAt={bk + 4} rollAt={bk + 8} rollDur={40} dx={-60} dy={-330} size={52} hit={au} />
    </g>
  );
};

/** A queue of moviegoers waiting at a ticket window (screen x, y = the window's foot): heads and shoulders in a line to
 *  its left, each bobbing on its own beat and shuffling a step forward every time a ticket is sold (`step` frames). */
const Queue: React.FC<{ x: number; y: number; n: number; t: number; k: number; step: number; seed: number }> = ({ x, y, n, t, k, step, seed }) => {
  if (k <= 0) return null;
  const cols = ["#3d7fd9", "#e35d5d", "#43a36b", "#f2a33a", "#8a5cd1", "#2fb3b3"];
  const shuffle = step > 0 ? (t % step) / step : 0, e = shuffle < 0.3 ? shuffle / 0.3 : 1;
  return (
    <g opacity={Math.min(1, k * 2)}>
      {Array.from({ length: n }, (_, i) => {
        const px = x - 150 - i * 46 + 46 * (1 - e) * (i > 0 ? 1 : 0) * 0.4;
        const bob = 4 * Math.sin(t / (5 + ((i + seed) % 3)) + i * 1.7);
        const py = y - 10 + i * 6 + bob;
        const c = cols[(i + seed) % cols.length]!;
        return (
          <g key={i}>
            <ellipse cx={px} cy={y + 4 + i * 6} rx={26} ry={7} fill={INK} opacity={0.3} />
            <path d={`M${px - 26} ${py} Q${px - 26} ${py - 62} ${px} ${py - 64} Q${px + 26} ${py - 62} ${px + 26} ${py} Z`} fill={c} stroke={INK} strokeWidth={4} />
            <circle cx={px} cy={py - 84} r={22} fill="#c98b5e" stroke={INK} strokeWidth={4} />
            <path d={`M${px - 22} ${py - 90} Q${px} ${py - 116} ${px + 22} ${py - 90} Z`} fill="#2a2233" />
          </g>
        );
      })}
    </g>
  );
};

const Tickets: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const { fig, labels } = paramsOf(p);
  const ks = m.at("kaise", 2), ti = m.at("ticket", 22), hr = m.at("har", 70), mh = m.at("mehnga", 96);
  const close = m.lerp([hr - 2, hr + 10], [0, 1]);
    const av = m.at("ausatan", 84);
  return (
    <MapBeat p={p} keys={[[0, { c: [79.4, 14.2], ppd: 50 }], ["ticket", { c: [79.2, 13.8], ppd: 46 }, 28], ["har", { c: [79.0, 14.2], ppd: 56 }, 24]]}
      states={() => ({ ...hindiStates(m, 0.7), "Tamil Nadu": lit("Tamil Nadu"), "Andhra Pradesh": lit("Andhra Pradesh"), Telangana: lit("Telangana") })}
      over={() => close > 0 ? (
        <g opacity={close}>
          <rect x={0} y={0} width={1080} height={1920} fill="#0f1424" opacity={0.55} data-probe="skip" />
          <BigTicket x={330} y={760} name={labels.telugu ?? ""} k={m.pop(hr, 9)} t={m.t} tone="#ffd23f" tag={fig.gap} tagK={m.pop(av, 9)} />
          <BigTicket x={740} y={1060} name={labels.tamil ?? ""} k={m.pop(hr + 6, 9)} t={m.t} tone="#ff9a8c" />
        </g>
      ) : null}>
      {() => (
        <g>
          <At at={CITY.Vijayawada!}>{(x, y) => <Queue x={x - 230} y={y - 20} n={5} t={m.t} k={m.lerp([ks, ks + 8], [0, 1])} step={m.t >= ti ? 9 : 0} seed={1} />}</At>
          <At at={CITY.Madurai!}>{(x, y) => <Queue x={x - 140} y={y + 150} n={4} t={m.t} k={m.lerp([ks + 4, ks + 12], [0, 1])} step={m.t >= ti ? 14 : 0} seed={3} />}</At>
          <At at={CITY.Vijayawada!}>{(x, y) => <Alive x={x - 230} y={y - 20} hit={ks} idle={0.3}><Window x={x - 230} y={y - 20} open={m.lerp([ks, ks + 10], [0, 1])} t={m.t} tag={labels.telugu ?? ""} s={0.95} /></Alive>}</At>
          <At at={CITY.Madurai!}>{(x, y) => <Alive x={x - 140} y={y + 150} hit={ks + 4} idle={0.3}><Window x={x - 140} y={y + 150} open={m.lerp([ks + 4, ks + 14], [0, 1])} t={m.t} tag={labels.tamil ?? ""} s={0.95} /></Alive>}</At>
          <Piles m={m} fig={fig} labels={labels} />
        </g>
      )}
    </MapBeat>
  );
};
export default Tickets;
