// "पर एक दिन पहले तक, मणिपुर और त्रिपुरा सिर्फ़ यूनियन टेरिटरी थे, सीधे केंद्र के हाथ में।" The colours drain on
// "पहले"; Manipur greys and a UT board drops on it on its name, Tripura the same; the boards swing on "यूनियन"; on
// "केंद्र" the camera pulls west and strings run from both boards to a दिल्ली pin.
import React from "react";
import { Alive } from "../../flat/life";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, F, GREY, MN, MN_C, ML, ML_C, TR, TR_C, MapView, OnMap, Str, UtBoard, lerpFrame } from "./props";
import { useAt } from "../../flat/map";

const DX = 190, DY = 330;
const Strings: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  const at = useAt();
  const a = at([93.85, 24.75]), b = at([91.75, 23.75]);
  if (!a || !b) return null;
  return (
    <>
      <Str x1={a[0]} y1={a[1] - 120} x2={DX + 60} y2={DY} k={k} t={t} />
      <Str x1={b[0]} y1={b[1] - 120} x2={DX + 60} y2={DY + 20} k={k * 0.95} t={t + 20} />
    </>
  );
};

const Ut: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ph = m.at("pehle", 4), mn = m.at("manipur", 14), tr = m.at("tripura", 24), un = m.at("union", 34), kd = m.at("kendra", 52);
  const frame = lerpFrame(lerpFrame(F.three, F.threeClose, m.lerp([mn - 4, mn + 14], [0, 1])), F.three, m.lerp([kd - 4, kd + 22], [0, 1]));
  const drain = m.lerp([ph, ph + 12], [0, 1]);
  const mnG = m.lerp([mn, mn + 10], [0, 1]), trG = m.lerp([tr, tr + 10], [0, 1]);
  const states: Record<string, StateFx> = {
    [MN]: { fill: mnG > 0.5 ? GREY : MN_C, lift: 0.3 * (1 - mnG) },
    [ML]: { fill: ML_C, k: 1 - drain * 0.85 },
    [TR]: { fill: trG > 0.5 ? GREY : TR_C, lift: 0.3 * (1 - trG) },
  };
  return (
    <Stage p={p} bg="#1d2f3d" vignette={0.32}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.55}>
          <StateTag state={MN} at={AT[MN]} k={1} size={50} dy={60} />
          <StateTag state={TR} at={AT[TR]} k={1} size={50} dy={60} />
          <OnMap at={AT[MN]!}>{(x, y) => <Alive x={x} y={y} hit={un}><UtBoard x={x} y={y} k={m.pop(mn + 2, 12)} t={m.t} text="UT" swing={m.lerp([un, un + 8], [0, 1])} /></Alive>}</OnMap>
          <OnMap at={AT[TR]!}>{(x, y) => <UtBoard x={x} y={y} k={m.pop(tr + 2, 12)} t={m.t + 9} text="UT" swing={m.lerp([un, un + 8], [0, 1])} />}</OnMap>
          <Strings k={m.lerp([kd + 6, kd + 26], [0, 1])} t={m.t} />
        </MapView>
      </View>
      <Alive x={DX} y={DY + 170} hit={kd + 6}><UtBoard x={DX} y={DY + 170} k={m.pop(kd, 12)} t={m.t} text="← दिल्ली" fill="#b8322c" /></Alive>
    </Stage>
  );
};

export default Ut;
