// Shared pieces for "Africa mein kitne India samayenge?" Device: India's official outline (flat/india.tsx IndiaLift)
// dropped onto Africa at true scale with a running count, Africa's giants laid on India's official map, then people
// figures packed into India beside a wide Africa. India is only ever drawn by flat/india.tsx. Figures from params.fig.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Block, INK, STROKE, Txt } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { IndiaMap, IndiaOutline, SeaRipples, frameOf, lerpFrame, type StateFx } from "../../flat/india";

export { lerpFrame };
export type Frame = { center: [number, number]; scale: number };
export type LL = [number, number];

export const AFRICA = ["Algeria", "Libya", "Egypt", "Morocco", "W. Sahara", "Tunisia", "Mauritania", "Mali", "Niger", "Chad", "Sudan", "S. Sudan",
  "Eritrea", "Ethiopia", "Djibouti", "Somalia", "Somaliland", "Kenya", "Uganda", "Tanzania", "Rwanda", "Burundi", "Dem. Rep. Congo", "Congo",
  "Gabon", "Eq. Guinea", "Cameroon", "Central African Rep.", "Nigeria", "Benin", "Togo", "Ghana", "Côte d'Ivoire", "Liberia", "Sierra Leone",
  "Guinea", "Guinea-Bissau", "Senegal", "Gambia", "Burkina Faso", "Angola", "Zambia", "Malawi", "Mozambique", "Zimbabwe", "Botswana", "Namibia",
  "South Africa", "Lesotho", "eSwatini", "Madagascar"];
const OTHERS = ["Saudi Arabia", "Yemen", "Oman", "Iran", "Iraq", "Syria", "Jordan", "Israel", "Turkey", "Spain", "Portugal", "Italy", "Greece", "France",
  "United Arab Emirates", "Kuwait", "Qatar", "Pakistan", "Afghanistan", "China", "Nepal", "Bhutan", "Bangladesh", "Myanmar", "Sri Lanka", "Turkmenistan", "Uzbekistan"];
export const SAFF = "#f08a3c", WARM = "#e9b872", GOLD = "#ffd84a", RED = "#e8453c", TEAL = "#2a9d8f", NIGHT = "#13314a";

/** Africa lit warm (each country brushed in with `k`), optional extra colours on top. */
export const africa = (k: number, extra: Record<string, Fill> = {}): Record<string, Fill> => ({
  ...Object.fromEntries(AFRICA.map((n, i) => [n, { fill: i % 2 ? "#e9b872" : "#e3a95f", k: Math.max(0, Math.min(1, k * 1.3 - (i % 9) * 0.03)) } as Fill])),
  ...extra,
});

/** The world map over Africa (and India when the camera allows), India drawn only by IndiaOutline. */
export const World: React.FC<{ frame: Frame; colors?: Record<string, Fill>; india?: boolean; children?: React.ReactNode }> = ({ frame, colors = {}, india = true, children }) => {
  const t = useCurrentFrame();
  return (
    <g>
      <rect x={-400} y={-400} width={1880} height={2720} fill="#2c5f84" />
      {Array.from({ length: 60 }, (_, i) => {
        const x = (i * 197) % 1180 - 40 + 12 * Math.sin(t / 25 + i), y = ((i * 331) % 1900) + 8 * Math.cos(t / 30 + i);
        return <path key={i} data-probe="skip" d={`M ${x} ${y} q 14 -12 28 0 q 14 12 28 0`} fill="none" stroke="#6aa6cf" strokeWidth={5} strokeLinecap="round" opacity={0.5} />;
      })}
      <WorldMap w={1080} h={1920} kind="world" center={frame.center} scale={frame.scale} only={[...AFRICA, ...OTHERS]} detail="110m" land="#8a9aa6" sea="none" colors={colors}>
        {india ? <IndiaOutline sheet="#f1e6cd" lines /> : null}
        {children}
      </WorldMap>
    </g>
  );
};

export const W = {
  africa: { center: [18, -8] as LL, scale: 1350 },
  north: { center: [14, 8] as LL, scale: 1150 },
  both: { center: [40, -10] as LL, scale: 610 },
  south: { center: [22, -16] as LL, scale: 1100 },
};
/** Where India floats in the first frame (over the Indian Ocean) and where it glides to on "समा". */
export const FLOAT: LL = [64, -16];
export const NEAR: LL = [54, -6];

/** India's official map at home; a lifted shape is stretched 1/cos(lat) there (equirectangular). */
export const MID: LL = [79.4, 22.6];
export const SX = 1 / Math.cos((MID[1] * Math.PI) / 180);
const IND = frameOf(["India"], 1080, 1360, 60);
const up = (f: Frame, px: number): Frame => ({ center: [f.center[0], f.center[1] - (px * 180) / Math.PI / f.scale], scale: f.scale });
export const F = {
  india: up({ center: IND.center, scale: IND.scale * 1.1 }, 90),
  wide: up({ center: [MID[0] - 8, MID[1] - 2], scale: IND.scale * 0.55 }, 60),
  close: up({ center: MID, scale: IND.scale * 1.35 }, 90),
};

export const IndiaView: React.FC<{ frame: Frame; states?: Record<string, StateFx>; children?: React.ReactNode }> = ({ frame, states = {}, children }) => {
  const t = useCurrentFrame();
  return (
    <IndiaMap w={1080} h={1920} frame={frame} states={states} dim={0.45} sheet="#f1e6cd"><SeaRipples t={t} gap={80} />{children}</IndiaMap>
  );
};

/** Where the India tiles land on Africa, north to south, in the order they drop. */
export const TILES: LL[] = [[-1, 24], [18, 24], [32, 22], [-6, 11], [13, 7], [31, 5], [18, -9], [33, -13], [23, -25]];

export const OnMap: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  if (!xy) return null;
  return <>{children(xy[0], xy[1])}</>;
};

export const clampX = (x: number, half: number) => Math.min(Math.max(x, half + 40), 1080 - 150 - half);

/** A big sign (a figure from params.fig and its words) at screen (x, y), stamping in with `k`. */
export const Sign: React.FC<{ x: number; y: number; k: number; value: string; unit?: string; fill?: string; rot?: number }> = ({ x, y, k, value, unit, fill = RED, rot = -4 }) => {
  if (k <= 0) return null;
  const W = unit ? 600 : 380, H = 170, s = 1 + (1 - Math.min(1, k)) * 0.9;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${s}) rotate(${rot})`} opacity={Math.min(1, k * 2)}>
      <rect x={-W / 2 + 9} y={-H / 2 + 12} width={W} height={H} rx={26} fill={INK} opacity={0.4} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={26} fill={fill} sw={STROKE} shadow={false} />
      <rect x={-W / 2 + 14} y={-H / 2 + 14} width={W - 28} height={H - 28} rx={18} fill="none" stroke="#ffffff" strokeWidth={5} strokeDasharray="12 9" />
      <Txt x={0} y={4} size={unit ? 84 : 120} fill="#ffffff" weight={900}>{unit ? `${value} ${unit}` : value}</Txt>
    </g>
  );
};

/** A pill tag with words at screen (x, y). */
export const Tag: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; size?: number }> = ({ x, y, k, text, bg = GOLD, size = 56 }) => {
  if (k <= 0) return null;
  const W = text.length * size * 0.6 + 70, H = size * 1.6;
  return (
    <g transform={`translate(${clampX(x, W / 2)} ${y}) scale(${Math.min(1, k)})`}>
      <rect x={-W / 2 + 6} y={-H / 2 + 8} width={W} height={H} rx={H / 2} fill={INK} opacity={0.35} />
      <Block x={-W / 2} y={-H / 2} w={W} h={H} r={H / 2} fill={bg} sw={STROKE} shadow={false} />
      <Txt x={0} y={2} size={size} fill={INK} weight={800}>{text}</Txt>
    </g>
  );
};

/** A big question badge at (x, y). */
export const Question: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1, k) * (1 + 0.04 * Math.sin(t / 8));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={8} cy={12} r={100} fill={INK} opacity={0.35} />
      <circle cx={0} cy={0} r={100} fill={TEAL} stroke={INK} strokeWidth={STROKE + 2} />
      <Txt x={0} y={8} size={150} fill="#ffffff" weight={900}>?</Txt>
    </g>
  );
};

/** A small person figure, feet at (x, y), popping in with `k`. */
export const Person: React.FC<{ x: number; y: number; k: number; s?: number; fill?: string; t?: number; i?: number }> = ({ x, y, k, s = 1, fill = SAFF, t = 0, i = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k) * s, bob = Math.sin(t / 7 + i) * 2;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${q})`}>
      <ellipse cx={0} cy={2} rx={18} ry={5} fill={INK} opacity={0.3} />
      <path d="M -14 0 L -14 -30 Q 0 -44 14 -30 L 14 0 Z" fill={fill} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={0} cy={-52} r={12} fill="#c98b5e" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** People spots: India packed, Africa spread (both lists the same length, nearly the same crowd). */
export const IN_PEOPLE: LL[] = [[77, 28.5], [80.5, 26.5], [85, 25.5], [74.5, 26.5], [78, 23.5], [82, 21.5], [87.5, 23], [73.5, 20], [77, 18.5], [80, 16.5], [76.5, 13], [78.5, 10.5], [72, 23], [92, 26]];
export const AF_PEOPLE: LL[] = [[3, 28], [20, 27], [30, 26], [-8, 16], [6, 12], [19, 13], [32, 13], [39, 8], [24, 2], [12, 1], [35, -3], [20, -13], [33, -16], [25, -27]];

/** A flag card standing at (x, y). */
export const FlagCard: React.FC<{ x: number; y: number; k: number; name: string; label: string; o?: number; rot?: number; children?: React.ReactNode }> = ({ x, y, k, label, o = 1, rot = 0, children }) => {
  if (k <= 0 || o <= 0) return null;
  const s = Math.min(1, k) * 1.3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`} opacity={o}>
      <rect x={-120 + 8} y={-100 + 10} width={240} height={200} rx={18} fill={INK} opacity={0.35} />
      <rect x={-120} y={-100} width={240} height={200} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={STROKE} />
      {children}
      <Txt x={0} y={70} size={44} fill={INK} weight={800}>{label}</Txt>
    </g>
  );
};

export default World;
