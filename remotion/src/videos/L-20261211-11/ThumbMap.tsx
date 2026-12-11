// The map under all three thumbnails of "How Poland's Borders Changed": the flat kit's vintage map framed on a point,
// with the video's own rings (read from the hook beat's params.geo, never typed here) painted on it.
import React from "react";
import { FrameSize } from "../../flat/kit";
import { WorldMap, type Fill } from "../../flat/map";
import { Realm } from "../../flat/history";
import type { Timeline } from "../../contract/timeline";
import { LandClip, NEAR, SEA, type LL } from "./props";

export type Paint = { add?: string[]; cut?: string[]; names?: string[]; fill: string; pattern?: "hatch"; clip?: string[]; label?: string; labelAt?: LL; labelSize?: number; lift?: number; shift?: [number, number] };

/** Every ring the video's beats carry, by name. */
export function ringsOf(tl: Timeline): Record<string, LL[]> {
  const out: Record<string, LL[]> = {};
  for (const b of tl.beats) Object.assign(out, ((b.params as Record<string, unknown>).geo ?? {}) as Record<string, LL[]>);
  return out;
}

const ThumbMap: React.FC<{ tl: Timeline; w: number; h: number; center: LL; scale: number; colors?: Record<string, Fill>; paints: Paint[]; sea?: string; children?: React.ReactNode }> = ({ tl, w, h, center, scale, colors = {}, paints, sea = "#2b6a80", children }) => {
  const geo = ringsOf(tl);
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <FrameSize w={w} h={h}>
        <rect width={w} height={h} fill={sea} />
        <WorldMap w={w} h={h} kind="flat" center={center} scale={scale} look="vintage" political={0.15} sea={sea} only={NEAR} detail="50m" colors={colors}>
          {paints.map((p, i) => {
            const r = <Realm key={i} names={p.names ?? []} add={(p.add ?? []).map((k) => geo[k]!).filter(Boolean)} cut={(p.cut ?? []).map((k) => geo[k]!).filter(Boolean)}
              fill={p.fill} pattern={p.pattern} label={p.label} labelAt={p.labelAt} labelSize={p.labelSize ?? 60} lift={p.lift} shift={p.shift} />;
            return p.clip ? <LandClip key={i} names={p.clip} id={`tclip${i}`}>{r}</LandClip> : r;
          })}
          {children}
        </WorldMap>
      </FrameSize>
    </svg>
  );
};
export default ThumbMap;
