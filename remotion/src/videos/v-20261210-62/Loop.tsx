// "घूमने कहाँ जाएँगे, मेक्सिको या कोस्टा रिका? कमेंट कीजिए।" The camera drifts over India on "घूमने", Mexico lifts with a
// pick card on "मेक्सिको", Costa Rica on "कोस्टा", and on "कमेंट" the cards fade and every shape rises back to hover over
// India as in the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { CA, F, IndiaView, MEX, MEX_ROT, MX, SEVEN, Shape, Tag, lerpFrame, mix } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gh = m.at("ghoomne", 2), mx = m.at("mexico", 10), co = m.at("costa", 22), cm = m.at("comment", 32);
  const back = m.lerp([cm, m.end - 2], [0, 1]);
  const frame = lerpFrame({ center: [F.india.center[0] + m.lerp([gh, cm], [0, 2]), F.india.center[1]], scale: F.india.scale }, F.wide, back);
  const cards = m.lerp([cm, cm + 8], [1, 0]);
  return (
    <Stage p={p} bg="#13314a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <IndiaView frame={frame} gold={1 - 0.65 * back}>
          <Alive x={540} y={760} hit={mx}><Shape name="Mexico" at={MEX} up={50 * m.pop(mx, 9) + 70 * back} fill={MX} rot={MEX_ROT} /></Alive>
          {SEVEN.map((c) => {
            const lifted = c.name === "Costa Rica" ? 50 * m.pop(co, 9) : 0;
            return <Shape key={c.name} name={c.name} at={mix(c.slot, c.line, back)} up={lifted + 60 * back} fill={CA} />;
          })}
        </IndiaView>
      </View>
      <g opacity={cards}>
        <Alive x={330} y={320} hit={mx + 4}><Tag x={330} y={320} k={m.pop(mx, 9)} text="मेक्सिको" bg="#2f8f5b" fg="#ffffff" /></Alive>
        <Alive x={700} y={480} hit={co + 4}><Tag x={700} y={480} k={m.pop(co, 9)} text="कोस्टा रिका" bg={CA} fg="#ffffff" /></Alive>
      </g>
    </Stage>
  );
};

export default Loop;
