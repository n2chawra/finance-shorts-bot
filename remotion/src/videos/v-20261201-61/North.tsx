// North: "उत्तर प्रदेश में सबसे ज़्यादा, {fact7}। बिहार में {fact3}।" From all of India the camera moves to the Gangetic
// plain; Uttar Pradesh paints in gold on "उत्तर" and its council house rises with the biggest board and a star on
// "सबसे"; the camera pans east and Bihar paints in with its own house on "बिहार".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { AtState, BI, COL, F, House, MH, MapWith, UP, lerpF } from "./props";

const North: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { up?: string; bihar?: string } }).fig ?? {};
  const ut = m.at("uttar", 2), sb = m.at("sabse", 16), bh = m.at("bihar", 40);
  const fUp = { center: [F.north.center[0] - 1.2, F.north.center[1]] as [number, number], scale: F.north.scale * 1.05 };
  const fBi = { center: [F.north.center[0] + 1.4, F.north.center[1]] as [number, number], scale: F.north.scale * 1.08 };
  const f = lerpF(lerpF(F.all, fUp, m.lerp([0, ut + 16], [0, 1])), fBi, m.lerp([bh - 6, bh + 18], [0, 1]));
  const upP = m.lerp([ut - 2, ut + 16], [0, 1]), biP = m.lerp([bh - 2, bh + 16], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012) + 0.03 * m.pulse(sb + 2, 6)}>
        <MapWith f={f} t={m.t} done={[MH]} cur={{
          ...(upP > 0 ? { [UP]: { fill: COL[UP]!, paint: upP, lift: 0.4 * upP, trace: m.lerp([ut, ut + 22], [0, 1]) } } : {}),
          ...(biP > 0 ? { [BI]: { fill: COL[BI]!, paint: biP, lift: 0.4 * biP, trace: m.lerp([bh, bh + 22], [0, 1]) } } : {}),
        }}>
          <AtState state={UP}>{(x, y) => (
            <House x={x - 20} y={y + 90} k={m.pop(ut + 6, 14)} s={1.05} seats={countText(fig.up ?? "", m.lerp([sb, sb + 20], [0, 1]))} board={m.pop(sb - 2, 12)} rows={m.lerp([sb, sb + 20], [0, 1])} tint={COL[UP]} star={m.pop(sb + 14, 10)} t={m.t} />
          )}</AtState>
          <AtState state={BI}>{(x, y) => (
            <House x={x} y={y + 90} k={m.pop(bh + 4, 14)} s={0.95} seats={countText(fig.bihar ?? "", m.lerp([bh + 6, bh + 26], [0, 1]))} board={m.pop(bh + 4, 12)} rows={m.lerp([bh + 6, bh + 26], [0, 1])} tint={COL[BI]} t={m.t} />
          )}</AtState>
        </MapWith>
      </View>
    </Stage>
  );
};
export default North;
