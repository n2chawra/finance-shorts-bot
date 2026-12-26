// Fan: "जिस दोस्त के कमरे में मेसी का पोस्टर है, उसे भी ये गिनती नहीं पता।" A fan's bedroom: a young man in a sky-blue
// jersey walks in (bobbing on each step, arms swinging) on "दोस्त"; the hanging lamp swings and the room brightens on
// "कमरे" (the football on the shelf bounces); a drawn football poster (a striped-jersey player celebrating, no real
// photo) unrolls on the wall on "पोस्टर"; he turns to it, puzzled, on "उसे", and on "गिनती" a sticky note with the people
// ratio (params.fig) slaps onto the poster while he scratches his head and the camera comes in on the two.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, Glow, INK, Stage, Txt, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { IndiaMap } from "../../flat/india";
import { Football, SKY, SUN } from "./props";

type Params = { fig?: { ratio?: string } };

const Fan: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ratio = (p.beat.params as Params).fig?.ratio ?? "";
  const dt = m.at("f0", 18), ka = m.at("f1", 30), po = m.at("f2", 74), us = m.at("f4", 104), gi = m.at("f3", 121);
  const lit = m.lerp([ka - 2, ka + 8], [0, 1]);
  const walk = m.lerp([dt - 14, dt + 26], [0, 1]);
  const stepping = walk > 0 && walk < 1 ? 1 : 0;
  const step = Math.sin(m.t * 0.55) * stepping;
  const unroll = m.lerp([po - 4, po + 14], [0, 1]);
  const note = m.pop(gi - 2, 10);
  const scratch = m.lerp([gi + 6, gi + 14], [0, 1]);
  const turn = m.lerp([us - 2, us + 6], [0, 1]);
  const swing = 10 * Math.sin(m.t / 9) * (0.3 + 0.7 * Math.max(0, 1 - Math.abs(m.t - ka) / 40));
  const push = m.lerp([gi - 4, gi + 18], [0, 1]);
  const ballHop = Math.abs(Math.sin(Math.max(0, m.t - ka) * 0.22)) * 40 * Math.exp(-Math.max(0, m.t - ka) * 0.05) * (m.t > ka ? 1 : 0);
  return (
    <Stage p={p} bg="#2a2338" vignette={0.35}>
      <View zoom={1.02 + 0.14 * push} cx={540 - 80 * push} cy={900 - 120 * push}>
        {/* the wall and floor; the dark room fades as the lamp comes on */}
        <rect x={-300} y={-300} width={1680} height={1560} fill="#e9d9b8" />
        <rect x={-300} y={1260} width={1680} height={1200} fill="#b98a5a" />
        <rect x={-300} y={1250} width={1680} height={14} fill="#8a5a33" />
        <Glow x={180 + swing * 4} y={330} r={420} color="#ffe6a0" o={0.5 * lit} />
        <g transform={`rotate(${swing} 180 -300)`}>
          <line x1={180} y1={-300} x2={180} y2={250} stroke={INK} strokeWidth={6} />
          <Block x={130} y={240} w={100} h={50} r={10} fill={lit > 0.5 ? "#ffe27a" : "#b9a25a"} sw={5} />
        </g>
        {/* the shelf with a football that hops when the light comes on */}
        <Block x={700} y={1010} w={300} h={26} r={6} fill="#8a5a33" sw={5} />
        <Football x={850} y={962 - ballHop} r={46} rot={m.t * 2} squash={ballHop < 4 && m.t > ka ? 0.4 : 0} />
        {/* India's map pinned on the wall  */}
        <Block x={720} y={300} w={240} h={300} r={10} fill="#fdf7ea" sw={6} />
        {/* India's official outline (IndiaMap, flat/india.tsx), small, on the wall sheet */}
        <svg x={730} y={310} width={220} height={280} viewBox="0 0 220 280" overflow="hidden">
          <IndiaMap w={220} h={280} focus={["India"]} pad={14} dim={0} sheet="#f2a33a" />
        </svg>
        {/* the poster unrolling from the top: a player in a striped jersey celebrating */}
        <g>
          <clipPath id="posterClip"><rect x={130} y={420} width={440} height={620 * unroll} /></clipPath>
          <g clipPath="url(#posterClip)">
            <rect x={130} y={420} width={440} height={620} fill="#1f3b57" stroke={INK} strokeWidth={8} />
            <Glow x={350} y={620} r={260} color="#74acdf" o={0.5} />
            <Char x={350} y={1000} s={170} top={SKY} outfit="tee" face="happy" armL={[150, 20]} armR={[150, 20]} hair="spiky" />
            {[0, 1, 2].map((i) => <rect key={i} x={312 + i * 26} y={1000 - 1.66 * 170 + 10} width={12} height={150} fill="#ffffff" opacity={0.85} />)}
            <circle cx={500} cy={490} r={34} fill={SUN} stroke={INK} strokeWidth={5} />
          </g>
          <rect x={120} y={410 + 620 * unroll} width={460} height={26} rx={13} fill="#d8cfbf" stroke={INK} strokeWidth={6} />
        </g>
        {/* the sticky note with the ratio */}
        {note > 0 ? (
          <Alive x={380} y={760} hit={gi + 6} idle={0.4}>
            <g transform={`translate(380 ${760 - (1 - Math.min(1, note)) * 300}) rotate(${-6 + 8 * (1 - Math.min(1, note))})`} opacity={Math.min(1, note * 2)}>
              <rect x={-160} y={-95} width={320} height={190} fill="#fff27a" stroke={INK} strokeWidth={6} />
              <Txt x={0} y={-34} size={46} fill={INK} weight={700}>भारत के लोग</Txt>
              <Txt x={0} y={46} size={78} fill={INK} weight={900}>{ratio}</Txt>
            </g>
          </Alive>
        ) : null}
        {/* the fan */}
        <g transform={`translate(0 ${-Math.abs(step) * 14}) rotate(${step * 2} ${-200 + 900 * walk} 1520)`}>
          <Char x={-200 + 900 * walk} y={1520} s={300} top={SKY} outfit="tee" blink={m.t % 70 < 3}
            face={note > 0 ? "shock" : m.t > us ? "worried" : "happy"} look={[turn > 0.5 ? -0.8 : 0.3, -0.3]}
            armL={[12 + 22 * step, 8]}
            armR={note > 0 ? [160 - 20 * Math.sin(m.t / 2) * scratch, 40] : [12 - 22 * step, 8]} />
        </g>
        {/* a dim veil until the lamp comes on */}
        <rect x={-300} y={-300} width={1680} height={2800} fill="#2a2338" opacity={0.6 * (1 - lit)} />
      </View>
    </Stage>
  );
};
export default Fan;
