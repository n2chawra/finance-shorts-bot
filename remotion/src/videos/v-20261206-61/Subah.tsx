// "{fact1} की जनवरी, एक ही सुबह, ये {fact4} पूरे स्टेट बन गए।" The page turns to जनवरी and the year tag stamps on
// "जनवरी"; the sun rises behind the hills on "सुबह"; a count board drops on "पूरे"; स्टेट stamps slam on each state on
// "स्टेट" and "बन", and all three lift together.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { StateTag, type StateFx } from "../../flat/india";
import { AT, CountBoard, DayPage, F, MN, MN_C, ML, ML_C, TR, TR_C, MapView, OnMap, Sun, YearTag, lerpFrame } from "./props";

type Params = { fig?: { year?: string; count?: string } };

const Subah: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const jn = m.at("janvari", 4), sb = m.at("subah", 16), po = m.at("poore", 30), st = m.at("state", 38), bn = m.at("ban", 48);
  const frame = lerpFrame(F.threeClose, F.three, m.lerp([po - 2, po + 22], [0, 1]));
  const up = m.lerp([bn, bn + 10], [0, 1]);
  const sky = m.lerp([sb, sb + 24], [0, 1]);
  const states: Record<string, StateFx> = {
    [MN]: { fill: MN_C, lift: 0.3 + 0.5 * up }, [ML]: { fill: ML_C, lift: 0.3 + 0.5 * up }, [TR]: { fill: TR_C, lift: 0.3 + 0.5 * up },
  };
  return (
    <Stage p={p} bg={sky > 0.5 ? "#2a5560" : "#173b3a"} vignette={0.3 - 0.12 * sky}>
      <View zoom={1.03 + m.wave(80, 0.01) + 0.03 * m.pulse(bn + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5 - 0.15 * sky}>
          <OnMap at={[95.6, 27.2]}>{(x, y) => <Sun x={x} y={y} k={m.lerp([sb, sb + 20], [0, 1])} t={m.t} />}</OnMap>
          <StateTag state={MN} at={AT[MN]} k={1} size={52} dy={-40} />
          <StateTag state={ML} at={AT[ML]} k={1} size={52} dy={-40} />
          <StateTag state={TR} at={AT[TR]} k={1} size={52} dy={-40} />
          <OnMap at={AT[MN]!}>{(x, y) => <Stamp x={x} y={y + 50} text="स्टेट" size={48} k={m.pop(st, 8)} hit={bn} />}</OnMap>
          <OnMap at={AT[ML]!}>{(x, y) => <Stamp x={x} y={y + 50} text="स्टेट" size={48} k={m.pop(st + 6, 8)} hit={bn} />}</OnMap>
          <OnMap at={AT[TR]!}>{(x, y) => <Stamp x={x} y={y + 50} text="स्टेट" size={48} k={m.pop(bn, 8)} />}</OnMap>
        </MapView>
      </View>
      <DayPage x={250} y={940} k={1} t={m.t} circle={1} month={m.t >= jn ? "जनवरी" : undefined} flip={m.lerp([jn - 6, jn + 4], [1, 0])} s={0.75} />
      <YearTag x={560} y={300} k={m.pop(jn, 10)} value={fg?.year ?? ""} />
      <CountBoard x={760} y={1180} k={m.pop(po, 12)} label="नए स्टेट" value={fg?.count ?? ""} />
      <SourceLine p={p} />
    </Stage>
  );
};

export default Subah;
