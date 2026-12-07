// "लद्दाख, ऊँचे दर्रों की धरती। हिमाचल, बर्फ़ से ढके पहाड़। पंजाब, पाँच नदियों की धरती।" Ladakh paints in and a pass notch
// glows on "दर्रों", the camera drops to Himachal and snow caps sparkle on "बर्फ़", Punjab paints in and its rivers draw on
// "नदियों"; the blackboard writes each meaning as it is said.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FillBeat } from "./Fill";
import { Alive } from "../../flat/kit";
import { At, F, HOOK, NORTH, PROMISE } from "./props";

const Peak: React.FC<{ x: number; y: number; s: number; k: number; glint: number }> = ({ x, y, s, k, glint }) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * Math.min(1, k)})`} data-probe="skip">
    <path d="M -70 30 L 0 -80 L 70 30 Z" fill="#9aa6b2" stroke="#1d1a2b" strokeWidth={6} strokeLinejoin="round" />
    <path d="M -28 -36 L 0 -80 L 28 -36 L 12 -26 L 0 -38 L -12 -26 Z" fill="#ffffff" stroke="#1d1a2b" strokeWidth={4} strokeLinejoin="round" />
    <circle cx={16} cy={-56} r={8 * glint} fill="#ffffff" />
  </g>
));

const North: React.FC<SceneProps> = (p) => (
  <FillBeat p={p} before={[...HOOK, ...PROMISE]} names={NORTH} events={["ladakh", "himachal", "punjab"]} writes={["darron", "barf", "nadiyon"]}
    keys={[["start", F.ladakh], ["himachal", F.north]]} tagDy={{ Punjab: 70 }}>
    {(m) => {
      const dr = m.at("darron", 20), bf = m.at("barf", 60), nd = m.at("nadiyon", 100);
      return (
        <g>
          <At at={[77.6, 34.0]}>{(x, y) => <g>{[[-70, 10], [40, -10], [130, 30]].map(([dx, dy], i) => <Alive key={i} x={x + dx!} y={y + dy! + 30} hit={dr + 12}><Peak x={x + dx!} y={y + dy!} s={0.8} k={m.pop(dr + i * 3, 10)} glint={m.pulse(dr + 10 + i * 3, 10)} /></Alive>)}</g>}</At>
          <At at={[77.3, 32.0]}>{(x, y) => <g>{[[-60, 0], [30, -20]].map(([dx, dy], i) => <Peak key={i} x={x + dx!} y={y + dy!} s={0.7} k={m.pop(bf + i * 3, 10)} glint={0.5 + 0.5 * Math.sin(m.t / 6 + i)} />)}</g>}</At>
          {[[74.5, 32.3, 75.2, 30.0], [75.2, 32.2, 75.9, 30.3], [76.0, 32.0, 76.4, 30.6], [76.6, 31.6, 76.8, 30.3], [74.0, 31.4, 74.6, 29.9]].map(([a, b, c, d], i) => (
            <At key={i} at={[a!, b!]}>{(x1, y1) => <At at={[c!, d!]}>{(x2, y2) => (
              <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + 30} ${(y1 + y2) / 2} ${x2} ${y2}`} fill="none" stroke="#3d8bd9" strokeWidth={10} strokeLinecap="round"
                strokeDasharray={`${600 * m.lerp([nd + i * 3, nd + i * 3 + 16], [0, 1])} 600`} data-probe="skip" />
            )}</At>}</At>
          ))}
        </g>
      );
    }}
  </FillBeat>
);
export default North;
