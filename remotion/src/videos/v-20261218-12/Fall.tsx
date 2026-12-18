// Turn: "In {fact3}, France went to war with Prussia and called them home. Weeks later, Italy's troops broke through at
// Porta Pia." Europe: the year on a sign, France lights, a Prussian black-and-white flag faces it, an arrow pulls the
// French soldiers home from Rome; then a whip to Rome close: a calendar flips, Italy's soldiers line up at the city wall,
// the wall cracks open at the Porta Pia gate and Italy's colours sweep over the patch.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { FlowArrow, Sign } from "../../flat/life";
import { MapWhip } from "../../flat/whip";
import { Dome, Map, On, PapalFlag, ROME, SEA, Troop, type Frame } from "./props";
import { INK } from "../../flat/kit";

const EU: Frame = { center: [7.5, 46.5], scale: 2300 };

const PrussiaFlag: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const w = Math.sin(t / 6) * 3;
  return (
    <g transform={`translate(0 ${(1 - Math.min(1, k)) * -160})`} opacity={Math.min(1, k * 2)}>
      <line x1={x} y1={y} x2={x} y2={y - 200} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <g transform={`translate(${x + 3} ${y - 200 + w}) skewY(${w})`}>
        <rect x={-2} y={-2} width={134} height={92} fill={INK} />
        <rect x={0} y={0} width={130} height={30} fill="#1b1b1b" /><rect x={0} y={30} width={130} height={28} fill="#ffffff" /><rect x={0} y={58} width={130} height={30} fill="#1b1b1b" />
      </g>
    </g>
  );
};

/** Rome's Aurelian Wall seen side on at the Porta Pia: a sky, the city's domes and towers behind, the wall across the
 * frame with its battlements and the gate's arch; `crack` 0..1 splits the stretch right of the gate and `fall` 0..1
 * brings its stones down, leaving a breach the troops pour through. */
const WallScene: React.FC<{ crack: number; fall: number; flash: number; gateLit: number }> = ({ crack, fall, flash, gateLit }) => {
  const Y = 1240, H = 400, top = Y - H;
  const bx0 = 640, bx1 = 900;   // the breach
  const stones: React.ReactNode[] = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 22; c++) {
    const w = 96, h = H / 8, x = -40 + c * w + (r % 2) * (w / 2), y = top + r * h;
    const inBreach = x + w > bx0 && x < bx1 && r < 6 + (c % 2);
    if (inBreach && fall > 0) {
      const q = Math.max(0, Math.min(1, fall * 1.6 - (5 - r) * 0.08 - (c % 3) * 0.05));
      if (q >= 1) continue;
      const dy = q * q * (Y + 160 - y), rot = q * (c % 2 ? 140 : -120), dx = q * (c % 2 ? 50 : -40);
      stones.push(<rect key={`${r}-${c}`} x={x + dx} y={y + dy} width={w - 4} height={h - 4} rx={4} fill="#d2b48a" stroke={INK} strokeWidth={4} transform={`rotate(${rot} ${x + dx + w / 2} ${y + dy + h / 2})`} />);
      continue;
    }
    stones.push(<rect key={`${r}-${c}`} x={x} y={y} width={w - 4} height={h - 4} rx={4} fill={(r + c) % 3 ? "#d8bb90" : "#caa97b"} stroke="#8c6a44" strokeWidth={3} />);
  }
  return (
    <g>
      <defs><linearGradient id="fallsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6c98a" /><stop offset="1" stopColor="#f9e6c4" /></linearGradient></defs>
      <rect x={-100} y={-100} width={1280} height={2200} fill="url(#fallsky)" />
      {/* the city behind the wall: St Peter's dome and bell towers, a little haze; seen through the breach once it falls */}
      <g opacity={0.9}>
        <Dome x={360} y={top + 40} s={1.5} />
        {[120, 560, 780, 960].map((x, i) => <g key={x}><rect x={x - 30} y={top - 120 - i * 18} width={60} height={160 + i * 18} fill="#e3c9a4" stroke={INK} strokeWidth={4} /><path d={`M${x - 36},${top - 120 - i * 18} L${x},${top - 170 - i * 18} L${x + 36},${top - 120 - i * 18} Z`} fill="#c8684a" stroke={INK} strokeWidth={4} /></g>)}
      </g>
      <rect x={-100} y={top} width={1280} height={H} fill="#b99366" />
      {stones}
      {/* battlements */}
      {Array.from({ length: 14 }, (_, i) => {
        const x = -30 + i * 84;
        if (x + 50 > bx0 && x < bx1 && fall > 0.3) return null;
        return <rect key={i} x={x} y={top - 54} width={50} height={56} fill="#d8bb90" stroke={INK} strokeWidth={4} />;
      })}
      {/* the gate */}
      <g transform="translate(300 0)">
        <rect x={-150} y={top - 120} width={300} height={H + 120} fill="#e6d2ae" stroke={INK} strokeWidth={6} />
        <path d={`M-170,${top - 120} L0,${top - 220} L170,${top - 120} Z`} fill="#e6d2ae" stroke={INK} strokeWidth={6} />
        <path d={`M-80,${Y} L-80,${Y - 200} Q0,${Y - 300} 80,${Y - 200} L80,${Y} Z`} fill="#3a2a1c" stroke={INK} strokeWidth={6} />
        <rect x={-120} y={top - 100} width={240} height={70} rx={8} fill="#f4e9cf" stroke={INK} strokeWidth={5} opacity={0.4 + 0.6 * gateLit} />
      </g>
      {/* the crack: a jagged line that runs up the stretch right of the gate */}
      {crack > 0 && fall < 0.4 ? <path d={`M770,${Y} L740,${Y - 90} L800,${Y - 170} L750,${Y - 260} L820,${Y - 330} L790,${top}`} fill="none" stroke="#2a1d14" strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray={`${crack} 1`} /> : null}
      <rect x={-100} y={Y} width={1280} height={900} fill="#9bb86a" />
      <rect x={-100} y={Y} width={1280} height={22} fill="#7d9a52" />
      {/* dust from the breach */}
      {fall > 0 && fall < 1.2 ? Array.from({ length: 9 }, (_, i) => {
        const q = Math.min(1, fall * 1.2), a = (i / 8) * Math.PI;
        return <circle key={i} cx={770 + Math.cos(a) * 200 * q} cy={Y - 60 - Math.sin(a) * 180 * q} r={40 + 50 * q} fill="#efe2c8" stroke="#c9b48e" strokeWidth={3} opacity={0.85 * (1 - q * 0.8)} />;
      }) : null}
      {/* a cannon on the right, its flash on "broke" */}
      <g transform={`translate(1000 ${Y + 120})`}>
        <circle cx={-40} cy={30} r={40} fill="#5a3d24" stroke={INK} strokeWidth={5} />
        <rect x={-150} y={-20} width={170} height={48} rx={14} fill="#3b3b44" stroke={INK} strokeWidth={5} transform={`rotate(${-14 - 4 * flash} -40 4)`} />
        {flash > 0 ? <g opacity={flash}><circle cx={-190} cy={-50} r={70 * flash + 20} fill="#ffe28a" /><circle cx={-190} cy={-50} r={40 * flash + 10} fill="#ffffff" /></g> : null}
      </g>
    </g>
  );
};

const Fall: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { year?: string } }).fig ?? {};
  const fr = m.at("france", 10), pr = m.at("prussia", 26), ho = m.at("home", 40), we = m.at("weeks", 56), tr = m.at("troops", 70), br = m.at("broke", 84), po = m.at("porta", 96);
  const rome = m.t >= we;
  const crack = m.lerp([br, br + 12], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <MapWhip at={we} cut dir={1} zoomOn="map">
        <View zoom={1.02 + m.wave(70, 0.01)}>
          {!rome ? (
            <Map f={EU} colors={{ France: { fill: "#3b5ba5", k: 0.9, flag: "France", trace: m.lerp([fr, fr + 20], [0, 1]) }, Italy: { fill: "#4f9a5a", k: 0.8 } }}>
              <MapLabel at={[10.5, 52.6]} text="PRUSSIA" size={58} k={m.pop(pr)} hit={ho} />
              <On at={[11.0, 51.5]} draw={(x, y) => <PrussiaFlag x={x} y={y} k={m.pop(pr)} t={m.t} />} />
              <MapLabel at={[2.5, 46.5]} text="FRANCE" size={58} k={m.pop(fr)} />
              <On at={ROME} draw={(x0, y0) => <On at={[2.3, 48.9]} draw={(x1, y1) => <FlowArrow from={[x0, y0]} to={[x1, y1]} k={m.lerp([ho - 4, ho + 14], [0, 1])} width={40} color="#3b5ba5" hit={ho + 10} />} />} />
            </Map>
          ) : (
            <g>
              <WallScene crack={crack} fall={m.lerp([br + 6, po + 10], [0, 1])} flash={m.pulse(br, 8)} gateLit={m.lerp([po, po + 8], [0, 1])} />
              <Troop x0={1300} x1={1000 - 300 * m.lerp([po + 4, po + 34], [0, 1])} y={1420} n={6} walk={m.lerp([tr - 4, br + 4], [0, 1])} coat="#2f6b3a" t={m.t} s={118} k={m.pop(tr - 6)} />
              <PapalFlag x={770} y={840} k={m.pop(po + 14)} s={1.3} t={m.t} name="Italy" />
              <MapLabelFree x={300} y={865} text="PORTA PIA" k={m.pop(po - 2)} />
            </g>
          )}
        </View>
      </MapWhip>
      <Sign x={300} y={700} text={fig.year ?? ""} size={84} h={130} pole={160} k={m.pop(2) * (1 - m.lerp([we - 4, we], [0, 1]))} hit={fr} />
      <SourceLine p={p} />
    </Stage>
  );
};
export default Fall;

const MapLabelFree: React.FC<{ x: number; y: number; text: string; k: number }> = ({ x, y, text, k }) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)} transform={`translate(${x} ${y}) scale(${Math.min(1.05, 0.7 + 0.3 * k)})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily="Poppins" fontWeight={900} fontSize={52} fill="#1b1b2a">{text}</text>
    </g>
  );
};
