// Britain leaves the Gulf: on "Britain" a grey British warship under the Union flag turns in the Gulf; on "leaving" it
// steams east and out through the Strait of Hormuz; on "Gulf" the camera drifts back over the coast it leaves behind;
// on "ruler" Abu Dhabi's ruler steps forward on his coast with a coil of rope, close; on "tie" he throws it and a rope
// runs out from his hand to each of the other emirates in turn, each lighting as it is reached.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, motion } from "../../flat/kit";
import { Alive, ImpactRing } from "../../flat/life";
import { Char } from "../../flat/cast";
import { FlagArt } from "../../flat/flags";
import { MapLabel, useAt } from "../../flat/map";
import { COL, NameTag, TONE, TOWN, Warship, type Emirate, type LL } from "./props";
import { Emirates, GulfScene, On, ease, geoOf, type EmSpec } from "./Gulf";

const ROUTE: LL[] = [[53.6, 25.9], [54.8, 26.3], [56.0, 26.55], [56.6, 26.3], [57.3, 25.6]];
const TIES: Emirate[] = ["dubai", "sharjah", "ajman", "uaq", "rak", "fujairah"];
const RULER: LL = [54.5, 24.25];

function along(P: [number, number][], k: number): { x: number; y: number; a: number } {
  const seg = P.slice(1).map((q, i) => Math.hypot(q[0] - P[i]![0], q[1] - P[i]![1]));
  let left = seg.reduce((a, b) => a + b, 0) * Math.max(0, Math.min(1, k));
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i]! || i === seg.length - 1) {
      const u = Math.max(0, Math.min(1, left / (seg[i]! || 1)));
      const [ax, ay] = P[i]!, [bx, by] = P[i + 1]!;
      return { x: ax + (bx - ax) * u, y: ay + (by - ay) * u, a: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI };
    }
    left -= seg[i]!;
  }
  return { x: P[0]![0], y: P[0]![1], a: 0 };
}

const Britain: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const geo = geoOf(p);
  const br = m.at("britain", 6), lv = m.at("leaving", 30), r = m.at("ruler", 70), ti = m.at("tie", 95);
  const sail = ease(m.lerp([lv, Math.max(lv + 40, r - 4)], [0, 1]));
  const gone = 1 - m.lerp([r - 8, r + 6], [0, 1]);
  const turn = m.lerp([br, br + 16], [0, 1]);
  const spec: Partial<Record<Emirate, EmSpec>> = { abudhabi: { fill: COL.gold, k: 1, hit: r } };
  TIES.forEach((e, i) => { spec[e] = { fill: TONE[e], k: 1, hit: ti + 6 + i * 5 }; });
  const step = m.at("ruler", 70);
  const throwArm = m.lerp([ti - 4, ti + 8], [0, 1]);
  return (
    <GulfScene p={p} colors={{ "United Arab Emirates": { fill: "#e8d4a2", k: 1 } }} tint="#ffe6b8" tintO={0.1}>
      <Emirates geo={geo} spec={spec} />
      <MapLabel at={[56.3, 25.85]} text="STRAIT OF HORMUZ" size={48} k={m.pop(lv) * (1 - m.lerp([r - 6, r + 4], [0, 1]))} hit={lv + 30} />
      {gone > 0 ? <g opacity={gone}><ShipOnRoute k={sail} turn={turn} t={m.t} /></g> : null}
      {/* the ruler on Abu Dhabi's coast, the rope running from his hand to each emirate */}
      <On ll={RULER} draw={(x, y) => {
        const s = 150;
        const a1 = 40 + 120 * throwArm, a2 = 30 + 90 * throwArm;
        const sh: [number, number] = [x + 0.2 * s, y - 1.66 * s];
        const e: [number, number] = [sh[0] + Math.sin((a1 * Math.PI) / 180) * 0.4 * s, sh[1] + Math.cos((a1 * Math.PI) / 180) * 0.4 * s];
        const hand: [number, number] = [e[0] + Math.sin((a2 * Math.PI) / 180) * 0.38 * s, e[1] + Math.cos((a2 * Math.PI) / 180) * 0.38 * s];
        return (
          <g>
            {TIES.map((em, i) => (
              <On key={em} ll={TOWN[em]} draw={(tx, ty) => {
                const k = ease(m.lerp([ti + i * 5, ti + i * 5 + 14], [0, 1]));
                if (k <= 0) return null;
                const ex = hand[0] + (tx - hand[0]) * k, ey = hand[1] + (ty - hand[1]) * k;
                const d = `M${hand[0]},${hand[1]} Q${(hand[0] + ex) / 2},${Math.min(hand[1], ey) - 90} ${ex},${ey}`;
                return (
                  <g>
                    <path d={d} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
                    <path d={d} fill="none" stroke="#e0b45a" strokeWidth={9} strokeLinecap="round" strokeDasharray="16 7" />
                    {k >= 1 ? <circle cx={tx} cy={ty} r={18} fill="#e0b45a" stroke={INK} strokeWidth={6} /> : null}
                    <ImpactRing x={tx} y={ty} r={50} p={m.lerp([ti + i * 5 + 14, ti + i * 5 + 32], [0, 1])} color="#fff6c8" width={8} />
                  </g>
                );
              }} />
            ))}
            <Alive x={x} y={y} k={m.pop(step - 4)} hit={step} seed="ruler" shadow={120}>
              <Char x={x} y={y + m.wave(64, 3)} s={s} outfit="kurta" top="#f6f3ea" accent="#c9a46a" hat="#ffffff" hair="bald" face={m.t >= ti ? "grin" : "neutral"}
                look={[1, -0.3]} armR={[a1, a2]} armL={[20, 30]}
                holdR={(h) => (throwArm < 0.5 ? <circle cx={h[0]} cy={h[1]} r={24} fill="none" stroke="#d9b26a" strokeWidth={10} /> : null)} />
            </Alive>
            <NameTag x={x - 10} y={y + 80} text="ABU DHABI'S RULER" size={48} k={m.pop(step + 4)} hit={ti} />
          </g>
        );
      }} />
    </GulfScene>
  );
};

/** The British warship on its way out: it turns on "Britain", then steams along the route, its flag flying. */
const ShipOnRoute: React.FC<{ k: number; turn: number; t: number }> = ({ k, turn, t }) => {
  const at = useAt();
  const pts = ROUTE.map((ll) => at(ll)).filter(Boolean) as [number, number][];
  if (pts.length < 2) return null;
  const q = along(pts, k);
  const seg: [number, number][] = [pts[0]!];
  for (let i = 1; i < pts.length; i++) if (i / (pts.length - 1) < k) seg.push(pts[i]!);
  seg.push([q.x, q.y]);
  const wake = k > 0.01 ? "M" + seg.map((s) => `${s[0].toFixed(1)},${s[1].toFixed(1)}`).join(" L") : "";
  const rock = (1 - turn) * 12;
  return (
    <g>
      {wake ? <path d={wake} fill="none" stroke="#e8f4f6" strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" opacity={0.8} data-probe="skip" /> : null}
      <g transform={`rotate(${q.a * 0.3 + rock} ${q.x} ${q.y})`}>
        <Warship x={q.x} y={q.y} s={1.6} t={t} flip={turn < 0.5} />
        <FlagArt name="United Kingdom" x={q.x - 14} y={q.y - 275} w={150} h={100} />
      </g>
    </g>
  );
};

export default Britain;
