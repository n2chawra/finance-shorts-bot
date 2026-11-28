// The Alps on the vintage map: Liechtenstein in its flag, the two padlocked rings (round its neighbours, and round the
// countries beyond them) and the far coasts glowing. Shared by Hook, Question and Loop so the loop lands on the hook.
import React from "react";
import { MapLabel } from "../../flat/map";
import type { Fill } from "../../flat/map";
import { CoastGlow, LIECHT, LockRing, Map, On, Waves, mix, type LL } from "./props";

export const CLOSE: { center: LL; scale: number } = { center: [10.0, 47.0], scale: 15000 };
export const MID: { center: LL; scale: number } = { center: [12.0, 47.0], scale: 6000 };
export const WIDE: { center: LL; scale: number } = { center: [11.5, 47.0], scale: 3000 };
export const RING1 = { c: [12.0, 47.3] as LL, rx: 4.6, ry: 1.7 };
export const RING2 = { c: [11.5, 47.2] as LL, rx: 9.6, ry: 4.4 };
export const COASTS: LL[][] = [
  [[12.3, 45.4], [13.6, 45.7], [14.5, 45.2], [15.5, 44.0], [17.0, 43.2], [18.5, 42.4]],
  [[7.5, 43.8], [8.8, 44.4], [9.9, 44.1], [10.5, 43.0]],
  [[3.1, 43.0], [4.5, 43.4], [6.0, 43.1], [7.4, 43.7]],
  [[4.5, 52.5], [6.0, 53.5], [8.5, 53.8], [9.0, 54.8], [10.8, 54.1], [12.5, 54.4], [14.0, 54.0]],
];

export const AlpsMap: React.FC<{
  t: number; pull1: number; pull2: number; trace: number; flagK?: number; ring1: number; shut1: number; ring2: number; shut2: number;
  coasts: number; label: number; glow?: number; colors?: Record<string, Fill>; children?: React.ReactNode;
}> = ({ t, pull1, pull2, trace, flagK = 1, ring1, shut1, ring2, shut2, coasts, label, glow = 0, colors = {}, children }) => {
  const f = pull2 > 0 ? mix(MID, WIDE, pull2) : mix(CLOSE, MID, pull1);
  return (
    <Map center={f.center} scale={f.scale} colors={{
      Liechtenstein: { fill: "#ce1126", k: flagK, flag: "Liechtenstein", trace, lift: 0.2 + 0.15 * glow },
      Switzerland: { fill: "#d52b1e", k: 0.25 },
      Austria: { fill: "#ed2939", k: 0.25 },
      ...colors,
    }}>
      {COASTS.map((c, i) => <CoastGlow key={i} via={c} k={coasts} t={t} />)}
      <On at={[13.8, 44.3]} draw={(x, y) => <Waves x={x} y={y} t={t} n={4} k={coasts} gap={70} />} />
      <On at={[6.5, 54.8]} draw={(x, y) => <Waves x={x} y={y} t={t} n={4} k={coasts} gap={70} />} />
      <LockRing c={RING1.c} rx={RING1.rx} ry={RING1.ry} k={ring1} shut={shut1} glow={glow} />
      <LockRing c={RING2.c} rx={RING2.rx} ry={RING2.ry} k={ring2} shut={shut2} glow={glow} color="#ffb703" />
      <MapLabel at={[LIECHT[0], LIECHT[1] + (pull1 + pull2 > 0.3 ? 0.55 : 0.2)]} text="LIECHTENSTEIN" size={60 + 8 * label} k={1} />
      {children}
    </Map>
  );
};
export default AlpsMap;
