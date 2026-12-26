// Shared pieces for v-20261226-92 (why an empty pool can float out of the ground): the back yard cut open.
import React from "react";
import { interpolate } from "remotion";
import { Block, EASE, FlowArrow, INK, Txt, rng, type Motion } from "../../flat/kit";
import { Soil } from "../../flat/house";
import { PoolCut, PoolHole, Rowboat, poolGeo } from "../../flat/pool";

export const PX = 80, PY = 820, PW = 920, DS = 260, DD = 440;
export const pg = poolGeo(PX, PY, PW, DS, DD);

export type Key = { f: number; z: number; cx: number; cy: number };
/** A camera that eases to each key over `dur` frames from the key's frame, and drifts a hair in between. */
export function cam(m: Motion, keys: Key[], dur = 16): { zoom: number; cx: number; cy: number } {
  const ks = [...keys].sort((a, b) => a.f - b.f);
  let cur = ks[0]!;
  let z = cur.z, cx = cur.cx, cy = cur.cy;
  for (let i = 1; i < ks.length; i++) {
    const k = ks[i]!;
    if (m.t < k.f) break;
    const q = interpolate(m.t, [k.f, k.f + dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });
    z = cur.z + (k.z - cur.z) * q; cx = cur.cx + (k.cx - cur.cx) * q; cy = cur.cy + (k.cy - cur.cy) * q;
    cur = { f: k.f, z, cx, cy };
  }
  return { zoom: z + 0.006 * Math.sin(m.t / 50), cx: cx + 6 * Math.sin(m.t / 70), cy: cy + 4 * Math.cos(m.t / 60) };
}

/** A one-story ranch house behind the pool, and a fence. */
export const Ranch: React.FC<{ night?: number }> = ({ night = 0 }) => (
  <g>
    <polygon points="-260,560 260,430 780,560" fill="#5a4a6a" stroke={INK} strokeWidth={6} />
    <Block x={-220} y={556} w={960} h={250} fill="#e9dcc0" shadow="right" />
    <Block x={-120} y={610} w={170} h={110} fill={night > 0.5 ? "#ffd27a" : "#bfe3ff"} shadow={false} sw={5} />
    <Block x={420} y={610} w={170} h={110} fill={night > 0.5 ? "#ffd27a" : "#bfe3ff"} shadow={false} sw={5} />
    <Block x={170} y={640} w={110} h={166} fill="#7a5638" shadow="right" sw={5} />
    {Array.from({ length: 6 }, (_, i) => <rect key={i} x={760 + i * 70} y={640} width={50} height={170} fill="#d9b27a" stroke={INK} strokeWidth={4} />)}
  </g>
);

/** The yard cut open: sky, the house, the lawn, the soil with an optional water table (a y), the pool in its hole. */
export const Yard: React.FC<{
  t: number; table?: number; wet?: number; sky?: string; night?: number; pool?: Partial<React.ComponentProps<typeof PoolCut>>; children?: React.ReactNode;
}> = ({ t, table, wet = 0, sky = "#a8dcf5", night = 0, pool = {}, children }) => (
  <g>
    <rect x={-600} y={-400} width={2300} height={PY + 400} fill={sky} />
    <Ranch night={night} />
    <Soil x={-600} y={PY} w={2300} h={1300} t={t} water={table} wet={wet} seed="y92" />
    <PoolHole x={PX} y={PY} w={PW} ds={DS} dd={DD} water={table} t={t} />
    {children}
    <PoolCut x={PX} y={PY} w={PW} ds={DS} dd={DD} t={t} {...pool} />
  </g>
);

/** Up-arrows of groundwater under the pool floor, `k` 0..1 grown, `big` scale. */
export const UpArrows: React.FC<{ k: number; big?: number; lift?: number; hit?: number }> = ({ k, big = 1, lift = 0, hit }) => (
  <g>
    {[0.22, 0.5, 0.78].map((a, i) => {
      const x = PX + PW * a, yb = (a < 0.45 ? PY + DS : PY + DD) - lift;
      return <FlowArrow key={i} from={[x, yb + 150 * big]} to={[x, yb + 20]} k={k} width={44 * big} color="#7fd0ff" hit={hit} />;
    })}
  </g>
);

/** Down-arrows of the pool's own weight inside its water, `k` 0..1 grown, `big` scale. */
export const DownArrows: React.FC<{ k: number; big?: number; lift?: number; hit?: number }> = ({ k, big = 1, lift = 0, hit }) => (
  <g>
    {[0.25, 0.55, 0.82].map((a, i) => {
      const x = PX + PW * a, yb = (a < 0.45 ? PY + DS : PY + DD) - lift;
      return <FlowArrow key={i} from={[x, PY + 80 - lift]} to={[x, PY + 80 - lift + (yb - PY - 130) * big]} k={k} width={48 * big} color="#ffd84a" hit={hit} />;
    })}
  </g>
);

/** The big ? over the floor valve, bobbing. */
export const Query: React.FC<{ k: number; t: number; lift?: number }> = ({ k, t, lift = 0 }) => {
  if (k <= 0.01) return null;
  const [vx, vy] = pg.valve;
  return (
    <g transform={`translate(${vx - 40} ${vy - 190 - lift + Math.sin(t / 10) * 8}) scale(${0.4 + 0.6 * k})`} opacity={Math.min(1, k * 1.5)}>
      <circle cx={0} cy={0} r={80} fill="#ffd84a" stroke={INK} strokeWidth={6} />
      <Txt x={0} y={4} size={120} fill={INK}>?</Txt>
    </g>
  );
};

/** A ghost outline of a boat over the shell (the hook's and the loop's comparison). */
export const GhostBoat: React.FC<{ k: number; lift?: number }> = ({ k, lift = 0 }) => (k <= 0.01 ? null : (
  <path d={`M${PX - 40},${PY - 40 - lift} L${PX + PW + 40},${PY - 40 - lift} Q${PX + PW - 60},${PY + DD - lift} ${PX + PW * 0.6},${PY + DD + 20 - lift} L${PX + PW * 0.3},${PY + DS + 40 - lift} Q${PX},${PY + DS - lift} ${PX - 40},${PY - 40 - lift} Z`}
    fill="none" stroke="#ffffff" strokeWidth={12} strokeDasharray="34 20" opacity={0.85 * k} />
));

/** Torn chunks of lawn along the pool's edges as it lifts (`k` 0..1). */
export const TornLawn: React.FC<{ k: number }> = ({ k }) => (k <= 0.01 ? null : (
  <g>
    {[PX - 70, PX + PW + 20].map((x, i) => (
      <g key={i} transform={`translate(${x} ${PY - 24 - 40 * k}) rotate(${(i ? 1 : -1) * 25 * k} 25 20)`}>
        <rect x={0} y={0} width={60} height={34} fill="#5daa4a" stroke={INK} strokeWidth={5} />
        <rect x={0} y={30} width={60} height={22} fill="#8a6040" stroke={INK} strokeWidth={4} />
      </g>
    ))}
  </g>
));


/** Clods of wet dirt dropping off the underside of the lifted shell, again and again (`k` 0..1 how many, `lift` px). */
export const Crumbs: React.FC<{ t: number; k: number; lift: number; tilt?: number; n?: number }> = ({ t, k, lift, n = 14 }) => {
  if (k <= 0.01) return null;
  const r = rng("crumbs92");
  const edge = [pg.outer[1]!, pg.outer[2]!, pg.outer[3]!, pg.outer[4]!];
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const seg = Math.floor(r() * 3), a = r(), per = 26 + r() * 18, ph = r() * per, sz = 9 + r() * 12;
        if (i / n > k) return null;
        const p0 = edge[seg]!, p1 = edge[seg + 1]!;
        const x = p0[0] + (p1[0] - p0[0]) * a, y0 = p0[1] + (p1[1] - p0[1]) * a - lift + 6;
        const q = ((t + ph) % per) / per;
        const y = y0 + q * q * Math.min(lift + 40, 180);
        return <path key={i} d={`M${x - sz},${y} l${sz * 0.6},${-sz * 0.8} l${sz * 1.1},${sz * 0.2} l${sz * 0.3},${sz * 0.9} l${-sz},${sz * 0.5} Z`} fill={i % 3 ? "#5a3e28" : "#3e2c1e"} stroke={INK} strokeWidth={3} opacity={1 - q * 0.6} transform={`rotate(${q * 200 * (i % 2 ? 1 : -1)} ${x} ${y})`} />;
      })}
    </g>
  );
};

/** A framed window onto a lake: a rowboat floating on it, an up-arrow of water under its hull (`k` 0..1 in, `dip` px). */
export const LakePanel: React.FC<{ x: number; y: number; w: number; h: number; t: number; k: number; dip?: number; arrow?: number; hit?: number }> = ({ x, y, w, h, t, k, dip = 0, arrow = 0, hit }) => {
  if (k <= 0.01) return null;
  const s = 0.6 + 0.4 * k;
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s}) translate(${-x - w / 2} ${-y - h / 2})`} opacity={Math.min(1, k * 1.6)}>
      <defs><clipPath id="lake92"><rect x={x} y={y} width={w} height={h} rx={28} /></clipPath></defs>
      <rect x={x + 10} y={y + 14} width={w} height={h} rx={28} fill={INK} opacity={0.3} />
      <g clipPath="url(#lake92)">
        <rect x={x} y={y} width={w} height={h} fill="#cfeefc" />
        <path d={`M${x},${y + h * 0.5} q${w * 0.2},-60 ${w * 0.4},-20 t${w * 0.6},-10 L${x + w},${y + h * 0.56} L${x},${y + h * 0.56} Z`} fill="#7cc27a" stroke={INK} strokeWidth={4} />
        <rect x={x} y={y + h * 0.56} width={w} height={h} fill="#3fa9f5" />
        <Rowboat x={x + w / 2} y={y + h * 0.56 + dip} s={w / 480} t={t} />
        <FlowArrow from={[x + w / 2, y + h - 10]} to={[x + w / 2, y + h * 0.56 + 60 + dip]} k={arrow} width={46} color="#7fd0ff" hit={hit} />
      </g>
      <rect x={x} y={y} width={w} height={h} rx={28} fill="none" stroke={INK} strokeWidth={8} />
    </g>
  );
};

/** The part of the shell under the water table, lit as the water it shoves aside (`k` 0..1). */
export const Displaced: React.FC<{ table: number; k: number; t: number; lift?: number }> = ({ table, k, t, lift = 0 }) => {
  if (k <= 0.01) return null;
  return (
    <g opacity={k} transform={`translate(0 ${-lift})`}>
      <defs><clipPath id="disp92"><rect x={PX - 100} y={table + lift} width={PW + 200} height={1000} /></clipPath></defs>
      <polygon clipPath="url(#disp92)" points={pg.outer.map((q) => q.join(",")).join(" ")} fill="#7fd0ff" fillOpacity={0.45 + 0.12 * Math.sin(t / 6)}
        stroke="#ffffff" strokeWidth={10} strokeDasharray="30 18" strokeDashoffset={-t * 2} transform={`translate(0 ${12 * k})`} />
    </g>
  );
};

/** The weight of the pool's water: three fat gold arrows pressing down inside it (`k` 0..1 grown, `glow`, `sink` px). */
export const WeightArrows: React.FC<{ k: number; glow?: number; sink?: number; punch?: number; hit?: number }> = ({ k, glow = 0, sink = 0, punch = 0, hit }) => (
  <g>
    {[0.22, 0.52, 0.82].map((a, i) => {
      const x = PX + PW * a, floor = (a < 0.45 ? PY + DS : PY + DD) + sink - 40;
      return (
        <g key={i}>
          {glow > 0 ? <ellipse cx={x} cy={(PY + 60 + floor) / 2} rx={70} ry={(floor - PY) / 2} fill="#fff1a0" opacity={0.25 * glow} data-probe="skip" /> : null}
          <FlowArrow from={[x, PY + 50 + sink]} to={[x, floor]} k={k} width={(56 + 22 * glow) * (1 + 0.08 * punch)} color="#ffd84a" hit={hit} />
        </g>
      );
    })}
  </g>
);

/** Rain soaking down through the soil from the lawn to the water table (`k` 0..1). */
export const Seep: React.FC<{ t: number; k: number; table: number }> = ({ t, k, table }) => {
  if (k <= 0.01) return null;
  const r = rng("seep92");
  const span = Math.max(60, table - PY - 20);
  return (
    <g opacity={k} data-probe="skip">
      {Array.from({ length: 26 }, (_, i) => {
        const x = -150 + r() * 1400, ph = r() * span, sp = 5 + r() * 3;
        const y = PY + 10 + ((t * sp + ph) % span);
        return <path key={i} d={`M${x},${y} q-16,30 0,44 q16,-14 0,-44 Z`} fill="#7fd0ff" stroke={INK} strokeWidth={4} />;
      })}
    </g>
  );
};

/** What a drained pool looks like inside: a grey stain where the water line was, dry leaves on the floor, a puddle at
 * the deep end (drawn on the shell: pass it as the pool's `children`). `t` makes the leaves skitter. */
export const EmptyFloor: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => {
  if (k <= 0.01) return null;
  const r = rng("leaves92");
  const floor = (x: number) => (x < PX + PW * 0.45 ? PY + DS - 34 : x < PX + PW * 0.72 ? PY + DS - 34 + ((x - PX - PW * 0.45) / (PW * 0.27)) * (DD - DS) : PY + DD - 34);
  return (
    <g opacity={k}>
      <rect x={PX + 34} y={PY + 52} width={PW - 68} height={12} fill="#9fb4bc" opacity={0.7} />
      <ellipse cx={PX + PW * 0.84} cy={PY + DD - 40} rx={90} ry={10} fill="#5fb7ee" stroke={INK} strokeWidth={3} />
      {Array.from({ length: 8 }, (_, i) => {
        const x = PX + 80 + r() * (PW - 220), rot = r() * 360, c = ["#c9772e", "#a3562a", "#d9a03a"][i % 3]!;
        const dx = 6 * Math.sin(t / 11 + i), y = floor(x + dx) - 8;
        return <path key={i} d="M-16,0 Q0,-12 16,0 Q0,12 -16,0 Z" fill={c} stroke={INK} strokeWidth={3} transform={`translate(${x + dx} ${y}) rotate(${rot + 10 * Math.sin(t / 9 + i)})`} />;
      })}
    </g>
  );
};

/** Rings of water spreading where the floating shell meets the groundwater (`k` 0..1, `y` the water line). */
export const Ripples: React.FC<{ t: number; k: number; y: number }> = ({ t, k, y }) => (k <= 0.01 ? null : (
  <g opacity={k} data-probe="skip">
    {[PX - 20, PX + PW + 20].map((x, i) => [0, 1, 2].map((j) => {
      const q = ((t + j * 10 + i * 5) % 30) / 30;
      return <ellipse key={`${i}-${j}`} cx={x} cy={y} rx={30 + 110 * q} ry={8 + 18 * q} fill="none" stroke="#e6f6ff" strokeWidth={6 * (1 - q)} />;
    }))}
  </g>
));

/** A red and white swim ring left on the dry shallow-end floor, sliding and rocking as the shell tilts (on the shell). */
export const SwimRing: React.FC<{ t: number; tilt?: number }> = ({ t, tilt = 0 }) => {
  const x = PX + PW * 0.24 + 14 * tilt, y = PY + DS - 34 - 30 - 4 * Math.abs(Math.sin(t / 7)) * Math.min(1, Math.abs(tilt));
  return (
    <g transform={`rotate(${tilt * 4} ${x} ${y + 30})`}>
      <ellipse cx={x + 6} cy={y + 36} rx={78} ry={12} fill={INK} opacity={0.2} />
      <ellipse cx={x} cy={y} rx={74} ry={32} fill="none" stroke={INK} strokeWidth={34} />
      <ellipse cx={x} cy={y} rx={74} ry={32} fill="none" stroke="#ffffff" strokeWidth={24} />
      <ellipse cx={x} cy={y} rx={74} ry={32} fill="none" stroke="#e8463c" strokeWidth={24} strokeDasharray="44 44" />
      <ellipse cx={x - 30} cy={y - 18} rx={14} ry={5} fill="#ffffff" opacity={0.7} />
    </g>
  );
};

const props = { Ranch, Yard, UpArrows, DownArrows, Query, GhostBoat, TornLawn, Crumbs, LakePanel, Displaced, WeightArrows, Seep, EmptyFloor, Ripples, SwimRing };
export default props;
