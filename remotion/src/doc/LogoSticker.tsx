/**
 * A company's logo as a die-cut sticker over the picture (2026-11-24, for v-20261124-31: QA asked for Juicero's real
 * logo in the hook, and its logo is dark ink on transparency, invisible on the charcoal stage and lost on the paper one).
 * The transparent PNG sits on an off-white rounded plate with a soft shadow, drops in on the layer's start with a small
 * overshoot, tilts a little and floats while it is on screen. Logos only to identify the company the line is about.
 */
import React from "react";
import { Img, staticFile } from "remotion";
import { clamp01, DOC, outBack } from "./theme";

export type LogoStickerProps = {
  src: string;                 // transparent PNG under remotion/public ("media/<slug>/x.png")
  aspect: number;              // the logo's width / height
  pos: [number, number];       // centre, 0..1 of the frame
  size: number;                // plate width as a share of the frame width
  tilt: number;                // degrees
  plate?: boolean;             // false (2026-11-30, v-20261130-32): no plate; the cut-out itself with a white die-cut edge
  t: number; end: number; w: number; h: number;
};

export const LogoSticker: React.FC<LogoStickerProps> = ({ src, aspect, pos, size, tilt, plate = true, t, end, w, h }) => {
  const k = outBack(clamp01(t / 10));
  const fade = clamp01((end - t) / 4);
  const pw = w * size;
  const lw = pw * 0.84;
  const lh = lw / Math.max(0.2, aspect);
  const ph = lh + pw * 0.16;
  const bob = Math.sin(t / 22) * h * 0.003;
  if (!plate) {
    // a product cut-out as a die-cut sticker: the transparent PNG at full size, a white edge hugging its outline
    const sh = pw / Math.max(0.2, aspect);
    const edge = Math.max(2, w * 0.004);
    return (
      <div style={{ position: "absolute", left: pos[0] * w - pw / 2, top: pos[1] * h - sh / 2 + bob, width: pw, height: sh,
        transform: `scale(${0.6 + 0.4 * k}) rotate(${tilt * k}deg)`, opacity: fade }}>
        <Img src={staticFile(src)} style={{ width: pw, height: sh, objectFit: "contain",
          filter: `drop-shadow(0 0 ${edge}px #fff) drop-shadow(0 0 ${edge}px #fff) drop-shadow(0 0 ${edge}px #fff) drop-shadow(0 ${edge * 4}px ${edge * 8}px rgba(0,0,0,0.55))` }} />
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: pos[0] * w - pw / 2, top: pos[1] * h - ph / 2 + bob, width: pw, height: ph,
      transform: `scale(${0.6 + 0.4 * k}) rotate(${tilt * k}deg)`, opacity: fade,
      background: DOC.text, borderRadius: ph * 0.18, boxShadow: "0 14px 34px rgba(0,0,0,0.55), 0 0 0 6px rgba(255,255,255,0.9)",
      display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Img src={staticFile(src)} style={{ width: lw, height: lh, objectFit: "contain" }} />
    </div>
  );
};
