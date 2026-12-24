// The map under the thumbnails of "If Your Country Is Too Low, It's Deleted": the flat kit's map framed on a point,
// every country's colour from `colors`, anything else as children.
import React from "react";
import { FrameSize } from "../../flat/kit";
import { WorldMap, type Fill } from "../../flat/map";

type LL = [number, number];
const ThumbMap: React.FC<{ w: number; h: number; center: LL; scale: number; colors?: Record<string, Fill>; sea?: string; land?: string; children?: React.ReactNode }> = ({
  w, h, center, scale, colors = {}, sea = "#0f4f73", land = "#2f7da3", children,
}) => (
  <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>
    <FrameSize w={w} h={h}>
      <rect width={w} height={h} fill={sea} />
      <WorldMap w={w} h={h} kind="world" center={center} scale={scale} look="vintage" political={0} sea={sea} land={land} detail="50m" colors={colors}>
        {children}
      </WorldMap>
    </FrameSize>
  </svg>
);
export default ThumbMap;
