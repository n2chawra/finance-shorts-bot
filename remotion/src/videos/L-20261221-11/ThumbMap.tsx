// The resized world under the thumbnails of "What If Every Country Was Sized By Its Highest Mountain?": the flat kit's map framed on a point,
// every country of the script's sourced highest-point table resized to its share by the sized-by kit (k = 1, faces on), the
// ones a thumbnail picks out (`only`) in their own colours; anything else as children.
import React from "react";
import { FrameSize } from "../../flat/kit";
import { WorldMap } from "../../flat/map";
import { SizedBy } from "../../flat/sizedby";
import type { TableData } from "../../flat/choropleth";
import type { ThumbProps } from "../../studio/thumb";

type Timeline = ThumbProps["tl"];

type LL = [number, number];

/** The script's highest-point table, as the build resolved it into the map beats' params ("@table.peak"). */
export function peakTable(tl: Timeline): TableData | null {
  const b = tl.beats.find((x) => (x.params as Record<string, unknown> | undefined)?.data);
  return ((b?.params as Record<string, unknown>)?.data as TableData) ?? null;
}

const ThumbMap: React.FC<{ w: number; h: number; tl: Timeline; center: LL; scale: number; only?: string[]; faces?: boolean | string[]; children?: React.ReactNode }> = ({ w, h, tl, center, scale, only, faces = true, children }) => {
  const data = peakTable(tl);
  return (
    <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
      <FrameSize w={w} h={h}>
        <rect width={w} height={h} fill="#0f2a44" />
        <WorldMap w={w} h={h} kind="world" center={center} scale={scale} political={0} land="#4a5a6a" sea="#0f2a44" border="#0b1622" detail="110m">
          {data ? <SizedBy data={data} k={1} only={only} faces={faces} faceMax={220} ghost={0.9} sea="#0f2a44" grow="#ff3b2f" shrink="#4aa8ff" land="#4a5a6a" /> : null}
          {children}
        </WorldMap>
      </FrameSize>
    </svg>
  );
};
export default ThumbMap;
