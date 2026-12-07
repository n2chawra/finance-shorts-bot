// Hook: "पंजाब एक ही दिन में तीन हिस्सों में कैसे बँटा?" Frame 0: old Punjab (today's Punjab, Haryana and Chandigarh as
// one) in orange on India's map, its tag already on. It traces and lifts on "पंजाब", a calendar page with one day
// circled drops on "दिन", three pieces flash on "तीन" / "हिस्सों", and on "बँटा" a red cut starts across the south as the
// camera pushes in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CutLine, StateTag, StateUnion } from "../../flat/india";
import { AT, CH, DayPage, F, HP, HR, MapView, OldPunjab, PB, lerpFrame } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const pj = m.at("punjab", 2), dn = m.at("din", 16), tn = m.at("teen", 28), hs = m.at("hisson", 36), bt = m.at("banta", 50);
  const push = m.lerp([bt - 4, m.end], [0, 1]);
  const frame = lerpFrame(F.north, F.old, push * 0.8);
  const tr = m.lerp([pj, pj + 22], [0, 1]);
  const lf = 0.2 + 0.5 * m.lerp([pj, pj + 10], [0, 1]) - 0.3 * m.lerp([pj + 18, pj + 34], [0, 1]);
  const flash = (s: number) => m.pulse(s, 10) * 0.6;
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(bt + 2, 6)}>
        <MapView frame={frame} dim={0.5}>
          <OldPunjab lift={lf} trace={tr} />
          <StateUnion names={[HR]} fill="#ffffff" k={flash(tn)} />
          <StateUnion names={[PB, CH]} fill="#ffffff" k={flash(tn + 6)} />
          <StateUnion names={[HP]} fill="#ffffff" k={flash(hs)} />
          <StateTag state={PB} at={AT[PB]} k={1 + 0.15 * m.pulse(pj + 2, 10)} size={56} dy={-40} />
          <CutLine state={HR} parent={PB} k={m.lerp([bt, m.end + 30], [0, 1])} />
        </MapView>
      </View>
      <DayPage x={800} y={240} k={m.pop(dn, 12)} t={m.t} circle={m.lerp([dn + 8, dn + 26], [0, 1])} />
    </Stage>
  );
};

export default Hook;
