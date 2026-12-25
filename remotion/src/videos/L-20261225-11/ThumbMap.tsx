// The map under the thumbnails: the flat kit's map framed on a point, with countries resized by their land border.
import React from "react";
import { FrameSize } from "../../flat/kit";
import { WorldMap, type Fill } from "../../flat/map";
import { SizedWorld, borderFactors } from "../../flat/bordersize";
import type { TableData } from "../../flat/choropleth";

type LL = [number, number];
const ThumbMap: React.FC<{ w: number; h: number; center: LL; scale: number; data?: TableData; flags?: Record<string, number>; not?: string[]; colors?: Record<string, Fill>; sea?: string; land?: string; political?: number; faceMax?: number; children?: React.ReactNode }> = ({
  w, h, center, scale, data, flags, not = [], colors = {}, sea = "#4fb3dc", land = "#eadfc2", political = 0.4, faceMax = 0, children,
}) => (
  <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
    <FrameSize w={w} h={h}>
      <rect width={w} height={h} fill={sea} />
      <WorldMap w={w} h={h} kind="world" rim={false} center={center} scale={scale} political={political} sea={sea} land={land} detail="110m" colors={colors} hide={["Antarctica"]}>
        {data ? <SizedWorld data={data} factors={borderFactors(data)} k={(n) => (not.includes(n) ? 0 : 1)} gone={(n) => (not.includes(n) ? 0 : 1)} flags={flags} sea={sea} land={land} faceMax={faceMax} /> : null}
        {children}
      </WorldMap>
    </FrameSize>
  </svg>
);
export default ThumbMap;
