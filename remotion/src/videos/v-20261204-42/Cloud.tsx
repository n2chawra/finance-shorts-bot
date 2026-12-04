// Cloud (flat, portrait, engineer's cross-section look): why sugar dust explodes. Top: a pile of sugar on a bench, a
// small flame that only smoulders on its surface (SLOW). Bottom: a glass box; a fan blows the same sugar up into a
// cloud, each grain ringed by air; a spark lands, the flame jumps grain to grain, the whole cloud flashes at once and
// the lid blows off (ALL AT ONCE). General principle, no figures.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { rng } from "../../flat/kit";
import { AMBER, ArrowSvg, Chip, Grid, k01, moments, ramp, RED, StampHtml, TypeText } from "./ui";

const SUGAR = "#f4f1ea", EDGE = "#111111", FLAME = "#ff8a1a", BOX = { x: 200, y: 930, w: 680, h: 380 };
const R = rng("sugar-cloud");
const GRAINS = Array.from({ length: 70 }, () => ({ x: R(), y: R(), ph: R() * 6.28 }));

const Cloud: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);

  const keys: [number, number, number, number][] = [[0, 1.0, 540, 900], [e("cloud"), 1.08, 540, 1010], [e("once"), 1.02, 540, 930]];
  let zoom = keys[0]![1], cx = keys[0]![2], cy = keys[0]![3];
  for (let i = 1; i < keys.length; i++) { const k = ramp(t, keys[i]![0], 16); zoom += (keys[i]![1] - zoom) * k; cx += (keys[i]![2] - cx) * k; cy += (keys[i]![3] - cy) * k; }
  zoom += 0.01 * Math.sin(t / 40);

  const flameK = ramp(t, e("barely"), 8);
  const blow = ramp(t, e("Blown"), 20);
  const spread = ramp(t, e("cloud"), 14);
  const spark = ramp(t, e("every"), 6);
  const jump = k01((t - e("grain")) / Math.max(10, e("once") - e("grain")));
  const flash = ramp(t, e("once"), 5) * (1 - 0.6 * ramp(t, e("once") + 10, 20));
  const lid = ramp(t, e("once"), 10);
  // the spark's point in the box; grains light by distance from it as the flame jumps
  const sx = BOX.x + BOX.w * 0.35, sy = BOX.y + BOX.h * 0.55;

  const html = (
    <>
      {t < e("Blown") && <Chip t={t} at={e("pile")} text="A PILE OF SUGAR" top={290} size={46} hit={e("barely")} />}
      {t < e("Blown") && <Chip t={t} at={e("burns")} text="SLOW" top={380} size={50} color={AMBER} border={AMBER} hit={e("burns")} />}
      {t >= e("Blown") && <Chip t={t} at={e("Blown")} text="THE SAME SUGAR, AS A CLOUD" top={290} size={44} hit={e("every")} />}
      {t >= e("once") && <StampHtml t={t} at={e("once")} text="ALL AT ONCE" x={240} y={1180} size={84} />}
    </>
  );
  return (
    <Grid t={t} zoom={zoom} cx={cx} cy={cy} html={html} tag="principle">
      <g transform="translate(540 930) scale(1.45) translate(-540 -1010)">
      {/* the bench and the pile */}
      <rect x={120} y={830} width={840} height={26} fill="#c4c8cd" stroke={EDGE} strokeWidth={3} />
      <path d="M 300 830 Q 420 700 540 830 Z" fill={SUGAR} stroke={EDGE} strokeWidth={4} />
      {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={320 + (i * 37) % 200} cy={820 - ((i * 13) % 60)} r={3} fill="#d8d3c8" />)}
      {flameK > 0 && (
        <g opacity={flameK} transform={`translate(420 ${742}) scale(${0.8 + 0.12 * Math.sin(t / 3)})`}>
          <path d="M -26 0 Q -20 -50 0 -78 Q 20 -50 26 0 Z" fill={FLAME} />
          <path d="M -12 0 Q -8 -28 0 -44 Q 8 -28 12 0 Z" fill="#ffd27a" />
        </g>
      )}
      {flameK > 0 && t < e("Blown") && <TypeText x={560} y={810} t={t} at={e("burns")} text="SMOULDERS" size={32} color={EDGE} />}
      {/* the glass box, the fan, the cloud */}
      <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} fill="rgba(191,225,247,0.25)" stroke={EDGE} strokeWidth={5} />
      <rect x={BOX.x - 10 + 40 * lid} y={BOX.y - 18 - 220 * lid * lid} width={BOX.w + 20} height={18} fill="#c4c8cd" stroke={EDGE} strokeWidth={3} transform={`rotate(${-14 * lid} ${BOX.x + BOX.w / 2} ${BOX.y})`} />
      <g transform={`translate(${BOX.x + 70} ${BOX.y + BOX.h - 60})`}>
        <circle r={42} fill="#e3e5e8" stroke={EDGE} strokeWidth={4} />
        {[0, 1, 2].map((i) => <ellipse key={i} rx={10} ry={34} fill="#9aa3ad" transform={`rotate(${i * 120 + t * 25 * blow})`} />)}
      </g>
      {blow > 0 && <ArrowSvg x1={BOX.x + 120} y1={BOX.y + BOX.h - 80} x2={BOX.x + 330} y2={BOX.y + BOX.h - 220} k={blow} color="#1f6fd1" w={10} />}
      {GRAINS.map((g, i) => {
        const gx = BOX.x + 140 + g.x * (BOX.w - 180) * (0.25 + 0.75 * spread);
        const floorY = BOX.y + BOX.h - 18;
        const gy = floorY - blow * (floorY - (BOX.y + 40 + g.y * (BOX.h - 80))) + 6 * Math.sin(t / 9 + g.ph) * spread;
        const d = Math.hypot(gx - sx, gy - sy) / 520;
        const lit = jump > d ? 1 : 0;
        return (
          <g key={i}>
            {spread > 0.2 && <circle cx={gx} cy={gy} r={16} fill="none" stroke="#1f6fd1" strokeWidth={2} opacity={0.35 * spread * (1 - lit)} />}
            <circle cx={gx} cy={gy} r={lit ? 9 : 6} fill={lit ? FLAME : SUGAR} stroke={EDGE} strokeWidth={2} />
          </g>
        );
      })}
      {spark > 0 && spark < 1 && <circle cx={sx} cy={sy} r={10 + 30 * spark} fill="#ffd27a" opacity={1 - spark * 0.5} />}
      {spread > 0 && <TypeText x={BOX.x + 20} y={BOX.y + 50} t={t} at={e("cloud")} text="AIR ROUND EVERY GRAIN" size={32} color="#1f6fd1" anchor="start" />}
      {flash > 0 && <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} fill="#ffb347" opacity={0.85 * flash} />}
      {flash > 0 && <rect x={BOX.x - 40} y={BOX.y - 40} width={BOX.w + 80} height={BOX.h + 80} fill="none" stroke={RED} strokeWidth={10} opacity={flash} />}
      </g>
    </Grid>
  );
};
export default Cloud;
