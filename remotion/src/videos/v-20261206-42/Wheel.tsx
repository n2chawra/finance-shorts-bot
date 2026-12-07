// Wheel (flat, blueprint): the ICE coach wheel cut open. Modes (params.mode):
//   layers  the whole wheel on the rail, then its three rings: the steel core lights, the rubber ring slides on round
//           it, the thin steel tyre presses on over the rubber;
//   flex    the wheel rolling under the coach floor: hum lines fade out (QUIET CABIN), the thin tyre turns amber and
//           squashes flat at the rail on every turn;
//   crack   close on the tyre's inner face against the rubber: a red crack starts and grows outward; the rubber is
//           drawn over it; pull back to a wheel that looks whole outside (HIDDEN).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { AMBER, Chip, Grid, ICE, INK, k01, moments, RED, sm, StampHtml } from "./ui";

type Params = { mode?: string };
const CX = 540, CY = 860, R_CORE = 250, R_RUB = 290, R_TYRE = 340;
const STEEL = "#cfd8e2", STEEL_D = "#8e9aa8", RUBBER = "#1d1f22";

/** A ring between r0 and r1, its bottom flattened by `squash` (px) where it meets the rail. */
const ringPath = (r0: number, r1: number, squash: number) => {
  const pts = (r: number, flat: number) => Array.from({ length: 73 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    let x = Math.cos(a) * r, y = Math.sin(a) * r;
    const lim = r - flat;
    if (y > lim) y = lim + (y - lim) * 0.15;
    return `${(CX + x).toFixed(1)},${(CY + y).toFixed(1)}`;
  });
  const o = pts(r1, squash), n = pts(r0, squash * 0.6).reverse();
  return `M ${o.join(" L ")} Z M ${n.join(" L ")} Z`;
};

/** The rail, sleepers and ballast under the wheel, filling the lower frame. */
const Ground: React.FC = () => (
  <g>
    <rect x={-300} y={CY + R_TYRE + 70} width={1680} height={900} fill="#123a6a" />
    {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={-200 + ((i * 97) % 1500)} cy={CY + R_TYRE + 120 + ((i * 53) % 600)} r={14 + (i % 4) * 4} fill="#2a5a8f" opacity={0.7} />)}
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-260 + i * 420} y={CY + R_TYRE + 50} width={300} height={44} rx={6} fill="#5c4a37" stroke={INK} strokeWidth={3} />)}
    <rect x={-300} y={CY + R_TYRE} width={1680} height={56} fill="#9fb0c2" stroke={INK} strokeWidth={4} />
  </g>
);

const Wheel: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "layers";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (at: number, len = 12) => sm((t - at) / len);
  const end = Math.max(m.end, 30);

  if (mode === "layers") {
    const core = r(e("core"), 10), rub = r(e("rubber"), 14), tyre = r(e("tyre"), 12);
    const spin = t * 0.6;
    return (
      <Grid t={t} zoom={1 + 0.1 * r(e("core"), 20) - 0.05 * r(e("tyre"), 20)} cx={540} cy={860} tag="principle"
        html={<>
          <Chip t={t} at={e("core")} text="STEEL CORE" top={300} size={46} border={ICE} />
          <Chip t={t} at={e("rubber")} text="RUBBER RING" top={380} size={46} color={INK} border={INK} />
          <Chip t={t} at={e("tyre")} text="THIN STEEL TYRE" top={460} size={46} color={AMBER} border={AMBER} />
        </>}>
        <Ground />
        <Alive x={CX} y={CY + R_TYRE} hit={e("tyre")}>
          <g>
            {/* the core: a disc with a hub and bolt circle, lit on its word */}
            <circle cx={CX} cy={CY} r={R_CORE} fill={core > 0 ? "#9fb6cc" : "#4d6a8a"} stroke={INK} strokeWidth={6} />
            <circle cx={CX} cy={CY} r={70} fill={STEEL_D} stroke={INK} strokeWidth={5} />
            {Array.from({ length: 8 }, (_, i) => { const a = spin * 0.02 + (i / 8) * Math.PI * 2; return <circle key={i} cx={CX + Math.cos(a) * 160} cy={CY + Math.sin(a) * 160} r={16} fill={STEEL} stroke={INK} strokeWidth={3} />; })}
            {core > 0 && <circle cx={CX} cy={CY} r={R_CORE + 6} fill="none" stroke={ICE} strokeWidth={10} opacity={core * (0.6 + 0.3 * Math.sin(t / 5))} />}
            {/* the rubber ring sliding on from outside */}
            {rub > 0 && <g opacity={k01(rub * 2)} transform={`translate(${CX} ${CY}) scale(${1.35 - 0.35 * rub}) translate(${-CX} ${-CY})`}><path d={ringPath(R_CORE, R_RUB, 0)} fill={RUBBER} fillRule="evenodd" stroke={INK} strokeWidth={4} /></g>}
            {/* the thin tyre pressing on over it */}
            {tyre > 0 && <g opacity={k01(tyre * 2)} transform={`translate(${CX} ${CY}) scale(${1.25 - 0.25 * tyre}) translate(${-CX} ${-CY})`}><path d={ringPath(R_RUB, R_TYRE, 0)} fill={STEEL} fillRule="evenodd" stroke={INK} strokeWidth={5} /></g>}
            {/* before the layers arrive, the whole wheel outline */}
            <circle cx={CX} cy={CY} r={R_TYRE} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="18 12" opacity={1 - tyre} />
          </g>
        </Alive>
      </Grid>
    );
  }

  if (mode === "flex") {
    const thin = r(e("thin"), 10);
    const cycle = t >= e("flexed") ? 0.5 - 0.5 * Math.cos(((t - e("flexed")) / 18) * Math.PI * 2) : 0;
    const squash = 8 + 34 * cycle;
    const hum = 1 - r(e("hum"), 14);
    const spin = t * 0.08;
    return (
      <Grid t={t} zoom={1.05 + 0.12 * r(e("hum"), 14) - 0.1 * r(e("flexed"), 16)} cx={540} cy={820 - 160 * r(e("hum"), 14) + 160 * r(e("flexed"), 16)} tag="principle"
        html={<>
          <Chip t={t} at={e("hum")} text="QUIET CABIN" top={300} size={46} border={ICE} />
          <Chip t={t} at={e("flexed")} text="TYRE FLEXES" top={380} size={50} color={AMBER} border={AMBER} />
        </>}>
        <Ground />
        {/* the coach floor over the wheel with hum lines fading */}
        <rect x={-300} y={380} width={1680} height={60} fill="#e7ecf1" stroke={INK} strokeWidth={5} />
        <rect x={-300} y={300} width={1680} height={80} fill="#d0202a" opacity={0.85} />
        {hum > 0 && [0, 1, 2].map((i) => (
          <path key={i} d={`M ${120 + i * 300} 280 q 30 -30 60 0 t 60 0 t 60 0`} stroke={INK} strokeWidth={6} fill="none" opacity={hum * (0.5 + 0.5 * Math.sin(t / 3 + i))} />
        ))}
        <rect x={CX - 40} y={440} width={80} height={CY - 440} fill={STEEL_D} stroke={INK} strokeWidth={4} />
        <circle cx={CX} cy={CY} r={R_CORE} fill="#6f8aa6" stroke={INK} strokeWidth={6} />
        {Array.from({ length: 6 }, (_, i) => { const a = spin + (i / 6) * Math.PI * 2; return <line key={i} x1={CX} y1={CY} x2={CX + Math.cos(a) * (R_CORE - 20)} y2={CY + Math.sin(a) * (R_CORE - 20)} stroke={STEEL_D} strokeWidth={14} />; })}
        <circle cx={CX} cy={CY} r={60} fill={STEEL} stroke={INK} strokeWidth={5} />
        <path d={ringPath(R_CORE, R_RUB, squash * 0.6)} fill={RUBBER} fillRule="evenodd" stroke={INK} strokeWidth={4} opacity={0.95 + 0.05 * Math.sin(t / 4)} />
        <Alive x={CX} y={CY + R_TYRE} hit={e("flexed")}>
          <path d={ringPath(R_RUB, R_TYRE, squash)} fill={thin > 0 ? AMBER : STEEL} fillRule="evenodd" stroke={INK} strokeWidth={5} />
        </Alive>
        {cycle > 0.2 && <path d={`M ${CX - 120} ${CY + R_TYRE + 10} L ${CX + 120} ${CY + R_TYRE + 10}`} stroke={RED} strokeWidth={8} opacity={cycle} />}
      </Grid>
    );
  }

  // crack: close on the lower left of the tyre's inner face
  const grow = r(e("crack"), Math.max(16, e("see") - e("crack")));
  const cover = r(e("inside"), 12);
  const back = r(e("see"), 16);
  const zoom = 1.22 - 0.22 * back;
  const fx = CX - 230, fy = CY + 200; // a point on the tyre's inner face
  const a0 = Math.atan2(fy - CY, fx - CX);
  const ri = R_RUB, ro = R_RUB + (R_TYRE - R_RUB) * k01(grow * 1.1);
  return (
    <Grid t={t} zoom={zoom} cx={fx + (CX - fx) * (0.45 + 0.55 * back)} cy={fy + (CY - fy) * (0.3 + 0.7 * back)} tag="principle"
      html={<>
        <Chip t={t} at={e("crack")} text="FATIGUE CRACK" top={300} size={50} color={RED} border={RED} />
        {t >= e("see") && <StampHtml t={t} at={e("see")} text="HIDDEN" x={300} y={420} size={90} />}
      </>}>
      <Ground />
      <circle cx={CX} cy={CY} r={R_CORE} fill="#6f8aa6" stroke={INK} strokeWidth={6} />
      <circle cx={CX} cy={CY} r={60} fill={STEEL} stroke={INK} strokeWidth={5} />
      <path d={ringPath(R_RUB, R_TYRE, 0)} fill={STEEL} fillRule="evenodd" stroke={INK} strokeWidth={5} />
      {/* the crack from the inner face outward, jagged */}
      {grow > 0 && (
        <Alive x={fx} y={fy} hit={e("grew")}>
          <path d={Array.from({ length: 7 }, (_, i) => {
            const rr = ri + ((ro - ri) * i) / 6;
            const j = (i % 2 ? 1 : -1) * 0.03;
            return `${i ? "L" : "M"} ${CX + Math.cos(a0 + j) * rr} ${CY + Math.sin(a0 + j) * rr}`;
          }).join(" ")} stroke={RED} strokeWidth={9} fill="none" opacity={0.85 + 0.15 * Math.sin(t / 3)} />
          {grow > 0.4 && <path d={`M ${CX + Math.cos(a0) * (ri + (ro - ri) * 0.4)} ${CY + Math.sin(a0) * (ri + (ro - ri) * 0.4)} l ${-50 * k01((grow - 0.4) * 2)} ${-20 * k01((grow - 0.4) * 2)}`} stroke={RED} strokeWidth={7} fill="none" />}
        </Alive>
      )}
      {/* the rubber drawn over the inner face: the crack still glows under it */}
      <g opacity={0.35 + 0.6 * cover}><path d={ringPath(R_CORE, R_RUB + 4, 0)} fill={RUBBER} fillRule="evenodd" stroke={INK} strokeWidth={4} /></g>
      <circle cx={CX} cy={CY} r={R_TYRE + 2} fill="none" stroke={INK} strokeWidth={6} />
      <circle cx={fx} cy={fy} r={60 + 6 * Math.sin(t / 5)} fill="none" stroke={RED} strokeWidth={5} opacity={0.4 * (1 - back) + 0.2} />
      <rect x={0} y={0} width={1} height={1} fill="none" opacity={end > 0 ? 0 : 1} />
    </Grid>
  );
};
export default Wheel;
