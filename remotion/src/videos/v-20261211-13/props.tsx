// The balance bench every beat of v-20261211-13 shares: one country as a plate on a pin at its capital (the sim's
// track, renderer/physics/sim.py `balance`), a dim map of its region behind, the floor, the gold ring on its balance
// point, an arrow the way it falls and a sign with Python's distance. The tilt comes only from the track: `tipAt` is the
// story frame its release starts on, played at the track's own pace.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, type Motion } from "../../flat/kit";
import { WorldMap, type Fill } from "../../flat/map";
import { ImpactRing, Sign } from "../../flat/life";
import { PinPlate, TipArrow, bodyOf, plateFrame, simOf, type SimBody, type SimTrack } from "../../flat/physics";

/** Seen low from the side, so a plate tipping off its pin reads as a fall. */
export const ELEV = 30;

export const PINS: Record<string, [number, number]> = {
  Spain: [-3.7, 40.42], France: [2.35, 48.86], Russia: [37.62, 55.75], Chile: [-70.67, -33.45], "United States of America": [-77.04, 38.91],
  "United Kingdom": [-0.13, 51.51], India: [77.21, 28.61], Canada: [-75.7, 45.42], Australia: [149.13, -35.28], Italy: [12.5, 41.9],
  Brazil: [-47.88, -15.79], Mongolia: [106.91, 47.92],
};
export const FILLS: Record<string, string> = {
  Spain: "#aa151b", France: "#002395", Russia: "#0039a6", Chile: "#d52b1e", "United States of America": "#3c3b6e", "United Kingdom": "#012169",
  India: "#ff9933", Canada: "#d80621", Australia: "#012169", Italy: "#009246", Brazil: "#009c3b", Mongolia: "#c4272f",
};

export function trackOf(p: SceneProps): SimTrack | null { return simOf(p)?.track ?? null; }

/** The experiment's frame for a plate let go at story frame `tipAt` (twice the story pace), clamped to the track. */
export const simFrame = (m: Motion, track: SimTrack, tipAt: number): number => Math.max(0, Math.min(track.frames - 1, (m.t - tipAt) * 2));

/** The dim regional map behind the bench, the country lit in its flag. */
export const Backdrop: React.FC<{ name: string; scale: number; o?: number; colors: Record<string, Fill> }> = ({ name, scale, o = 0.5, colors }) => (
  <g opacity={o}>
    <WorldMap w={1080} h={1920} center={PINS[name]!} scale={scale} political={0.3} land="#c9b98f" sea="#26304f"
      colors={colors} />
  </g>
);

export type BenchCfg = {
  name: string; drop: number; tipAt: number; com?: number; arrow?: number; arrowLabel?: string; sign?: string; signAt?: number; hit?: number; star?: number;
  y?: number; fill?: number; maxH?: number; az?: number; reverse?: number;
};

/** One plate on its pin, big and close: drops in on `drop`, released on `tipAt`; `reverse` lifts it back level. */
export const Bench: React.FC<{ m: Motion; track: SimTrack; c: BenchCfg; hit?: number }> = ({ m, track, c, hit }) => {
  const b = bodyOf(track, c.name) as SimBody | undefined;
  if (!b) return null;
  const { cx, cy, s } = plateFrame(b, 1080, 1920, { y: c.y ?? 0.6, fill: c.fill ?? 0.72, az: c.az ?? 0, maxH: c.maxH ?? 0.3, elev: ELEV });
  const pinH = track.pinHeight ?? 0.3;
  let f = simFrame(m, track, c.tipAt);
  if (c.reverse !== undefined) f = Math.max(0, (track.frames - 1) - Math.max(0, (m.t - c.reverse) * 3));
  const k = m.pop(c.drop - 4);
  const landed = b.tips && b.settle != null && f >= b.settle;
  const hitAt = b.settle != null ? c.tipAt + b.settle / 2 : -1;
  const ring = hitAt > 0 && c.reverse === undefined ? (m.t - hitAt) / 18 : 0;
  return (
    <g>
      <ellipse cx={cx} cy={cy + 10} rx={470} ry={120} fill="#1d2540" opacity={0.85} />
      <PinPlate body={b} f={f} cx={cx} cy={cy} s={s} pinH={pinH} elev={ELEV} az={c.az ?? 0} k={k} com={c.com !== undefined ? m.lerp([c.com, c.com + 10], [0, 1]) : 0} fill={FILLS[c.name]} />
      {ring > 0 && ring < 1 && landed ? <ImpactRing x={cx + Math.cos(b.dir ?? 0) * s * 0.45} y={cy + 6} r={160} p={ring} flat={0.3} color="#f4e9cf" width={10} /> : null}
      {c.arrow !== undefined ? <TipArrow body={b} cx={cx} cy={cy} s={s} pinH={pinH} elev={ELEV} az={c.az ?? 0} len={0.5} k={m.lerp([c.arrow, c.arrow + 10], [0, 1])} label={c.arrowLabel?.toUpperCase()} /> : null}
      {c.sign && c.signAt !== undefined ? <Sign x={300} y={Math.min(cy + 400, 1320)} text={c.sign} size={66} h={124} pole={150} k={m.pop(c.signAt)} hit={hit ?? c.hit ?? c.signAt + 20} /> : null}
    </g>
  );
};

/** A row of small plates (every country in the track, untipped unless `fallen`), for the wide shots. */
export const Row: React.FC<{ m: Motion; track: SimTrack; y: number; fallen: number; k?: number; glow?: string; skip?: string }> = ({ m, track, y, fallen, k = 1, glow, skip }) => {
  const bs = track.bodies.filter((b) => b.name !== skip);
  return (
    <g>
      {bs.map((b, i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const cx = 160 + col * 245, cy = y + row * 250;
        const f = fallen > 0 && b.tips ? Math.min(track.frames - 1, fallen * (track.frames - 1)) : 0;
        return (
          <g key={b.slug}>
            {glow === b.name ? <circle cx={cx} cy={cy - 60} r={120} fill="#ffd84a" opacity={0.25 + 0.1 * Math.sin(m.t / 5)} /> : null}
            <PinPlate body={b} f={f} cx={cx} cy={cy} s={200} pinH={track.pinHeight ?? 0.3} elev={ELEV} k={k} fill={FILLS[b.name]} thick={8} />
          </g>
        );
      })}
    </g>
  );
};

export const Scene: React.FC<{ p: SceneProps; children: React.ReactNode; zoom?: number; cx?: number; cy?: number }> = ({ p, children, zoom = 1, cx = 540, cy = 960 }) => (
  <Stage p={p} bg="#26304f" vignette={0.35}>
    <View zoom={zoom * (1 + 0.02 * Math.sin(p.frame / 22))} cx={cx + 14 * Math.sin(p.frame / 31)} cy={cy + 10 * Math.cos(p.frame / 27)}>{children}</View>
  </Stage>
);

const props = { PINS, FILLS, Backdrop, Bench, Row, Scene };
export default props;
export { INK };
