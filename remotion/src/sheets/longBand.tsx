/**
 * For the long-frame test reels only: where a long video's captions will sit (from `LONG_CAPTION_TOP`, two lines at
 * most), drawn as a sample caption so a still shows whether a piece's labels stay clear of it. Not part of any video.
 */
import React from "react";
import { LONG_CAPTION_TOP } from "../fx/captionZone";
import { captionBand } from "../fx/captions";

export const LongCaptionBand: React.FC<{ w: number; h: number; text?: string }> = ({ w, h, text = "sample caption sits here" }) => {
  const y = h * LONG_CAPTION_TOP;
  return (
    <g data-probe="skip">
      <rect x={w * 0.2} y={y} width={w * 0.6} height={captionBand(w, h)} rx={14} fill="#000000" opacity={0.45} />
      <text x={w / 2} y={y + captionBand(w, h) / 2} fontFamily="Poppins" fontWeight={800} fontSize={44} textAnchor="middle" dominantBaseline="central" fill="#ffffff">{text}</text>
    </g>
  );
};
