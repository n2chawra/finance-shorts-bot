// "Lay Romania over Chad, and Chad is {cr_ratio} bigger." Romania lifted off Europe and slid south, landing inside Chad
// at true scale; Chad's border traces bright around it, the camera pushes in and a sign drops with the size gap.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { Lift, MapLabel } from "../../flat/map";
import { Sign } from "../../flat/life";
import { AFRO_EU, CHAD, Map, ROM, SEA, camMix } from "./props";

const SPOTS: [number, number][] = [[19.5, 20.6], [18.6, 12.4], [15.8, 15.8], [21.6, 11.2], [20.5, 23]];
const CLOSE = { center: [19, 16] as [number, number], scale: 2500 };

const Size: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { ratio?: string } }).fig ?? {};
  const la = m.at("lay", 2), ro = m.at("romania", 8), ov = m.at("over", 20), an = m.at("and", 26), ch = m.at("chad", 32), bi = m.at("bigger", 44);
  const n = Math.max(1, Math.floor(parseFloat(fig.ratio ?? "1") || 1));
  const roll = m.lerp([an, bi + 4], [0, 1]);
  const cam = camMix(AFRO_EU, CLOSE, m.lerp([ov, ch + 16], [0, 1]));
  const lk = m.lerp([la, ov + 6], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map w={p.tl.width} h={p.tl.height} center={cam.center} scale={cam.scale}
          colors={{ Chad: { fill: CHAD, k: 1, flag: "Chad", trace: m.lerp([ch, ch + 20], [0, 1]), traceColor: "#ffffff" }, Romania: { fill: ROM, k: 1 - lk, flag: "Romania" } }}>
          <Lift name="Romania" to={[19.5, 16]} k={lk} fill={ROM} flag="Romania" label={m.t > ro ? "ROMANIA" : undefined} />
          {SPOTS.slice(0, Math.max(0, n - 1)).map((to, i) => {
            const k = m.lerp([an + 4 + (i * (bi - an)) / n, an + 14 + (i * (bi - an)) / n], [0, 1]);
            return k > 0 ? <g key={i} opacity={0.55}><Lift name="Romania" to={to} k={1} fill={ROM} rot={0} /></g> : null;
          })}
          <MapLabel at={[18.5, 21.5]} text="CHAD" size={60} hit={ch} />
        </Map>
        <Sign x={540} y={420} text={fig.ratio ? `${countText(fig.ratio, roll)} BIGGER` : ""} size={64} w={520} h={124} pole={150} k={m.pop(an)} hit={bi + 4} />
      </View>
    </Stage>
  );
};
export default Size;
