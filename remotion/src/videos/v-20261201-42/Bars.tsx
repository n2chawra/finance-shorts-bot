// Bars (flat, portrait, night-grid look): the Grayrigg points from above, drawn big. The two fixed rails run up the
// frame, the two moving rails inside them, three stretcher bars across. bolts mode: the third bar glows amber, its
// bolts drop out and the holes stay red (NO BOLTS), it snaps in two, the bars beside it break or come loose
// (BROKE OR CAME LOOSE).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { AMBER, Chip, Grid, INK, moments, ramp, RED, StampHtml, TypeText } from "./ui";

const STEEL = "#c9ced3", BAR = "#8b939b", LX = 300, RX = 780, TOP = 300, BOT = 1300;
const BARS = [560, 800, 1040];

const Bars: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const drawK = ramp(t, -8, 12);
  const lostK = ramp(t, e("lost"), 14);
  const snap = ramp(t, e("snapped"), 8);
  const loose = ramp(t, e("loose"), 14);
  // the moving rails: x of the left and right moving rail along y (they taper to their toes at the top)
  const mlx = LX + 40, mrx = RX - 150;
  const keys: [number, number, number, number][] = [[0, 1.0, 540, 860], [e("bolts"), 1.28, 520, 1040], [e("loose"), 1.06, 540, 860]];
  let zoom = keys[0]![1], cx = keys[0]![2], cy = keys[0]![3];
  for (let i = 1; i < keys.length; i++) { const k = ramp(t, keys[i]![0], 16); zoom += (keys[i]![1] - zoom) * k; cx += (keys[i]![2] - cx) * k; cy += (keys[i]![3] - cy) * k; }
  zoom += 0.01 * Math.sin(t / 40);
  const html = (
    <>
      <Chip t={t} at={-20} text="GRAYRIGG POINTS · FROM ABOVE" top={290} size={44} color={INK} border={AMBER} />
      {t >= e("loose") && <StampHtml t={t} at={e("loose")} text="BROKE OR CAME LOOSE" x={90} y={1200} size={60} />}
    </>
  );
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} html={html} tag="reported">
      <g opacity={drawK}>
        {/* sleepers */}
        {Array.from({ length: 14 }, (_, i) => <rect key={i} x={LX - 150} y={TOP + 20 + i * 72} width={RX - LX + 300} height={34} rx={6} fill="#3b3631" opacity={0.9} />)}
        {/* the fixed rails */}
        {[LX, RX].map((x) => <rect key={x} x={x - 14} y={TOP - 60} width={28} height={BOT - TOP + 120} fill={STEEL} stroke="#0b1220" strokeWidth={4} />)}
        {/* the moving rails */}
        {[mlx, mrx].map((x, i) => <path key={i} d={`M ${x - 10} ${BOT + 60} L ${x + 10} ${BOT + 60} L ${x + 4} ${TOP + 40} L ${x - 2} ${TOP + 40} Z`} fill={AMBER} stroke="#0b1220" strokeWidth={4} opacity={0.95} />)}
        <TypeText x={mlx + 30} y={TOP + 120} t={t} at={-10} text="MOVING RAILS" size={44} color={AMBER} />
        {/* the stretcher bars */}
        {BARS.map((y, i) => {
          const third = i === 2;
          const lit = third ? ramp(t, e("bar"), 8) : ramp(t, e("beside") + (i === 0 ? 0 : 4), 8);
          const col = third ? (snap > 0 ? RED : lit > 0 ? AMBER : BAR) : loose > 0 ? RED : lit > 0 ? AMBER : BAR;
          const w = mrx - mlx;
          if (third && snap > 0) {
            return (
              <g key={i}>
                <rect x={mlx} y={y - 22} width={w / 2 - 18 * snap} height={44} rx={8} fill={col} transform={`rotate(${-6 * snap} ${mlx} ${y})`} />
                <rect x={mlx + w / 2 + 18 * snap} y={y - 22} width={w / 2 - 18 * snap} height={44} rx={8} fill={col} transform={`rotate(${6 * snap} ${mrx} ${y})`} />
              </g>
            );
          }
          if (!third && loose > 0) {
            // the first breaks at its middle, the second swings loose on one end
            return i === 0 ? (
              <g key={i}>
                <rect x={mlx} y={y - 22} width={w * 0.45} height={44} rx={8} fill={col} transform={`rotate(${8 * loose} ${mlx} ${y})`} />
                <rect x={mlx + w * 0.55} y={y - 22} width={w * 0.45} height={44} rx={8} fill={col} transform={`rotate(${-5 * loose} ${mrx} ${y})`} />
              </g>
            ) : <rect key={i} x={mlx} y={y - 22} width={w} height={44} rx={8} fill={col} transform={`rotate(${18 * loose} ${mlx} ${y})`} />;
          }
          return <rect key={i} x={mlx} y={y - 22} width={w} height={44} rx={8} fill={col} stroke="#0b1220" strokeWidth={3} />;
        })}
        {/* bolts at each bar end: the third bar's drop out and leave red holes */}
        {BARS.map((y, i) => [mlx + 26, mrx - 26].map((x, j) => {
          const third = i === 2;
          if (!third) return <circle key={`${i}${j}`} cx={x} cy={y} r={14} fill={STEEL} stroke="#0b1220" strokeWidth={3} />;
          const fall = lostK;
          return (
            <g key={`${i}${j}`}>
              <circle cx={x} cy={y} r={16} fill={fall > 0 ? RED : "#0b1220"} opacity={0.4 + 0.6 * fall} />
              {fall < 1 && <circle cx={x + (j ? 60 : -60) * fall} cy={y + 140 * fall * fall} r={14} fill={STEEL} opacity={1 - fall} />}
            </g>
          );
        }))}
        <TypeText x={mlx + 40} y={BARS[2]! + 100} t={t} at={e("bolts")} text="NO BOLTS" size={52} color={RED} />
        <TypeText x={mlx + 40} y={BARS[0]! - 50} t={t} at={-6} text="STRETCHER BARS" size={44} color={INK} />
      </g>
    </Grid>
  );
};
export default Bars;
