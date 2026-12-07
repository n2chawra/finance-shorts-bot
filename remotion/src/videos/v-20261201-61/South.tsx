// South: "दक्षिण में कर्नाटक {fact4}, आंध्र प्रदेश {fact2}, तेलंगाना {fact6}।" The camera sweeps south over the Deccan on
// "दक्षिण"; Karnataka, Andhra Pradesh and Telangana paint in on their names, each with its seat board dropping.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, countText, motion } from "../../flat/kit";
import { AP, AtState, BI, COL, F, House, KA, MH, MapWith, TG, UP, lerpF } from "./props";

const South: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { ka?: string; ap?: string; tg?: string } }).fig ?? {};
  const dk = m.at("dakshin", 2), ka = m.at("karnataka", 14), ap = m.at("andhra", 34), tg = m.at("telangana", 56);
  const wide = { center: [F.south.center[0], F.south.center[1] + 2.5] as [number, number], scale: F.south.scale * 0.8 };
  const f = lerpF(lerpF(wide, F.south, m.lerp([dk, ka + 10], [0, 1])), { center: [F.south.center[0] + 0.6, F.south.center[1] + 0.4], scale: F.south.scale * 1.1 }, m.lerp([tg - 4, m.end], [0, 1]));
  const paint = (s: number) => m.lerp([s - 2, s + 14], [0, 1]);
  const cur: Record<string, { fill: string; paint: number; lift: number; trace: number }> = {};
  for (const [st, at] of [[KA, ka], [AP, ap], [TG, tg]] as [string, number][]) {
    if (paint(at) > 0) cur[st] = { fill: COL[st]!, paint: paint(at), lift: 0.4 * paint(at), trace: m.lerp([at, at + 22], [0, 1]) };
  }
  const H = (st: string, at: number, v: string, dx = 0, dy = 60) => (
    <AtState state={st}>{(x, y) => (
      <House x={x + dx} y={y + dy} k={m.pop(at + 2, 12)} s={0.72} seats={countText(v, m.lerp([at + 2, at + 18], [0, 1]))} board={m.pop(at + 2, 10)} rows={m.lerp([at + 2, at + 18], [0, 1])} tint={COL[st]} t={m.t} />
    )}</AtState>
  );
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.012)}>
        <MapWith f={f} t={m.t} done={[MH, UP, BI]} cur={cur}>
          {H(KA, ka, fig.ka ?? "", -10, 80)}
          {H(AP, ap, fig.ap ?? "", 60, 300)}
          {H(TG, tg, fig.tg ?? "", -60, 0)}
        </MapWith>
      </View>
    </Stage>
  );
};
export default South;
