// The stage of "Dubai isn't a country" (v-20261227-12): the Gulf coast on the channel's vintage map, adapted from the
// map stage of v-20261226-11. Each beat draws it with its own pieces. A beat's params give `cams` (the framing: centre
// [lon, lat] and scale, eased between keys on spoken words; a `match` beat opens where the last beat's camera came to
// rest) and `geo` (the emirates' simplified [lon, lat] rings, from the director's params, never typed here).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Realm } from "../../flat/history";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { SeaMarks } from "../../flat/bordersize";
import { EMIRATES, FlagIn, NEAR, SEA, type Emirate, type LL } from "./props";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;
type M = ReturnType<typeof motion>;
export type Cam = { at?: string | null; c: LL; s: number; dur?: number };

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const ease = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };

/** The camera now: the first key from the start, each later key eased in over ~0.9 s from its word. */
export function camAt(m: M, cams: Cam[], from?: Cam | null): { c: LL; s: number } {
  if (!cams.length) return { c: [54.5, 24.6], s: 9000 };
  let c: LL = cams[0]!.c, s = cams[0]!.s;
  if (from) {
    const e = ease(m.t / 20);
    c = [from.c[0] + (c[0] - from.c[0]) * e, from.c[1] + (c[1] - from.c[1]) * e];
    s = Math.exp(Math.log(from.s) + (Math.log(s) - Math.log(from.s)) * e);
  }
  for (const k of cams.slice(1)) {
    const f = m.at(k.at ?? "", 0);
    const e = ease((m.t - f) / (k.dur ?? 27));
    if (e <= 0) continue;
    c = [c[0] + (k.c[0] - c[0]) * e, c[1] + (k.c[1] - c[1]) * e];
    s = Math.exp(Math.log(s) + (Math.log(k.s) - Math.log(s)) * e);
  }
  return { c, s };
}

/** A layer at [lon, lat]: draws `draw(x, y)` where the place sits on the current map. */
export const On: React.FC<{ ll: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ ll, draw }) => {
  const xy = useAt()(ll);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** How one emirate looks now: its fill, how far it has painted in (`k`), its flag (`flag` 0..1 the UAE flag sweeping
 * in), `dark` (left out: greyed), `hit` (a pulse of its edge), `label`, `lift`. */
export type EmSpec = { fill: string; k?: number; flag?: number; dark?: number; hit?: number; label?: string; labelSize?: number; lift?: number; from?: LL; opacity?: number };

/** The seven emirates on the map, each the UAE's outline cut to its ring (Abu Dhabi: the UAE minus the other six). */
export const Emirates: React.FC<{ geo: Record<string, LL[]>; spec: Partial<Record<Emirate, EmSpec>> }> = ({ geo, spec }) => {
  const others = EMIRATES.filter((e) => e !== "abudhabi").map((e) => geo[e]).filter(Boolean) as LL[][];
  return (
    <g>
      {EMIRATES.map((e) => {
        const sp = spec[e];
        if (!sp) return null;
        const ring = e === "abudhabi" ? undefined : geo[e];
        const fill = sp.dark ? "#77736c" : sp.fill;
        return (
          <g key={e}>
            <Realm names={["United Arab Emirates"]} within={ring} cut={e === "abudhabi" ? others : []} fill={fill} k={sp.k ?? 1} from={sp.from}
              hit={sp.hit} lift={sp.lift} opacity={sp.opacity ?? 0.9} label={sp.label} labelSize={sp.labelSize ?? 52} detail="50m" />
            {sp.flag && sp.flag > 0 ? <FlagIn name="UAE" country="United Arab Emirates" ring={ring} cuts={e === "abudhabi" ? others : []} k={sp.flag} opacity={0.88} whole /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** One beat on the Gulf map: `under` draws on the map under the pieces, `children` on it, `screen` fixed to the frame. */
export const GulfScene: React.FC<{ p: SceneProps; colors?: Record<string, Fill>; under?: React.ReactNode; children?: React.ReactNode; screen?: React.ReactNode; tint?: string; tintO?: number }> = ({
  p, colors = {}, under, children, screen, tint, tintO = 0,
}) => {
  const m = motion(p);
  const P = p.beat.params as Any;
  const W = p.tl.width, H = p.tl.height;
  const bi = p.tl.beats.findIndex((b) => b.id === p.beat.id);
  const prev = bi > 0 ? ((p.tl.beats[bi - 1]!.params ?? {}) as Any).cams as Cam[] | undefined : undefined;
  const carry = p.beat.transition === "match" && prev?.length ? prev[prev.length - 1]! : null;
  const cam = camAt(m, (P.cams ?? []) as Cam[], carry);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.01 + m.wave(140, 0.006)}>
        <WorldMap w={W} h={H} kind="flat" center={cam.c} scale={cam.s} look="vintage" political={0.28} sea={SEA} only={NEAR} detail="50m" colors={colors}>
          <SeaMarks />
          {under}
          {children}
        </WorldMap>
      </View>
      {tint && tintO > 0 ? <rect x={0} y={0} width={W} height={H} fill={tint} opacity={tintO} style={{ mixBlendMode: "multiply" }} data-probe="skip" /> : null}
      {screen}
      <SourceLine p={p} />
    </Stage>
  );
};

export const geoOf = (p: SceneProps): Record<string, LL[]> => (((p.beat.params as Any).geo ?? {}) as Record<string, LL[]>);
export const figOf = (p: SceneProps): Record<string, string> => (((p.beat.params as Any).fig ?? {}) as Record<string, string>);

const Gulf: React.FC<SceneProps> = (p) => <GulfScene p={p} />;
export default Gulf;
