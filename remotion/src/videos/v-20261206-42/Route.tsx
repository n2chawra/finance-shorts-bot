// Route (flat, blueprint): the payoff. A strip map of the line drawn on the board, from where the tyre broke (bottom) up
// to the road bridge at Eschede (top). A red dot marks the break, a train marker runs up the line with a red trail
// behind it, and the distance counter beside the trail counts up to the figure as the marker reaches the bridge.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Alive, Ring } from "../../flat/life";
import { AMBER, Chip, figOf, Grid, ICE, INK, moments, Readout, RED, sm } from "./ui";

// the line, bottom (the break) to top (the bridge)
const PTS: [number, number][] = ([[520, 1300], [560, 1150], [610, 1000], [600, 850], [540, 720], [500, 600], [520, 480], [560, 380]] as [number, number][]).map(([x, y]) => [x, 560 + ((y - 380) * 620) / 920]);
const at = (u: number): [number, number] => {
  const f = Math.max(0, Math.min(1, u)) * (PTS.length - 1), i = Math.min(PTS.length - 2, Math.floor(f)), k = f - i;
  const a = PTS[i]!, b = PTS[i + 1]!;
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
};

const Route: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const r = (a: number, len = 12) => sm((t - a) / len);
  const end = Math.max(m.end, 30);
  const run = r(e("ridden"), Math.max(12, end - 8 - e("ridden")));
  const head = at(run);
  const trail = Array.from({ length: 41 }, (_, i) => at((run * i) / 40)).map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
  const line = Array.from({ length: 41 }, (_, i) => at(i / 40)).map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
  const zoom = 1.05 + 0.1 * r(e("broken"), 14) - 0.1 * r(e("along"), 20);
  const cy = 900 + 150 * r(e("broken"), 14) - 180 * r(e("ridden"), Math.max(12, end - e("ridden")));
  return (
    <Grid t={t} zoom={zoom} cx={540} cy={cy} tag="reported"
      html={<>
        <Chip t={t} at={-40} text="THE LINE TO ESCHEDE" top={300} size={46} border={ICE} />
        <Readout x={70} y={680} label="RIDDEN · KM" k={r(e("ridden") - 6, 6)} value={countText(figOf(p, "km"), run)} color={RED} t={t} hit={e("along")} />
      </>}>
      {/* fields and woods either side of the line, as on a survey sheet */}
      {Array.from({ length: 18 }, (_, i) => (
        <rect key={i} x={-200 + (i % 6) * 260 + (i % 2) * 40} y={200 + Math.floor(i / 6) * 520 + (i % 3) * 60} width={200} height={300 + (i % 4) * 40} rx={20}
          fill={i % 3 ? "#1d4f86" : "#245c96"} stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
      ))}
      <path d="M -200 1500 C 200 1600 700 1450 1300 1600" stroke="#5fa0d8" strokeWidth={22} fill="none" opacity={0.5} />
      {/* the railway: a thick white line with sleeper ticks */}
      <path d={line} stroke={INK} strokeWidth={18} fill="none" />
      <path d={line} stroke="#123a6a" strokeWidth={6} fill="none" strokeDasharray="4 26" />
      <path d={`M ${PTS[0]![0]} ${PTS[0]![1]} L ${PTS[0]![0] - 40} 1900`} stroke={INK} strokeWidth={18} opacity={0.6} />
      {/* the bridge at the top: a road across the line */}
      <rect x={300} y={535} width={520} height={50} fill="#e7ecf1" stroke={INK} strokeWidth={5} transform="rotate(-8 560 560)" />
      <text x={660} y={500} fill={INK} fontSize={48} fontFamily="'Courier Prime', monospace" fontWeight={700}>BRIDGE</text>
      {/* the break */}
      <Alive x={PTS[0]![0]} y={PTS[0]![1]} k={r(e("broken"), 8)} hit={e("broken")}>
        <circle cx={PTS[0]![0]} cy={PTS[0]![1]} r={26} fill={RED} stroke={INK} strokeWidth={5} />
      </Alive>
      {t >= e("broken") && <text x={PTS[0]![0] + 50} y={PTS[0]![1] + 14} fill={RED} fontSize={48} fontFamily="'Courier Prime', monospace" fontWeight={700}>TYRE BREAKS</text>}
      {/* the red trail and the train marker */}
      {run > 0 && <path d={trail} stroke={RED} strokeWidth={14} fill="none" />}
      {t >= e("ridden") - 4 && (
        <g transform={`translate(${head[0]} ${head[1]})`}>
          <rect x={-22} y={-60} width={44} height={110} rx={18} fill="#f3f4f2" stroke={INK} strokeWidth={5} />
          <rect x={-22} y={-10} width={44} height={10} fill="#d0202a" />
        </g>
      )}
      {run >= 0.99 && <Ring x={560} y={563} r={120} ry={60} k={r(end - 14, 10)} color={AMBER} hit={end - 14} />}
    </Grid>
  );
};
export default Route;
