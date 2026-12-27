// Shared pieces for v-20261227-91 (why a frozen pipe bursts where there is almost no ice): one copper supply pipe in an
// outside wall's stud bay on a winter night, running from the cold siding side to the closed kitchen faucet.
import React from "react";
import { interpolate } from "remotion";
import { Block, EASE, FlowArrow, INK, Txt, rng, type Motion } from "../../flat/kit";
import { HouseCut, LevelGauge, Soil, Underground } from "../../flat/house";
import { Rain } from "../../flat/nature";

export type Key = { f: number; z: number; cx: number; cy: number };
/** A camera that eases to each key over `dur` frames from the key's frame, and drifts a hair in between. */
export function cam(m: Motion, keys: Key[], dur0 = 30): { zoom: number; cx: number; cy: number } {
  const dur = Math.max(42, dur0);   // never a snap: every move takes at least a second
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
  return { zoom: z + 0.004 * Math.sin(m.t / 50), cx: cx + 4 * Math.sin(m.t / 70), cy: cy + 3 * Math.cos(m.t / 60) };
}

// the pipe: in from the left (the cold corner), level along the stud bay, then up into the sink cabinet to the faucet
export const PY = 900;          // the level run's centre line
export const PX0 = -140, PX1 = 860;   // the level run's ends; at PX1 it turns up
export const RISE = 500;        // the riser's top (under the faucet)
export const PW = 180;          // the level run's outer width: the hero, big on a phone
export const RW = 70;           // the riser's outer width (the supply line up to the faucet)
export const BX = 640;
export const GX = 530;          // the pressure gauge screwed onto the run, between the ice and the bulge          // where the bulge and the split are, on the clear stretch
export const COPPER = "#d4844a";
export const ICE = "#eef9ff";
export const WATER = "#3fa9f5";

/** The copper pipe in section with what is inside it: ice from the left to `ice` (an x), a channel left open in the ice
 * (`seal` 0..1 closed), water in the rest (`press` 0..1 how squeezed: it deepens and ripples), a bulge at BX (`bulge`
 * 0..1), a crack along it (`crack` 0..1), a split torn open (`split` 0..1) with spray, `flow` light dashes in the water,
 * `rime` 0..1 white frost on the copper over the ice. */
export const CopperPipe: React.FC<{
  t: number; ice: number; seal?: number; press?: number; bulge?: number; crack?: number; split?: number; flow?: number; glow?: number; ghost?: number; rime?: number; strain?: number;
}> = ({ t, ice, seal = 1, press = 0, bulge = 0, crack = 0, split = 0, flow = 0, glow = 0, ghost = 0, rime = 1, strain = 0 }) => {
  const r = PW / 2, inner = r * 0.62, wall = r - inner;
  const bx = BX, by = PY;
  const b = Math.max(0, bulge);
  const bw = 70 + 52 * b, bh = r + 90 * b;                     // the bulge's half-width and half-height
  const pk = (0.45 * r + 1.55 * bh) / 2;                        // how far the bulge's top stands above the centre line
  const ih = bh - wall * (1 - 0.35 * b);                         // the copper thins as it stretches
  const wcol = press > 0.5 ? "#2a7fe0" : WATER;
  const xe = PX1;                                                // the run ends inside the elbow fitting
  const side = (h: number, s: 1 | -1) => `L${bx - bw},${by + s * r} Q${bx},${by + s * (h * 1.55 - r * 0.55)} ${bx + bw},${by + s * r}`;
  const sideI = (h: number, s: 1 | -1) => `L${bx - bw},${by + s * inner} Q${bx},${by + s * (h * 1.55 - inner * 0.55)} ${bx + bw},${by + s * inner}`;
  const outline = `M${PX0},${by - r} ${side(bh, -1)} L${xe},${by - r} L${xe},${by + r} L${bx + bw},${by + r} Q${bx},${by + bh * 1.55 - r * 0.55} ${bx - bw},${by + r} L${PX0},${by + r} Z`;
  const innerD = `M${PX0},${by - inner} ${sideI(ih, -1)} L${xe},${by - inner} L${xe},${by + inner} L${bx + bw},${by + inner} Q${bx},${by + ih * 1.55 - inner * 0.55} ${bx - bw},${by + inner} L${PX0},${by + inner} Z`;
  const open = inner * (1 - seal);                              // the channel still open through the ice
  const R = rng("ice91");
  const crystals = Array.from({ length: 40 }, () => ({ u: R(), v: R() * 2 - 1, a: R() * 6.28, l: 14 + R() * 22 }));
  const spikes = Array.from({ length: 30 }, () => ({ u: R(), s: R() > 0.5 ? 1 : -1, l: 6 + R() * 14 }));
  const iceW = Math.max(0, ice - PX0);
  const rw = RW / 2, riw = rw * 0.6;
  const ripple = press * 3 * Math.sin(t / 3);
  return (
    <g>
      {/* the riser up to the faucet, behind the elbow */}
      <rect x={PX1 - rw} y={RISE} width={RW} height={by - RISE} fill={COPPER} stroke={INK} strokeWidth={7} />
      <rect x={PX1 - riw} y={RISE + 6} width={riw * 2} height={by - RISE} fill={wcol} opacity={0.55 + 0.45 * press} />
      <rect x={PX1 + rw * 0.35} y={RISE + 20} width={7} height={by - RISE - 120} fill="#ffd3a8" opacity={0.7} />
      {ghost > 0 ? <rect x={PX0} y={by - inner - 8} width={Math.max(0, ice - PX0 - 60)} height={inner * 2 + 16} rx={10} fill="none" stroke="#ffffff" strokeWidth={8} strokeDasharray="22 14" opacity={ghost} /> : null}
      <path d={outline} fill={COPPER} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {/* the copper's darker underside, so it reads as a round pipe */}
      <path d={`M${PX0},${by + inner} L${xe},${by + inner} L${xe},${by + r} L${PX0},${by + r} Z`} fill="#a85f30" opacity={0.55} />
      <path d={innerD} fill={wcol} opacity={0.6 + 0.4 * press} />
      {press > 0.3 ? [0, 1, 2].map((i) => {
        const x = Math.max(ice + 30, PX0) + ((i * 120 + t * 2) % Math.max(60, xe - Math.max(ice, PX0) - 60));
        return <path key={i} d={`M${x},${by - inner + 10} q8,${inner - 10 + ripple} 0,${2 * inner - 20}`} fill="none" stroke="#bfe6ff" strokeWidth={5} opacity={0.5 * press} />;
      }) : null}
      {glow > 0 ? <path d={innerD} fill="#9fe0ff" opacity={0.4 * Math.min(1, glow)} /> : null}
      {flow > 0 ? Array.from({ length: 8 }, (_, i) => {
        const x = PX0 + ((i * 140 + t * 6 * flow) % (xe - PX0));
        return x > ice + 10 && x < xe - 60 ? <rect key={i} x={x} y={by - 7} width={54} height={14} rx={7} fill="#ffffff" opacity={0.6} /> : null;
      }) : null}
      {/* the ice: white from the left to `ice`, with the open channel along its middle until it seals */}
      {iceW > 0 ? (
        <g>
          <rect x={PX0} y={by - inner} width={iceW} height={inner * 2} fill={ICE} />
          <rect x={PX0} y={by - inner} width={iceW} height={inner * 0.5} fill="#ffffff" opacity={0.8} />
          {open > 2 ? <rect x={PX0} y={by - open} width={iceW} height={open * 2} fill={WATER} opacity={0.85} /> : null}
          {crystals.map((c, i) => {
            const cx = PX0 + c.u * iceW, cy = by + c.v * (inner - 10);
            if (Math.abs(cy - by) < open + 4) return null;
            return <line key={i} x1={cx} y1={cy} x2={cx + c.l * Math.cos(c.a)} y2={cy + c.l * Math.sin(c.a)} stroke="#9fcbe8" strokeWidth={5} strokeLinecap="round" />;
          })}
          {/* the ice front, a frosty rounded edge */}
          <path d={`M${ice - 14},${by - inner} Q${ice + 26},${by} ${ice - 14},${by + inner}`} fill={ICE} stroke="#9fcbe8" strokeWidth={6} />
        </g>
      ) : null}
      {/* the shine on the copper */}
      <path d={`M${PX0},${by - r * 0.8} L${bx - bw},${by - r * 0.8} Q${bx},${by - pk * 1.55 + r * 0.45} ${bx + bw},${by - r * 0.8} L${xe - r * 0.4},${by - r * 0.8}`} fill="none" stroke="#ffd3a8" strokeWidth={9} opacity={0.8} />
      {/* rime: white frost on the outside of the copper where the ice is */}
      {rime > 0 && iceW > 0 ? (
        <g opacity={rime}>
          <rect x={PX0} y={by - r - 6} width={iceW - 10} height={wall * 0.7} rx={6} fill="#ffffff" opacity={0.85} />
          <rect x={PX0} y={by + r - wall * 0.7 + 6} width={iceW - 10} height={wall * 0.7} rx={6} fill="#ffffff" opacity={0.7} />
          {spikes.map((s, i) => {
            const x = PX0 + s.u * (iceW - 16);
            const y0 = by + s.s * (r + 4);
            return <line key={i} x1={x} y1={y0} x2={x + 4} y2={y0 + s.s * s.l} stroke="#ffffff" strokeWidth={5} strokeLinecap="round" />;
          })}
        </g>
      ) : null}
      {/* fittings: the elbow and a soldered joint */}
      {/* a reducing elbow: the run's end turns up and narrows to the riser, its outer corner rounded */}
      <path d={`M${PX1 - r - 14},${by + r + 12} L${PX1 + r * 0.25},${by + r + 12} Q${PX1 + r + 4},${by + r + 12} ${PX1 + r + 4},${by + r * 0.1}
        L${PX1 + r + 4},${by - r * 0.3} Q${PX1 + r + 4},${by - r - 12} ${PX1 + rw + 14},${by - r - 70} L${PX1 + rw + 10},${by - r - 96} L${PX1 - rw - 10},${by - r - 96}
        L${PX1 - rw - 14},${by - r - 70} Q${PX1 - r * 0.6},${by - r - 14} ${PX1 - r - 14},${by - r - 12} Z`} fill="#c47740" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M${PX1 + r * 0.55},${by + r * 0.6} Q${PX1 + r * 0.7},${by - r * 0.2} ${PX1 + rw + 2},${by - r - 70}`} fill="none" stroke="#e8a070" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
      <rect x={PX1 - r - 14} y={by - r - 12} width={18} height={PW + 24} rx={6} fill="#a85f30" opacity={0.6} />
      {[40].map((x) => <rect key={x} x={x} y={by - r - 12} width={40} height={PW + 24} rx={10} fill="#c47740" stroke={INK} strokeWidth={6} />)}
      {/* strain: short white marks flickering on the stretched copper's shoulders, top and bottom */}
      {strain > 0 && b > 0.2 ? [-1, 1].flatMap((s) => [-0.6, -0.2, 0.2, 0.6].map((u, i) => {
        const x = bx + u * bw;
        const y = by + s * (r + (pk - r) * (1 - u * u) * 0.9);
        const on = 0.5 + 0.5 * Math.sin(t / 2.5 + i * 1.7 + s);
        return <path key={`${s}${i}`} d={`M${x - 14},${y + s * 14} l14,${-s * 14} l14,${s * 14}`} fill="none" stroke="#fff4d6" strokeWidth={6} strokeLinecap="round" opacity={strain * on} />;
      })) : null}
      {/* the crack along the bulge's top, then the split torn open */}
      {crack > 0 ? (
        <path d={`M${bx - 90 * crack},${by - pk + 6} l${30 * crack},12 l${30 * crack},-12 l${30 * crack},12 l${30 * crack},-12 l${30 * crack},12 l${30 * crack},-10`}
          fill="none" stroke={INK} strokeWidth={8 + 5 * split} strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
      {split > 0 ? (
        <g>
          <path d={`M${bx - 100},${by - pk + 10} Q${bx},${by - pk - 40 * split} ${bx + 100},${by - pk + 10} Q${bx},${by - pk + 34 * split} ${bx - 100},${by - pk + 10} Z`} fill="#1c2b44" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (-160 + i * 12) * (Math.PI / 180), d = 70 + 300 * split * (0.55 + 0.45 * Math.sin(i * 7 + t / 3));
            return <circle key={i} cx={bx + Math.cos(a) * d} cy={by - pk + Math.sin(a) * d} r={11 + (i % 3) * 5} fill={WATER} stroke={INK} strokeWidth={3} opacity={Math.max(0, 1 - split * 0.2)} />;
          })}
          <path d={`M${bx - 30},${by - pk} Q${bx - 10},${by - pk - 200 * split} ${bx - 60},${by - pk - 260 * split}`} fill="none" stroke={WATER} strokeWidth={22} strokeLinecap="round" opacity={0.85} />
          <path d={`M${bx + 30},${by - pk} Q${bx + 20},${by - pk - 180 * split} ${bx + 80},${by - pk - 240 * split}`} fill="none" stroke={WATER} strokeWidth={18} strokeLinecap="round" opacity={0.85} />
        </g>
      ) : null}
    </g>
  );
};

/** The kitchen faucet on the counter over the cabinet, `closed` 0..1 the handle down, `lock` 0..1 a padlock on it. */
export const Faucet: React.FC<{ closed?: number; lock?: number; drip?: number; t: number }> = ({ closed = 1, lock = 0, drip = 0, t }) => {
  const hx = PX1, top = RISE;
  const ang = -40 * (1 - closed);
  return (
    <g>
      {/* counter and the sink bowl */}
      <Block x={600} y={top - 40} w={560} h={40} fill="#e9e4da" shadow="bottom" sw={6} />
      <path d={`M${hx - 250},${top - 40} Q${hx - 150},${top + 60} ${hx - 60},${top - 40} Z`} fill="#c9d2dc" stroke={INK} strokeWidth={6} />
      {/* the faucet body and spout */}
      <Block x={hx - 42} y={top - 170} w={84} h={170} fill="#c7ced8" r={14} shadow="right" sw={6} />
      <path d={`M${hx - 10},${top - 160} Q${hx - 20},${top - 250} ${hx - 160},${top - 230} L${hx - 160},${top - 200}`} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" />
      <path d={`M${hx - 10},${top - 160} Q${hx - 20},${top - 250} ${hx - 160},${top - 230} L${hx - 160},${top - 200}`} fill="none" stroke="#dfe5ec" strokeWidth={22} strokeLinecap="round" />
      <g transform={`rotate(${ang} ${hx} ${top - 170})`}>
        <rect x={hx - 6} y={top - 200} width={120} height={26} rx={13} fill="#dfe5ec" stroke={INK} strokeWidth={6} />
      </g>
      {drip > 0 ? [0, 1].map((i) => {
        const u = ((t + i * 18) % 36) / 36;            // one drop every 1.2 s, two in the air at once
        const y = top - 196 + 236 * u * u;             // it falls faster as it goes
        return (
          <g key={i} opacity={drip}>
            <path d={`M${hx - 160},${y - 34} Q${hx - 138},${y} ${hx - 160},${y + 18} Q${hx - 182},${y} ${hx - 160},${y - 34} Z`} fill={WATER} stroke={INK} strokeWidth={5} />
            {u > 0.85 ? <ellipse cx={hx - 160} cy={top + 34} rx={20 + 60 * (u - 0.85) / 0.15} ry={6 + 10 * (u - 0.85) / 0.15} fill="none" stroke={WATER} strokeWidth={5} opacity={1 - (u - 0.85) / 0.15} /> : null}
          </g>
        );
      }) : null}
      {lock > 0 ? (
        <g transform={`translate(${hx + 150} ${top - 130}) scale(${1.6 * lock})`}>
          <path d="M-26,-10 L-26,-38 Q0,-70 26,-38 L26,-10" fill="none" stroke={INK} strokeWidth={10} />
          <path d="M-26,-10 L-26,-38 Q0,-70 26,-38 L26,-10" fill="none" stroke="#b8c0cc" strokeWidth={5} />
          <rect x={-40} y={-12} width={80} height={64} rx={10} fill="#f2c230" stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={18} r={8} fill={INK} />
        </g>
      ) : null}
    </g>
  );
};

/** The wall section: outdoors (night, snow) on the left, the siding and sheathing, the stud bay with insulation and the
 * kitchen cabinet on the right, the floor and joists, the crawl space and the soil under it. `frost` 0..1 whitens the
 * cold side. Children draw in front of the wall (the pipe, the gauge). */
export const Wall: React.FC<{ t: number; frost?: number; snow?: number; children?: React.ReactNode }> = ({ t, frost = 0.5, snow = 1, children }) => {
  const R = rng("wall91");
  const flakes = Array.from({ length: 40 }, () => ({ x: R() * 1200 - 60, y: R() * 1200 + 600, r: 3 + R() * 6 }));
  return (
    <g>
      {/* the room behind the bay and the outdoors */}
      <rect x={-400} y={-400} width={1900} height={2400} fill="#2a3552" />
      <rect x={-400} y={-400} width={500} height={1600} fill="#16203a" />
      <circle cx={-60} cy={260} r={70} fill="#f4f0d8" opacity={0.9} />
      <Rain x={-400} y={-200} w={520} h={1400} t={t} k={snow} snow seed={91} />
      {/* siding and sheathing cut */}
      {Array.from({ length: 22 }, (_, i) => <rect key={i} x={70} y={-200 + i * 64} width={52} height={60} fill="#9fb9cc" stroke={INK} strokeWidth={4} />)}
      <rect x={122} y={-300} width={34} height={1500} fill="#c9a874" stroke={INK} strokeWidth={4} />
      {/* frost on the cold side */}
      <rect x={70} y={-300} width={90} height={1500} fill="#ffffff" opacity={0.35 * frost} />
      {flakes.map((f, i) => f.x < 300 * frost + 120 ? <circle key={i} cx={Math.min(f.x, 300)} cy={f.y} r={f.r} fill="#ffffff" opacity={0.6 * frost} /> : null)}
      {/* the stud bay: back drywall, studs, insulation batts with a gap at the pipe */}
      <rect x={156} y={-300} width={1300} height={1420} fill="#e7d9bf" />
      {[156, 460, 780, 1100].map((x) => <Block key={x} x={x} y={-300} w={56} h={1420} fill="#d9b27a" shadow="right" sw={5} />)}
      {[[212, 248], [516, 264], [836, 264]].map(([x, w]) => (
        <g key={x}>
          <rect x={x} y={-300} width={w} height={760} fill="#f3a7b8" opacity={0.85} />
          {Array.from({ length: 10 }, (_, j) => <path key={j} d={`M${x! + 10},${-260 + j * 74} q${w! / 4},-26 ${w! / 2},0 t${w! / 2 - 20},0`} fill="none" stroke="#d98699" strokeWidth={5} />)}
        </g>
      ))}
      {/* the sink cabinet's side */}
      <rect x={600} y={RISE} width={560} height={620} fill="#c99a63" opacity={0.35} />
      {/* the floor: boards over joists, the crawl space and the soil */}
      <Block x={-300} y={1120} w={1700} h={40} fill="#b7875a" shadow="bottom" sw={6} />
      {Array.from({ length: 9 }, (_, i) => <Block key={i} x={-260 + i * 190} y={1160} w={60} h={120} fill="#d9b27a" shadow="right" sw={5} />)}
      <rect x={-300} y={1280} width={1700} height={60} fill="#3b3346" />
      <Soil x={-300} y={1340} w={1700} h={800} t={t} seed="crawl91" grass={false} />
      <Underground x={-300} y={1340} w={1700} t={t} main={{ depth: 150, k: 1, flow: 0.4 }} gravel={{ depth: 260, h: 50 }} />
      {children}
    </g>
  );
};

/** The pressure gauge screwed onto the pipe, its level `k` 0..1 against the burst mark. */
export const Gauge: React.FC<{ k: number; t: number; figure?: string; over?: boolean }> = ({ k, t, figure, over = false }) => (
  <g>
    <rect x={GX - 26} y={PY - PW / 2 - 44} width={52} height={50} fill="#c47740" stroke={INK} strokeWidth={6} />
    <LevelGauge x={GX} y={PY - PW / 2 - 30} k={k} t={t} h={380} w={96} limit={0.86} color={over ? "#e23b34" : "#7fd0ff"} label="PRESSURE" figure={figure} side="left" size={48} />
  </g>
);

/** Push arrows in the trapped water, pointing from the ice front toward the faucet end and out on the walls. */
export const PushArrows: React.FC<{ k: number; from: number; out?: boolean; along?: boolean; hit?: number }> = ({ k, from, out = false, along = true, hit }) => (
  <g>
    {along ? <FlowArrow from={[from + 30, PY]} to={[Math.min(PX1 - 110, from + 300), PY]} k={k} width={56} color="#ffd84a" hit={hit} /> : null}
    {out ? [-1, 1].map((s) => <FlowArrow key={s} from={[BX, PY + s * 10]} to={[BX, PY + s * 190]} k={k} width={48} color="#ffd84a" hit={hit} />) : null}
  </g>
);

/** A big ? over a point, bobbing. */
export const Query: React.FC<{ k: number; t: number; x: number; y: number }> = ({ k, t, x, y }) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y + Math.sin(t / 10) * 8}) scale(${0.4 + 0.6 * Math.min(1, k)})`} opacity={Math.min(1, k * 1.5)}>
      <circle cx={0} cy={0} r={78} fill="#ffd84a" stroke={INK} strokeWidth={6} />
      <Txt x={0} y={4} size={116} fill={INK}>?</Txt>
    </g>
  );
};

/** The whole two-story house cut open on a snowy night, the kitchen pipe along its outside wall lit `pipe` 0..1. */
export const NightHouse: React.FC<{ t: number; lights?: number; pipe?: number; snow?: number; others?: number }> = ({ t, lights = 1, pipe = 0, snow = 1, others = 0 }) => {
  const hx = 120, hy = 1180, hw = 840;
  const px = hx + 52;
  return (
    <g>
      <rect x={-400} y={-400} width={1900} height={2600} fill="#18213b" />
      <circle cx={880} cy={220} r={64} fill="#f4f0d8" />
      <HouseCut x={hx} y={hy} w={hw} t={t} light={0.35 + 0.65 * lights} siding="#9fb9cc" />
      <Soil x={-300} y={hy} w={1700} h={900} t={t} seed="yard91" wet={0.1} />
      <Underground x={-300} y={hy} w={1700} t={t} main={{ depth: 190, k: 1, flow: 0.4 }} gravel={{ depth: 300, h: 50 }} />
      {/* snow on the roof line and the ground */}
      <rect x={-300} y={hy - 18} width={1700} height={22} rx={10} fill="#ffffff" opacity={0.9} />
      {/* the supply pipe: up from the main, along the outside wall, to the kitchen sink */}
      <path d={`M${px},${hy + 190} L${px},${hy - 150} L${px + 90},${hy - 150}`} fill="none" stroke={INK} strokeWidth={30} strokeLinejoin="round" />
      <path d={`M${px},${hy + 190} L${px},${hy - 150} L${px + 90},${hy - 150}`} fill="none" stroke={pipe > 0 ? "#7fd0ff" : COPPER} strokeWidth={18} strokeLinejoin="round" opacity={1} />
      {pipe > 0 ? <path d={`M${px},${hy + 190} L${px},${hy - 150} L${px + 90},${hy - 150}`} fill="none" stroke="#bfeaff" strokeWidth={46} opacity={0.35 * pipe} strokeLinejoin="round" /> : null}
      {others > 0 ? (
        <g opacity={others}>
          {[[hx + 560, hy - 330], [hx + 360, hy - 440]].map(([x, top]) => (
            <g key={x}>
              <path d={`M${x},${hy + 190} L${x},${top}`} fill="none" stroke={INK} strokeWidth={30} />
              <path d={`M${x},${hy + 190} L${x},${top}`} fill="none" stroke="#7fd0ff" strokeWidth={18} />
            </g>
          ))}
        </g>
      ) : null}
      <Block x={px + 70} y={hy - 168} w={120} h={20} fill="#c9d2dc" r={8} shadow={false} sw={4} />
      <Rain x={-300} y={-300} w={1700} h={1500} t={t} k={snow} snow seed={191} />
    </g>
  );
};
export const NIGHT = { px: 172, hy: 1180 };

const props = { CopperPipe, Faucet, Wall, Gauge, PushArrows, Query, NightHouse };
export default props;
