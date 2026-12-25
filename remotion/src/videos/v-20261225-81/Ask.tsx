// A big gold question mark over a point (a one-glyph Label3D), rising on its word.
import React from "react";
import { BODYC, Label3D, type V3 } from "../../three/index";

export const Ask: React.FC<{ at: V3; start: number; end?: number; px?: number }> = ({ at, start, end, px = 140 }) => (
  <Label3D at={at} offset={[0, 0.22, 0.1]} text="?" start={start} end={end} px={px} color={BODYC.gold} align="center" />
);
export default Ask;
