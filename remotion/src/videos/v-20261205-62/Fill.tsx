// The fill-up beat: each named state paints in on its word with its name tag, the calendar sheet flipping to each year
// on the word where it starts; the camera moves between framings (`keys`: [event, frame] pairs).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import type { StateFx } from "../../flat/india";
import { COLOUR, Calendar, MapView, StateTag, doneBefore, lerpFrame, painted, type BeatId, type Frame, type LL } from "./props";

type Params = { fig?: Record<string, string> };

export const FillBeat: React.FC<{
  p: SceneProps; id: BeatId; names: string[]; events: string[]; keys: [string, Frame][]; years: [string, string][];
  tagAt?: Record<string, LL>; tagDy?: Record<string, number>; bg?: string; hit?: string; tagsOut?: string; children?: (m: ReturnType<typeof motion>) => React.ReactNode;
}> = ({ p, id, names, events, keys, years, tagAt = {}, tagDy = {}, bg = "#2a1c12", hit, tagsOut, children }) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const t = events.map((e, i) => m.at(e, 6 + i * 20));
  let frame = keys[0]![1];
  for (let i = 1; i < keys.length; i++) {
    const at = keys[i]![0] === "start" ? 0 : m.at(keys[i]![0], 0);
    frame = lerpFrame(frame, keys[i]![1], m.lerp([at - 4, at + 18], [0, 1]));
  }
  const states: Record<string, StateFx> = {
    ...painted(doneBefore(id)),
    ...Object.fromEntries(names.map((s, i) => [s, { fill: COLOUR[s]!, paint: m.lerp([t[i]!, t[i]! + 12], [0, 1]), lift: 0.15 + 0.5 * m.pulse(t[i]! + 6, 12), trace: m.lerp([t[i]!, t[i]! + 20], [0, 1]) }])),
  };
  const moves = keys.slice(1).map(([e]) => (e === "start" ? 0 : m.at(e, 0)));
  const gone = (i: number) => {
    const next = moves.filter((f) => f > t[i]! + 2).sort((a, b) => a - b)[0];
    return (next !== undefined && m.t >= next - 6) || (!!tagsOut && m.t >= m.at(tagsOut, m.end) - 4);
  };
  const ys = years.map(([key, ev]) => ({ year: fig[key] ?? "", at: m.at(ev, 0) }));
  let cur = 0;
  ys.forEach((y, i) => { if (m.t >= y.at) cur = i; });
  const yr = ys[cur]!;
  return (
    <Stage p={p} bg={bg} vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012)}>
        <MapView t={m.t} frame={frame} states={states}>
          {names.map((s, i) => <StateTag key={s} state={s} at={tagAt[s]} k={gone(i) ? 0 : m.pop(t[i]! - 4, 6)} size={48} dy={tagDy[s] ?? -50 - (i % 2) * 30} />)}
          {children ? children(m) : null}
        </MapView>
      </View>
      <Calendar x={760} y={330} k={m.pop(ys[0]!.at - 4, 10)} year={yr.year} prev={cur > 0 ? ys[cur - 1]!.year : undefined} flip={m.lerp([yr.at, yr.at + 10], [0, 1])} hit={hit && m.t >= m.at(hit, 0) - 2 && m.t < yr.at ? m.at(hit, 0) : yr.at} w={300} />
    </Stage>
  );
};
export default FillBeat;
