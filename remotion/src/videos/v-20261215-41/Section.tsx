// Section (flat, the cross-section sheet): the hollow cut open along the stream, upstream on the left. Mode `built`:
// the rock floor and the lower dam draw on, the old pond's grey sludge fills in behind it on "company"; a dump truck at
// the top of the new pile tips its bed on "dumped" and black waste slides off; the pile grows across the hollow on
// "waste" while the TONS counter on the truck's door counts to the figure; OLD POND types on over the sludge on "old";
// the pile's base sinks into the sludge, the sunk part turning amber, and ON SLUDGE types on on "sludge".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion, SourceLine } from "../../flat/kit";
import { Alive, ClockCtx } from "../../flat/life";
import { AMBER, Grid, k01, moments, ramp, RED, sm, TypeText, W } from "./ui";

const FLOOR = 1300, SLUDGE_TOP = 1150, D2_X = 860;
const INKD = "#16181b", ROCK = "#b9a78f", ROCK_DK = "#8f7e68", SLUDGE = "#8b9096", COAL = "#1f1e1c";

type Cam = { f: number; z: number; cx: number; cy: number };
function camAt(t: number, keys: Cam[]): Cam {
  let a = keys[0]!;
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i]!;
    if (t < b.f) {
      const u = sm((t - a.f) / Math.max(1, b.f - a.f));
      return { f: t, z: a.z + (b.z - a.z) * u, cx: a.cx + (b.cx - a.cx) * u, cy: a.cy + (b.cy - a.cy) * u };
    }
    a = b;
  }
  return a;
}

/** A dump truck in side view, cab on the right, its bed tipping by `tip` 0..1; the counter plate on its door. */
const Truck: React.FC<{ x: number; y: number; tip: number; t: number }> = ({ x, y, tip, t }) => (
  <g transform={`translate(${x} ${y})`}>
    {[ -90, 30, 110 ].map((wx) => (
      <g key={wx} transform={`translate(${wx} -18) rotate(${-t * 4} 0 0)`}>
        <circle r={34} fill="#222" stroke={INKD} strokeWidth={3} /><circle r={14} fill="#888" /><rect x={-3} y={-30} width={6} height={60} fill="#555" />
      </g>
    ))}
    <rect x={-150} y={-70} width={320} height={26} fill="#3d4247" stroke={INKD} strokeWidth={3} />
    {/* the cab */}
    <path d="M 60 -70 L 60 -210 L 150 -210 L 175 -140 L 175 -70 Z" fill="#e0b13a" stroke={INKD} strokeWidth={4} />
    <rect x={80} y={-195} width={60} height={50} fill="#9cc3d6" stroke={INKD} strokeWidth={3} />
    {/* the bed, hinged at its rear (left) end */}
    <g transform={`rotate(${-38 * tip} -150 -70)`}>
      <path d="M -165 -70 L -175 -190 L 50 -190 L 50 -70 Z" fill="#c9952c" stroke={INKD} strokeWidth={4} />
      {tip < 0.6 ? <path d={`M -170 -190 Q -60 ${-240 + 30 * tip} 45 -190 Z`} fill={COAL} /> : null}
    </g>
  </g>
);

const Section: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const tons = ((p.beat.params as { fig?: { tons?: string } }).fig ?? {}).tons ?? "";

  const ground = ramp(t, Math.min(e("company"), 2) - 2, 14);
  const sludge = ramp(t, e("company") + 4, 16);
  const tip = ramp(t, e("dumped"), 14);
  const pile = k01(0.35 + 0.65 * sm((t - e("dumped") - 4) / Math.max(12, e("old") - e("dumped"))));
  const sink = ramp(t, e("sludge"), 18);
  const tonsK = k01((t - e("waste") + 6) / Math.max(8, e("old") - e("waste")));
  const cam = camAt(t, [
    { f: 0, z: 1.0, cx: W / 2, cy: 900 }, { f: e("dumped") - 3, z: 1.0, cx: W / 2, cy: 900 },
    { f: e("dumped") + 24, z: 1.06, cx: 560, cy: 1080 }, { f: e("sludge") - 3, z: 1.06, cx: 560, cy: 1100 },
    { f: e("sludge") + 24, z: 1.1, cx: 540, cy: 1185 }, { f: end + 10, z: 1.12, cx: 540, cy: 1190 },
  ]);

  // the new pile: a trapezoid from its upstream toe (left) to the dumping edge (right), its base pressed into the sludge
  const L = 120, R = 160 + 470 * pile, TOP = SLUDGE_TOP - 70 - 380 * pile, base = SLUDGE_TOP + 70 * sink;
  const pilePath = `M ${L} ${base} L ${L + 120} ${TOP} L ${R - 40} ${TOP} L ${R + 160} ${base} Z`;
  const drive = ramp(t, 0, Math.max(16, e("dumped") - 4));
  const truckX = R - 60 + 520 * (1 - drive), truckY = TOP + 6 * Math.sin(t / 3) * (1 - drive);
  return (
    <Grid t={t} zoom={cam.z} cx={cam.cx} cy={cam.cy} tag="reported" html={<SourceLine p={p} y={250} />}>
      <ClockCtx.Provider value={{ t, fps: 30 }}>
      <g opacity={ground}>
        {/* the hollow's rock floor and the hillside beyond */}
        <path d={`M -200 ${FLOOR} L 1280 ${FLOOR + 60} L 1280 1700 L -200 1700 Z`} fill={ROCK} stroke={INKD} strokeWidth={3} />
        {Array.from({ length: 16 }, (_, i) => <line key={i} x1={-200 + i * 100} y1={FLOOR + 10 + i * 4} x2={-160 + i * 100} y2={FLOOR + 80 + i * 4} stroke={ROCK_DK} strokeWidth={4} />)}
        {/* the lower dam (right), holding the old pond */}
        <path d={`M ${D2_X - 60} ${FLOOR + 10} L ${D2_X} ${SLUDGE_TOP - 30} L ${D2_X + 60} ${SLUDGE_TOP - 30} L ${D2_X + 170} ${FLOOR + 20} Z`} fill="#4a4743" stroke={INKD} strokeWidth={3} />
      </g>
      {/* the old pond's sludge behind it */}
      <rect x={-200} y={SLUDGE_TOP + (FLOOR - SLUDGE_TOP) * (1 - sludge)} width={D2_X - 40 + 200} height={(FLOOR - SLUDGE_TOP) * sludge + 10} fill={SLUDGE} opacity={0.95} />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M ${-150 + i * 140} ${SLUDGE_TOP + 40 + (i % 2) * 30} q 30 -10 60 0 t 60 0`} stroke="#a6abb1" strokeWidth={4} fill="none" opacity={sludge} />)}
      <TypeText x={150} y={SLUDGE_TOP + 100} t={t} at={e("old")} text="OLD POND · SLUDGE" size={46} color={INKD} />
      {/* the coal-waste pile */}
      {pile > 0.02 ? (
        <Alive x={(L + R) / 2} y={base} hit={e("waste")} idle={0.15}>
          <path d={pilePath} fill={COAL} stroke={INKD} strokeWidth={3} />
          {Array.from({ length: 26 }, (_, i) => {
            const u = (i * 37) % 26 / 26;
            return <circle key={i} cx={L + 140 + u * (R - L - 140)} cy={TOP + 18 + ((i * 53) % 11) * ((base - TOP - 30) / 11)} r={6 + (i % 4) * 3} fill="#3a3834" />;
          })}
          {/* the part pressed down into the sludge */}
          {sink > 0.02 ? <rect x={L + 10} y={SLUDGE_TOP} width={R + 140 - L} height={70 * sink} fill={AMBER} opacity={0.75} /> : null}
          {sink > 0.02 ? <line x1={L - 40} y1={SLUDGE_TOP} x2={R + 220} y2={SLUDGE_TOP} stroke={RED} strokeWidth={6} strokeDasharray="24 14" opacity={sink} /> : null}
        </Alive>
      ) : null}
      {/* waste sliding off the bed */}
      {tip > 0.2 && pile < 1 ? Array.from({ length: 10 }, (_, i) => {
        const a = ((t * 0.06 + i / 10) % 1);
        return <circle key={i} cx={truckX - 170 - a * 80} cy={truckY - 150 + a * 160} r={10 + (i % 3) * 5} fill={COAL} />;
      }) : null}
      <g transform={`translate(${truckX} ${truckY}) scale(1.3) translate(${-truckX} ${-truckY})`}>
        <Truck x={truckX} y={truckY} tip={tip} t={t * (1 - 0.8 * drive)} />
      </g>
      {/* the tally board planted on the hillside: the tons dumped */}
      {t >= e("waste") - 8 ? (
      <Alive x={800} y={900} hit={e("waste")} out={1e9} idle={0.3}>
        <g transform={`translate(0 ${(1 - ramp(t, e("waste") - 8, 10)) * -120})`} opacity={ramp(t, e("waste") - 8, 6)}>
        <rect x={786} y={900} width={28} height={SLUDGE_TOP - 900} fill="#6b5236" stroke={INKD} strokeWidth={3} />
        <rect x={600} y={760} width={330} height={150} rx={10} fill="#0d0f12" stroke={AMBER} strokeWidth={5} />
        <text x={614} y={808} fontFamily="'Courier Prime', monospace" fontWeight={700} fontSize={46} fill="#f2f4f5">TONS DUMPED</text>
        <text x={618} y={890} fontFamily="Anton, Poppins, sans-serif" fontSize={74} fill={AMBER}>{countText(tons, tonsK)}</text>
        </g>
      </Alive>) : null}
      <TypeText x={L + 150} y={TOP + 130} t={t} at={e("waste")} text="COAL WASTE" size={50} color="#f2f4f5" />
      <TypeText x={150} y={SLUDGE_TOP + 215} t={t} at={e("sludge")} text="ON SLUDGE" size={58} color={RED} />
      </ClockCtx.Provider>
    </Grid>
  );
};
export default Section;
