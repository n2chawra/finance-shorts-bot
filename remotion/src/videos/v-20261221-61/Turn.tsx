// Turn: "पर भारत की तरफ़ वाला ये दरवाज़ा, कितना चौड़ा है?" From the north-east the camera eases in on Tripura's green inland
// edge on "पर" and holds; on "भारत" a big question mark drops beside it; on "दरवाज़ा" the door East left in that edge grows and swings;
// on "चौड़ा" a measuring tape pulls out down the whole length of the green edge, a "?" where its reading would be.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { StateTag } from "../../flat/india";
import { At, BDC, DOORV, Door, EAST_GATE, SOUTHV, Edge, GREEN, MapBeat, QMark, TRI, lit, type LL } from "./props";

/** the green edge's two ends, just outside it (on Assam's and Mizoram's side), where the tape runs */
const TOP: LL = [92.3, 24.56], FOOT: LL = [92.36, 23.68];

/** A yellow measuring tape from its red case at (x0, y0), pulled out towards (x1, y1) to `k`, ticks on it, a "?" at its end. */
const Tape: React.FC<{ x0: number; y0: number; x1: number; y1: number; k: number; hit?: number; t: number }> = ({ x0, y0, x1, y1, k, hit, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k), L = Math.hypot(x1 - x0, y1 - y0) * q, ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  return (
    <Alive x={x0} y={y0} k={Math.min(1, k * 3)} hit={hit} idle={0.3}>
      <g transform={`rotate(${ang} ${x0} ${y0})`}>
        <rect x={x0} y={y0 - 26} width={L} height={52} fill="#ffd84a" stroke={INK} strokeWidth={5} />
        {Array.from({ length: Math.floor(L / 30) }, (_, i) => <line key={i} x1={x0 + 18 + i * 30} y1={y0 - 26} x2={x0 + 18 + i * 30} y2={y0 - (i % 4 === 0 ? 0 : 12)} stroke={INK} strokeWidth={4} />)}
        <rect x={x0 + L - 6} y={y0 - 34} width={14} height={68} fill="#9aa3ad" stroke={INK} strokeWidth={4} />
        <rect x={x0 - 90} y={y0 - 60} width={100} height={120} rx={22} fill="#e8453c" stroke={INK} strokeWidth={6} />
        <circle cx={x0 - 40} cy={y0} r={26 + Math.sin(t / 3)} fill="#ffffff" stroke={INK} strokeWidth={5} />
      </g>
      <QMark x={x0 + (x1 - x0) * q + 90} y={y0 + (y1 - y0) * q + 70} k={k >= 0.95 ? 1 : 0} hit={hit} s={1} color="#ffffff" />
    </Alive>
  );
};

const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pr = m.at("par", 2), bh = m.at("bharat_t", 10), dw = m.at("darwaza", 36), ch = m.at("chauda", 56);
  // East's two states and their tags carry over, then step back as the camera eases in on the edge
  const fade = m.lerp([pr + 30, pr + 64], [0, 1]);
  return (
    <MapBeat p={p} keys={[[0, SOUTHV], ["par", DOORV, 50]]}
      states={() => ({ Tripura: lit("Tripura", { fill: TRI, lift: 0.3 }), Assam: lit("Assam", { k: 1 - 0.45 * fade }), Mizoram: lit("Mizoram", { k: 1 - 0.45 * fade }) })}>
      {() => (
        <g>
          <Edge part="bd" k={1} color={BDC} width={10} glow={0.25} />
          <Edge part="inland" k={1} color={GREEN} width={18 + 12 * m.pulse(dw + 4, 12) + 10 * m.pulse(ch + 18, 12)} glow={1 + m.pulse(pr + 20, 14)} />
          <At at={EAST_GATE}>{(x, y) => (
            <g>
              <QMark x={x - 260} y={y - 120} k={m.pop(bh)} hit={ch} out={ch + 30} s={1.4} />
              <Door x={x} y={y + 30} s={1.1 + 0.3 * m.lerp([dw - 4, dw + 10], [0, 1])} k={1} open={0.4 + 0.5 * Math.sin(Math.max(0, m.t - dw) / 9) * Math.exp(-Math.max(0, m.t - dw) / 40)} hit={dw + 4} />
            </g>
          )}</At>
          <StateTag state="Assam" text="असम" at={[92.75, 24.75]} k={1 - fade} size={62} />
          <StateTag state="Mizoram" text="मिज़ोरम" at={[92.85, 23.55]} k={1 - fade} size={62} />
          <At at={TOP}>{(x0, y0) => <At at={FOOT}>{(x1, y1) => <Tape x0={x0} y0={y0} x1={x1} y1={y1} k={m.lerp([ch - 2, ch + 22], [0, 1])} hit={ch + 24} t={m.t} />}</At>}</At>
        </g>
      )}
    </MapBeat>
  );
};
export default Turn;
