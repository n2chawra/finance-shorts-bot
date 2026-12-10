// "मेक्सिको उतरा और भारत का {mx_pct} ढक गया।" Close over north and central India: Mexico drops on "मेक्सिको", lands with a
// bump on "उतरा", India's uncovered land glows gold round it on "भारत", the share sign stamps on "ढक".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { F, IndiaView, MEX, MEX_ROT, MX, Shape, Sign, lerpFrame, lerpN } from "./props";

type Params = { fig?: { pct?: string } };

const Mexico: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const mx = m.at("mexico", 2), ut = m.at("utra", 10), bh = m.at("bharat", 18), dk = m.at("dhak", 30);
  const frame = lerpFrame(F.india, F.north, m.lerp([0, 26], [0, 1]));
  const u = lerpN(m.t, [0, mx, ut, ut + 6], [120, 90, 4, 0]);
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.05 * m.pulse(ut + 2, 8) + m.lerp([dk, dk + 14], [0, 0.08])}>
        <IndiaView frame={frame} gold={m.lerp([bh, bh + 12], [0.35, 1])}>
          <Alive x={540} y={800} hit={ut}><Shape name="Mexico" at={MEX} up={u} fill={MX} rot={MEX_ROT} /></Alive>
        </IndiaView>
      </View>
      <Alive x={540} y={360} hit={dk + 4}><Sign x={540} y={360} k={m.pop(dk, 10)} value={fg?.pct ?? ""} unit="भारत" fill={MX} /></Alive>
      <SourceLine p={p} />
    </Stage>
  );
};

export default Mexico;
