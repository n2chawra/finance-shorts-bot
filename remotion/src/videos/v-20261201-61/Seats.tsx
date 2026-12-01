// Seats: "महाराष्ट्र की विधान परिषद में {fact5} सीटें हैं।" The camera stays on Maharashtra and pushes in; on "परिषद" a
// council house rises on the state; on "सीटें" its seat rows fill and the board above counts up to the figure.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, countText, motion } from "../../flat/kit";
import { AtState, COL, F, GJ, House, MH, MapWith, NamePlate, lerpF } from "./props";

const Seats: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const seats = (p.beat.params as { fig?: { seats?: string } }).fig?.seats ?? "";
  const pr = m.at("parishad", 8), st = m.at("seeten", 30);
  const hookEnd = { center: [F.hook.center[0] - 1.6, F.hook.center[1] + 0.3] as [number, number], scale: F.hook.scale * 1.2 };
  const f = lerpF(hookEnd, F.mh, m.lerp([0, pr + 14], [0, 1]));
  const f2 = lerpF(f, { center: f.center, scale: f.scale * 1.1 }, m.lerp([st, m.end], [0, 1]));
  return (
    <>
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.012)}>
        <MapWith f={f2} t={m.t} done={[]} cur={{ [MH]: { fill: COL[MH]!, lift: 0.4 }, [GJ]: { fill: COL[GJ]!, lift: 0.2 } }}>
          <AtState state={MH}>{(x, y) => (
            <g>
              <House x={x - 200} y={y + 380} k={m.pop(pr, 14)} s={1.25} seats={countText(seats, m.lerp([st, st + 22], [0, 1]))} board={m.pop(st - 2, 12)} rows={m.lerp([st, st + 24], [0, 1])} tint="#f08a3c" t={m.t} />
              <NamePlate x={x + 120} y={y - 60} k={1} text="विधान सभा" t={m.t} bg="#ffe2c9" />
              <NamePlate x={x + 120} y={y + 100} k={1} text="विधान परिषद" t={m.t + 7} bg="#ffc43d" />
            </g>
          )}</AtState>
        </MapWith>
      </View>
    </Stage>
    <SourceLine p={p} />
    </>
  );
};
export default Seats;
