// The fill-up beat: each named state paints in on its word with its name tag, the blackboard writing that state's
// meaning (params.labels) as it is said; the camera moves between framings (`keys`: [event, frame] pairs).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import type { StateFx } from "../../flat/india";
import { Blackboard, COLOUR, MapView, StateTag, lerpFrame, painted, type Frame, type LL } from "./props";

type Params = { labels?: Record<string, string> };

export const FillBeat: React.FC<{
  p: SceneProps; before: string[]; names: string[]; events: string[]; writes: string[]; keys: [string, Frame][];
  tagAt?: Record<string, LL>; tagDy?: Record<string, number>; bg?: string; extra?: Record<string, StateFx>; children?: (m: ReturnType<typeof motion>) => React.ReactNode;
}> = ({ p, before, names, events, writes, keys, tagAt = {}, tagDy = {}, bg = "#1c2a1f", extra = {}, children }) => {
  const m = motion(p);
  const labels = (p.beat.params as Params).labels ?? {};
  const t = events.map((e, i) => m.at(e, 6 + i * 30));
  const w = writes.map((e, i) => m.at(e, t[i]! + 8));
  let frame = keys[0]![1];
  for (let i = 1; i < keys.length; i++) {
    const at = keys[i]![0] === "start" ? 0 : m.at(keys[i]![0], 0);
    frame = lerpFrame(frame, keys[i]![1], m.lerp([at - 4, at + 18], [0, 1]));
  }
  const states: Record<string, StateFx> = {
    ...painted(before), ...extra,
    ...Object.fromEntries(names.map((s, i) => [s, { fill: COLOUR[s]!, paint: m.lerp([t[i]!, t[i]! + 12], [0, 1]), lift: 0.15 + 0.5 * m.pulse(t[i]! + 6, 12), trace: m.lerp([t[i]!, t[i]! + 20], [0, 1]) }])),
  };
  let cur = -1, wr = -1;
  t.forEach((f, i) => { if (m.t >= f - 2) cur = i; });
  w.forEach((f, i) => { if (m.t >= f - 8) wr = i; });
  const text = wr >= 0 ? labels[names[wr]!] ?? "" : "";
  const wf = wr >= 0 ? w[wr]! : 0;
  return (
    <Stage p={p} bg={bg} vignette={0.3}>
      <View zoom={1.02 + m.wave(70, 0.012)}>
        <MapView t={m.t} frame={frame} states={states}>
          {names.map((s, i) => <StateTag key={s} state={s} at={tagAt[s]} k={i === cur ? m.pop(t[i]! - 4, 6) : 0} size={50} dy={tagDy[s] ?? -60} />)}
          {children ? children(m) : null}
        </MapView>
      </View>
      <Blackboard x={540} y={330} k={m.pop(0, 12)} text={text} write={m.lerp([wf - 6, wf + 14], [0, 1])} hit={wf + 14} />
    </Stage>
  );
};
export default FillBeat;
