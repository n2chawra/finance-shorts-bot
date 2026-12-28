// A wood-frame wall and house in section (2026-12-29, v-20261229-91, How Your House Works): the 2x4 skeleton behind the
// drywall, how a plywood skin nailed over it braces it, and the house it makes. Pure functions of their props (no clocks).
import React from "react";
import { Block, INK, STROKE, rng, shade } from "./kit";

export const WOOD = "#e2b77a";
export const WOOD_DARK = "#b98a4e";
export const PLY = "#d9a95e";
export const DRYWALL = "#f1ece2";
export const PINK = "#f4a6b8";
export const WIRE = "#ffd23a";

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** where a point at height `u` (0 bottom .. 1 top) of a racked wall sits sideways: the top slides `rack` px */
const skew = (u: number, rack: number) => u * rack;

/**
 * One stud wall in section, seen from the room side: a bottom plate on the floor, a doubled top plate, `n` vertical
 * studs between them, a parallelogram when `rack` (px at the top) is not 0. (x, y) is the bottom plate's bottom-left.
 *   sheath  0..1 plywood sheets nailed on, from the left edge to the right (a seam every two studs, grain, a maker stamp)
 *   nails   0..1 nail heads running down each covered stud
 *   drywall 0..1 the drywall still on (1 whole, peeling from the top as it falls to 0)
 *   insul   0..1 pink batts pushed into the bays, `wire` 0..1 a cable through holes in the studs to an outlet box
 *   brace   0..1 the diagonal lines of the sheet's bracing drawn on (tension), `lit` 0..1 a light sweeping the studs
 *   bend    0..1 the corner nails bending as the bare frame folds
 *   back    the colour seen in the bays between the studs (default the dark of an open wall; a plywood tone shows the
 *           sheathing from inside)
 */
export const StudWall: React.FC<{
  x: number; y: number; w: number; h: number; t: number; n?: number; rack?: number; sheath?: number; nails?: number;
  drywall?: number; insul?: number; wire?: number; brace?: number; lit?: number; bend?: number; seed?: string; back?: string;
}> = ({ x, y, w, h, t, n = 7, rack = 0, sheath = 0, nails = 0, drywall = 0, insul = 0, wire = 0, brace = 0, lit = -1, bend = 0, seed = "wall", back = "#4a3b2e" }) => {
  const plate = h * 0.045;
  const studW = Math.max(22, (w / n) * 0.2);
  const top = y - h;
  const inner0 = y - plate, inner1 = top + plate * 2;
  const P = (px: number, py: number): string => `${px + skew((y - py) / h, rack)},${py}`;
  const quad = (x0: number, y0: number, x1: number, y1: number) => `${P(x0, y0)} ${P(x1, y0)} ${P(x1, y1)} ${P(x0, y1)}`;
  const gap = (w - studW) / (n - 1);
  const studXs = Array.from({ length: n }, (_, i) => x + i * gap);
  const r = rng(seed);
  const grain = Array.from({ length: n }, () => [r() * 0.6 + 0.2, r() * 0.6 + 0.2, r()]);
  const sheetW = gap * 2;
  const sheets = Math.ceil((w - studW * 0.2) / sheetW);
  const cover = clamp01(sheath) * w;
  return (
    <g>
      {/* the bays behind the studs: the dark of the hollow, insulation filling it */}
      <polygon points={quad(x, inner0, x + w, inner1)} fill={back} stroke="none" />
      {insul > 0 ? studXs.slice(0, -1).map((sx, i) => {
        const k = clamp01(insul * (n - 1) - i);
        if (k <= 0) return null;
        const bx = sx + studW, bw = gap - studW, by1 = inner1 + (inner0 - inner1) * (1 - k);
        return (
          <g key={`in${i}`}>
            <polygon points={quad(bx + 2, inner0, bx + bw - 2, by1)} fill={PINK} stroke={INK} strokeWidth={3} />
            {Array.from({ length: 6 }, (_, j) => {
              const yy = inner0 - (inner0 - by1) * ((j + 0.5) / 6);
              return <path key={j} d={`M${P(bx + 6, yy)} Q${P(bx + bw / 2, yy - 14)} ${P(bx + bw - 6, yy)}`} fill="none" stroke={shade(PINK, -0.18)} strokeWidth={4} />;
            })}
          </g>
        );
      }) : null}
      {/* the studs */}
      {studXs.map((sx, i) => {
        const hi = lit >= 0 ? Math.max(0, 1 - Math.abs(lit * (n - 1) - i) * 1.2) : 0;
        const fill = hi > 0 ? shade(WOOD, 0.25 * hi) : WOOD;
        return (
          <g key={`s${i}`}>
            <polygon points={quad(sx, inner0, sx + studW, inner1)} fill={fill} stroke={INK} strokeWidth={STROKE - 1} strokeLinejoin="round" />
            <polygon points={quad(sx + studW * 0.72, inner0, sx + studW, inner1)} fill={WOOD_DARK} opacity={0.6} />
            {grain[i]!.slice(0, 2).map((g, j) => (
              <path key={j} d={`M${P(sx + studW * g, inner0 - 10)} L${P(sx + studW * g, inner1 + 10)}`} stroke={WOOD_DARK} strokeWidth={2.5} opacity={0.7} />
            ))}
            {hi > 0 ? <polygon points={quad(sx - 4, inner0, sx + studW + 4, inner1)} fill="#fff3b0" opacity={0.35 * hi} /> : null}
          </g>
        );
      })}
      {/* the plates: one on the floor, two on top */}
      <polygon points={quad(x - 6, y, x + w + 6, y - plate)} fill={WOOD} stroke={INK} strokeWidth={STROKE - 1} />
      <polygon points={quad(x - 6, top + plate * 2, x + w + 6, top + plate)} fill={WOOD} stroke={INK} strokeWidth={STROKE - 1} />
      <polygon points={quad(x - 6, top + plate, x + w + 6, top)} fill={shade(WOOD, -0.06)} stroke={INK} strokeWidth={STROKE - 1} />
      {/* the wire through holes in the studs, down to an outlet box */}
      {wire > 0 ? (() => {
        const wy = y - h * 0.38;
        const x1 = x + w * clamp01(wire);
        const box = studXs[Math.min(n - 2, 3)]! + studW;
        return (
          <g>
            <path d={`M${P(x, wy)} L${P(x1, wy)}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
            <path d={`M${P(x, wy)} L${P(x1, wy)}`} stroke={WIRE} strokeWidth={8} strokeLinecap="round" />
            {studXs.map((sx, i) => sx + studW / 2 < x1 ? <circle key={i} cx={sx + studW / 2 + skew((y - wy) / h, rack)} cy={wy} r={9} fill="none" stroke={INK} strokeWidth={3} /> : null)}
            {wire > 0.6 ? (
              <g>
                <path d={`M${P(box + 30, wy)} L${P(box + 30, y - h * 0.18)}`} stroke={INK} strokeWidth={14} />
                <path d={`M${P(box + 30, wy)} L${P(box + 30, y - h * 0.18)}`} stroke={WIRE} strokeWidth={8} />
                <polygon points={quad(box + 8, y - h * 0.1, box + 58, y - h * 0.2)} fill="#3a6fd8" stroke={INK} strokeWidth={4} />
              </g>
            ) : null}
          </g>
        );
      })() : null}
      {/* corner nails bending as the bare frame folds */}
      {bend > 0 ? [studXs[0]!, studXs[n - 1]!].flatMap((sx, i) => [inner0 + plate / 2, inner1 - plate / 2].map((ny, j) => {
        const cx = sx + studW / 2 + skew((y - ny) / h, rack);
        const a = (j === 0 ? 1 : -1) * 40 * clamp01(bend);
        return <path key={`${i}${j}`} d={`M${cx},${ny} q${12 * Math.sin((a * Math.PI) / 180)},${-10} ${22 * Math.sin((a * Math.PI) / 180)},${-4}`} stroke="#e23b34" strokeWidth={6} fill="none" strokeLinecap="round" />;
      })) : null}
      {/* the plywood skin: sheets laid from the left, seams on studs */}
      {cover > 0 ? Array.from({ length: sheets }, (_, i) => {
        const sx0 = x - 6 + i * sheetW, sx1 = Math.min(x + w + 6, sx0 + sheetW, x - 6 + cover + 12);
        if (sx1 <= sx0 + 2) return null;
        const tone = i % 2 ? shade(PLY, -0.05) : PLY;
        return (
          <g key={`p${i}`}>
            <polygon points={quad(sx0, y, sx1, top)} fill={tone} stroke={INK} strokeWidth={STROKE - 1} strokeLinejoin="round" opacity={0.96} />
            {Array.from({ length: 5 }, (_, j) => {
              const yy = y - h * (0.12 + j * 0.19);
              const wv = 6 + 4 * Math.sin(i * 3 + j);
              return <path key={j} d={`M${P(sx0 + 10, yy)} Q${P((sx0 + sx1) / 2, yy - wv)} ${P(sx1 - 10, yy + 3)}`} fill="none" stroke={shade(PLY, -0.2)} strokeWidth={3} opacity={0.7} />;
            })}
            {sx1 - sx0 > sheetW * 0.6 ? (
              <g transform={`translate(${(sx0 + sx1) / 2 + skew(0.55, rack)} ${y - h * 0.55}) rotate(-8)`} opacity={0.55}>
                <rect x={-58} y={-26} width={116} height={52} rx={6} fill="none" stroke="#7a4a2a" strokeWidth={3} />
                <path d="M-40,-8 L40,-8 M-40,8 L24,8" stroke="#7a4a2a" strokeWidth={4} />
              </g>
            ) : null}
          </g>
        );
      }) : null}
      {/* the nails down each covered stud */}
      {nails > 0 ? studXs.map((sx, i) => {
        const cx0 = sx + studW / 2;
        if (cx0 > x - 6 + cover) return null;
        const count = 9;
        const shown = Math.round(clamp01(nails * n - i * 0.6) * count);
        return Array.from({ length: shown }, (_, j) => {
          const ny = y - plate - (h - plate * 3) * ((j + 0.5) / count);
          return <circle key={`${i}-${j}`} cx={cx0 + skew((y - ny) / h, rack)} cy={ny} r={6} fill="#8f98a8" stroke={INK} strokeWidth={2.5} />;
        });
      }) : null}
      {/* the bracing the sheet gives: two diagonals, taut */}
      {brace > 0 ? (
        <g opacity={clamp01(brace * 1.4)}>
          {[[x, y, x + w, top], [x + w, y, x, top]].map(([a, b, c, d], i) => {
            const len = clamp01(brace);
            const ex = a! + (c! - a!) * len, ey = b! + (d! - b!) * len;
            return (
              <g key={i}>
                <path d={`M${P(a!, b!)} L${P(ex, ey)}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
                <path d={`M${P(a!, b!)} L${P(ex, ey)}`} stroke="#ffe27a" strokeWidth={9} strokeLinecap="round" strokeDasharray="26 14" strokeDashoffset={-t * 1.4} />
              </g>
            );
          })}
        </g>
      ) : null}
      {/* the drywall on the room side, peeling from the top */}
      {drywall > 0 ? (() => {
        const k = clamp01(drywall);
        const yTop = y - h * k;
        const curl = (1 - k) * 60;
        return (
          <g>
            <polygon points={quad(x - 8, y + 2, x + w + 8, yTop)} fill={DRYWALL} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
            {Array.from({ length: n - 1 }, (_, i) => i % 2 === 1 ? (
              <path key={i} d={`M${P(x + (i + 0.5) * gap, y)} L${P(x + (i + 0.5) * gap, yTop + 6)}`} stroke={shade(DRYWALL, -0.08)} strokeWidth={4} />
            ) : null)}
            {k < 1 ? (
              <path d={`M${P(x - 8, yTop)} Q${P(x + w / 2, yTop - curl * 1.6)} ${P(x + w + 8, yTop)} L${P(x + w + 8, yTop + 30)} Q${P(x + w / 2, yTop + 30 - curl)} ${P(x - 8, yTop + 30)} Z`}
                fill={shade(DRYWALL, -0.18)} stroke={INK} strokeWidth={4} />
            ) : null}
          </g>
        );
      })() : null}
    </g>
  );
};

/**
 * A two-story house drawn as its bare wood frame, side on: slab and footing, floor joists, stud walls with window and
 * door openings (headers over them), the second floor's joists, and the roof's rafters to a ridge. (x, y) is the
 * slab's top-left, `w` its width.
 *   skin    0..1 plywood sheathing covering the walls and roof from the bottom up
 *   finish  0..1 siding and shingles over that (a finished house)
 *   rack    px the walls lean at the top (wind)
 *   rise    0..1 how much of the frame is built, from the slab up (a crew raising it)
 *   lit     0..1 a light sweeping the frame left to right, `glow` 0..1 the whole frame lit as one box
 */
export const FrameHouse: React.FC<{
  x: number; y: number; w: number; t: number; skin?: number; finish?: number; rack?: number; rise?: number; lit?: number; glow?: number; siding?: string; seed?: string;
}> = ({ x, y, w, t, skin = 0, finish = 0, rack = 0, rise = 1, lit = -1, glow = 0, siding = "#8fb8d8", seed = "fh" }) => {
  const H = w * 0.3;
  const f2 = y - H, ceil = y - 2 * H, peak = ceil - w * 0.3;
  const studs = 15;
  const sw = Math.max(10, w * 0.016);
  const sk = (py: number) => rack * Math.max(0, (y - py) / (2 * H));
  const built = (py: number) => (y - py) / (y - peak + 1) <= clamp01(rise) + 0.001;
  const k = (v: number) => clamp01(v);
  const wallBox = (yy0: number, yy1: number) => `${x + sk(yy0)},${yy0} ${x + w + sk(yy0)},${yy0} ${x + w + sk(yy1)},${yy1} ${x + sk(yy1)},${yy1}`;
  const roofPts = `${x - w * 0.06 + sk(ceil)},${ceil} ${x + w / 2 + sk(ceil)},${peak} ${x + w * 1.06 + sk(ceil)},${ceil}`;
  const r = rng(seed);
  const studRow = (yy0: number, yy1: number, key: string, openings: [number, number, number, number][]) =>
    Array.from({ length: studs }, (_, i) => {
      const sx = x + (i / (studs - 1)) * (w - sw);
      const mid = (sx - x) / w;
      if (openings.some(([a, b]) => mid > a && mid < b)) return null;
      const hi = lit >= 0 ? Math.max(0, 1 - Math.abs(lit * (studs - 1) - i) * 0.8) : 0;
      return (
        <polygon key={`${key}${i}`} points={`${sx + sk(yy0)},${yy0} ${sx + sw + sk(yy0)},${yy0} ${sx + sw + sk(yy1)},${yy1} ${sx + sk(yy1)},${yy1}`}
          fill={hi > 0 ? shade(WOOD, 0.3 * hi) : WOOD} stroke={INK} strokeWidth={3.5} />
      );
    });
  const opening = ([a, b, top, bot]: [number, number, number, number], yy0: number, key: string) => {
    const ox0 = x + a * w, ox1 = x + b * w, oy1 = yy0 - top * H, oy0 = yy0 - bot * H;
    return (
      <g key={key}>
        {/* the header over the opening and the sill under a window, with short cripple studs */}
        <polygon points={`${ox0 + sk(oy1)},${oy1} ${ox1 + sk(oy1)},${oy1} ${ox1 + sk(oy1 - sw * 1.6)},${oy1 - sw * 1.6} ${ox0 + sk(oy1 - sw * 1.6)},${oy1 - sw * 1.6}`} fill={WOOD_DARK} stroke={INK} strokeWidth={3.5} />
        {bot > 0 ? <polygon points={`${ox0 + sk(oy0)},${oy0} ${ox1 + sk(oy0)},${oy0} ${ox1 + sk(oy0 - sw)},${oy0 - sw} ${ox0 + sk(oy0 - sw)},${oy0 - sw}`} fill={WOOD} stroke={INK} strokeWidth={3.5} /> : null}
        {[ox0, ox1 - sw].map((jx, j) => <polygon key={j} points={`${jx + sk(yy0)},${yy0} ${jx + sw + sk(yy0)},${yy0} ${jx + sw + sk(oy1)},${oy1} ${jx + sk(oy1)},${oy1}`} fill={shade(WOOD, -0.05)} stroke={INK} strokeWidth={3.5} />)}
      </g>
    );
  };
  const open1: [number, number, number, number][] = [[0.14, 0.3, 0.82, 0], [0.56, 0.78, 0.72, 0.32]];
  const open2: [number, number, number, number][] = [[0.18, 0.34, 0.72, 0.36], [0.6, 0.8, 0.72, 0.36]];
  const rafters = 11;
  return (
    <g>
      {glow > 0 ? <polygon points={`${x - 30},${y + 20} ${x + w + 30 + rack},${y + 20} ${x + w + 30 + rack},${ceil - 10} ${x + w / 2 + rack},${peak - 30} ${x - 30 + rack},${ceil - 10}`} fill="#ffe27a" opacity={0.25 * k(glow)} /> : null}
      {/* slab and footing */}
      <Block x={x - w * 0.04} y={y} w={w * 1.08} h={w * 0.05} fill="#b9b3a6" shadow="bottom" sw={5} />
      <Block x={x - w * 0.04} y={y + w * 0.05} w={w * 0.08} h={w * 0.07} fill="#a29c90" shadow={false} sw={4} />
      <Block x={x + w * 0.96} y={y + w * 0.05} w={w * 0.08} h={w * 0.07} fill="#a29c90" shadow={false} sw={4} />
      {/* ground floor walls */}
      {built(f2 + 1) || rise > 0 ? (
        <g opacity={k(rise * 3)}>
          <polygon points={wallBox(y, f2)} fill="#5a4636" />
          {studRow(y - sw, f2 + sw * 2, "a", open1)}
          {open1.map((o, i) => opening(o, y - sw, `o1${i}`))}
          <polygon points={`${x + sk(y)},${y} ${x + w + sk(y)},${y} ${x + w + sk(y - sw)},${y - sw} ${x + sk(y - sw)},${y - sw}`} fill={WOOD} stroke={INK} strokeWidth={3.5} />
          <polygon points={`${x + sk(f2 + sw * 2)},${f2 + sw * 2} ${x + w + sk(f2 + sw * 2)},${f2 + sw * 2} ${x + w + sk(f2)},${f2} ${x + sk(f2)},${f2}`} fill={WOOD} stroke={INK} strokeWidth={3.5} />
        </g>
      ) : null}
      {/* the second floor's joists, ends seen as a band with blocks */}
      {rise > 0.4 ? (
        <g opacity={k((rise - 0.4) * 4)}>
          <polygon points={`${x - 8 + sk(f2)},${f2} ${x + w + 8 + sk(f2)},${f2} ${x + w + 8 + sk(f2 - sw * 3)},${f2 - sw * 3} ${x - 8 + sk(f2 - sw * 3)},${f2 - sw * 3}`} fill={WOOD_DARK} stroke={INK} strokeWidth={4} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={x + (i + 0.3) * (w / 12) + sk(f2)} y={f2 - sw * 2.6} width={sw * 0.9} height={sw * 2.2} fill={WOOD} stroke={INK} strokeWidth={2.5} />)}
          <polygon points={wallBox(f2 - sw * 3, ceil)} fill="#5a4636" />
          {studRow(f2 - sw * 4, ceil + sw * 2, "b", open2)}
          {open2.map((o, i) => opening(o, f2 - sw * 4, `o2${i}`))}
          <polygon points={`${x + sk(f2 - sw * 3)},${f2 - sw * 3} ${x + w + sk(f2 - sw * 3)},${f2 - sw * 3} ${x + w + sk(f2 - sw * 4)},${f2 - sw * 4} ${x + sk(f2 - sw * 4)},${f2 - sw * 4}`} fill={WOOD} stroke={INK} strokeWidth={3.5} />
          <polygon points={`${x + sk(ceil + sw * 2)},${ceil + sw * 2} ${x + w + sk(ceil + sw * 2)},${ceil + sw * 2} ${x + w + sk(ceil)},${ceil} ${x + sk(ceil)},${ceil}`} fill={WOOD} stroke={INK} strokeWidth={3.5} />
        </g>
      ) : null}
      {/* rafters to the ridge */}
      {rise > 0.75 ? (
        <g opacity={k((rise - 0.75) * 5)}>
          {Array.from({ length: rafters }, (_, i) => {
            const u = i / (rafters - 1);
            const bx = x - w * 0.06 + u * w * 1.12 + sk(ceil);
            const ty = ceil - (w * 0.3) * (1 - Math.abs(2 * u - 1));
            return <Limb2 key={i} a={[bx, ceil]} b={[bx, ty + 6]} w={sw * 0.8} />;
          })}
          <Limb2 a={[x - w * 0.06 + sk(ceil), ceil]} b={[x + w / 2 + sk(ceil), peak]} w={sw * 1.1} />
          <Limb2 a={[x + w * 1.06 + sk(ceil), ceil]} b={[x + w / 2 + sk(ceil), peak]} w={sw * 1.1} />
        </g>
      ) : null}
      {/* plywood skin from the bottom up */}
      {skin > 0 ? (
        <g>
          <defs><clipPath id={`skin-${seed}`}><rect x={x - w * 0.2 + Math.min(0, rack)} y={y - (y - peak + 20) * k(skin)} width={w * 1.4 + Math.abs(rack)} height={(y - peak + 40) * k(skin) + 10} /></clipPath></defs>
          <g clipPath={`url(#skin-${seed})`}>
            <polygon points={wallBox(y, ceil)} fill={PLY} stroke={INK} strokeWidth={5} />
            <polygon points={roofPts} fill={shade(PLY, -0.05)} stroke={INK} strokeWidth={5} />
            {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${x + (i + 1) * (w / 6) + sk(y)},${y} L${x + (i + 1) * (w / 6) + sk(ceil)},${ceil}`} stroke={shade(PLY, -0.25)} strokeWidth={3} />)}
            <path d={`M${x + sk(f2)},${f2} L${x + w + sk(f2)},${f2}`} stroke={shade(PLY, -0.25)} strokeWidth={3} />
            {[...open1.map((o) => [o, y - sw] as const), ...open2.map((o) => [o, f2 - sw * 4] as const)].map(([[a, b, top, bot], yy0], i) => (
              <polygon key={i} points={`${x + a * w + sk(yy0 - bot * H)},${yy0 - bot * H} ${x + b * w + sk(yy0 - bot * H)},${yy0 - bot * H} ${x + b * w + sk(yy0 - top * H)},${yy0 - top * H} ${x + a * w + sk(yy0 - top * H)},${yy0 - top * H}`} fill="#3a2e26" stroke={INK} strokeWidth={4} />
            ))}
          </g>
        </g>
      ) : null}
      {/* the finished skin: siding and shingles */}
      {finish > 0 ? (
        <g opacity={k(finish)}>
          <polygon points={wallBox(y, ceil)} fill={siding} stroke={INK} strokeWidth={5} />
          {Array.from({ length: 18 }, (_, i) => <path key={i} d={`M${x + sk(y - (i + 1) * (2 * H / 19))},${y - (i + 1) * (2 * H / 19)} L${x + w + sk(y - (i + 1) * (2 * H / 19))},${y - (i + 1) * (2 * H / 19)}`} stroke={shade(siding, -0.15)} strokeWidth={3} />)}
          <polygon points={roofPts} fill="#5a4a6a" stroke={INK} strokeWidth={5} />
          {[...open1.map((o) => [o, y - sw] as const), ...open2.map((o) => [o, f2 - sw * 4] as const)].map(([[a, b, top, bot], yy0], i) => (
            <polygon key={i} points={`${x + a * w + sk(yy0 - bot * H)},${yy0 - bot * H} ${x + b * w + sk(yy0 - bot * H)},${yy0 - bot * H} ${x + b * w + sk(yy0 - top * H)},${yy0 - top * H} ${x + a * w + sk(yy0 - top * H)},${yy0 - top * H}`}
              fill={bot > 0 ? "#bfe3ff" : "#8a5a3a"} stroke={INK} strokeWidth={5} />
          ))}
        </g>
      ) : null}
      {/* a tiny bit of dust where the frame meets the slab, so the slab reads as what holds it */}
      {Array.from({ length: 4 }, (_, i) => <circle key={i} cx={x + r() * w} cy={y + 3} r={3} fill="#8a8274" opacity={0.6} />)}
      <circle cx={x + w / 2} cy={peak} r={0.01} fill="none" data-t={t} />
    </g>
  );
};

/** a thick inked timber between two points (rafters, ridge boards) */
const Limb2: React.FC<{ a: [number, number]; b: [number, number]; w: number }> = ({ a, b, w }) => (
  <g>
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={w + 7} strokeLinecap="round" />
    <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={WOOD} strokeWidth={w} strokeLinecap="round" />
  </g>
);

/** Wind: streaks blowing in from the left across an area, `k` 0..1 how strong, moving with `t`. */
export const WindStreaks: React.FC<{ x: number; y: number; w: number; h: number; k: number; t: number; seed?: string; color?: string }> = ({ x, y, w, h, k, t, seed = "wind", color = "#ffffff" }) => {
  if (k <= 0) return null;
  const r = rng(seed);
  const n = 12;
  return (
    <g opacity={Math.min(1, k)}>
      {Array.from({ length: n }, (_, i) => {
        const yy = y + r() * h, len = 120 + r() * 160, sp = 14 + r() * 10, ph = r() * w;
        const xx = x + ((ph + t * sp * (0.6 + k)) % (w + len)) - len;
        return <path key={i} d={`M${xx},${yy} q${len * 0.5},${-18} ${len},${0}`} fill="none" stroke={color} strokeWidth={6 + 4 * k} strokeLinecap="round" opacity={0.75} />;
      })}
    </g>
  );
};

/** A slant gauge: a dial whose needle swings with `k` (-1..1), red past the danger mark `limit`; `label` on its plate. */
export const SlantGauge: React.FC<{ x: number; y: number; r?: number; k: number; limit?: number; label?: string; size?: number }> = ({ x, y, r = 90, k, limit = 0.6, label, size = 44 }) => {
  const a = Math.max(-1, Math.min(1, k)) * 70;
  const over = Math.abs(k) >= limit;
  const arc = (a0: number, a1: number) => {
    const p = (d: number) => [x + r * Math.sin((d * Math.PI) / 180), y - r * Math.cos((d * Math.PI) / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1}`;
  };
  return (
    <g>
      <Block x={x - r - 24} y={y - r - 24} w={2 * r + 48} h={r + 110} fill="#eef2f7" r={18} shadow="bottom" sw={STROKE} />
      <path d={arc(-70, 70)} fill="none" stroke="#9aa3b2" strokeWidth={16} strokeLinecap="round" />
      <path d={arc(-70, -70 * limit)} fill="none" stroke="#e23b34" strokeWidth={16} strokeLinecap="round" />
      <path d={arc(70 * limit, 70)} fill="none" stroke="#e23b34" strokeWidth={16} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x + (r - 14) * Math.sin((a * Math.PI) / 180)} y2={y - (r - 14) * Math.cos((a * Math.PI) / 180)} stroke={over ? "#e23b34" : INK} strokeWidth={10} strokeLinecap="round" />
      <circle cx={x} cy={y} r={14} fill={INK} />
      {label ? <text x={x} y={y + 56} fontFamily="Poppins" fontWeight={800} fontSize={size} fill={INK} textAnchor="middle" dominantBaseline="central">{label}</text> : null}
    </g>
  );
};
