// Cook (beat 2, "act"): "It rips off Australia with Sydney aboard, and its landing is the biggest shock." It opens on
// the hook's last frame: New South Wales (the Welsh dragon on it) hovering over its hole. On "rips" it tears up and away
// with a jolt (chips and dust off the torn coast, the hole flashing); on "Australia" Australia's coast traces round
// the gap; the camera then follows the piece north-west over the sea, Australia falling behind; on "Sydney" the
// city's skyline rises on its coast and bounces on "aboard"; on "landing" the arc ahead draws on toward a big "?", which
// punches on "shock" while the piece shudders: where it lands is held back.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, Slide } from "../../flat/map";
import { ImpactRing, Sign } from "../../flat/life";
import { SlideRing, ringAt } from "../../flat/slidering";
import { Arc, Clouds, Debris, Grow, Hole, NSW, On, PinFlag, QMark, SEA, Skyline, TO, World, flyScale, type Frame, mixF } from "./props";

const HOOK_END: Frame = { center: [141, -26.5], scale: 1900 };

const Cook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ri = m.at("rips", 14), au = m.at("australia", 26), sy = m.at("sydney", 45), ab = m.at("aboard", 53), la = m.at("landing", 80), sh = m.at("shock", 105);
  // the piece: hovering where the hook left it, yanked up on "rips", then flying on along its route, faster from "landing"
  const k = 0.041 + m.lerp([ri, ri + 10], [0, 0.02]) + m.lerp([ri + 6, la], [0, 0.05], (q) => q) + m.lerp([la - 2, m.end], [0, 0.17], (q) => q * (0.5 + 0.5 * q));
  const shudder = m.t >= sh ? Math.sin((m.t - sh) * 1.9) * 8 * Math.exp(-(m.t - sh) / 10) : 0;
  const lift = 2.4 + 1.0 * m.pulse(ri + 3, 6) + 0.12 * Math.sin(m.t / 7);
  const here = ringAt(NSW, TO.nsw, k);
  // the camera: from the hook's frame in close on the piece and its city (Sydney aboard), held; then on "landing" it
  // stops following and pulls back, so the piece is seen to fly away across the frame toward the "?"
  const follow: Frame = { center: [here[0] + 1.5, here[1] + 3.0], scale: 2600 };
  const wide: Frame = { center: [here[0] + 1.0, here[1] + 2.0], scale: 2100 };
  const f = mixF(mixF(HOOK_END, follow, m.lerp([ri + 4, sy + 4], [0, 1], (q) => q)), wide, m.lerp([la - 4, la + 26], [0, 1], (q) => q));
  const ahead = ringAt(NSW, TO.nsw, 0.3);
  const sk = m.lerp([sy - 2, sy + 12], [0, 1]);
  const away = m.lerp([la - 4, la + 26], [0, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.035 * m.pulse(ri + 2, 6)}>
        <World f={f} colors={{ Australia: { fill: "#e8c27a", k: 1, trace: m.lerp([au, au + 16], [0, 1]) } }}>
          <Hole ring={NSW} k={1} />
          <On at={[147.5, -32.5]} draw={(x, y) => (
            <g>
              <ImpactRing x={x} y={y} r={170} p={m.lerp([ri, ri + 16], [0, 1], (q) => q)} color="#ffffff" flat={0.55} width={8} />
              <Debris x={x + 30} y={y} p={m.lerp([ri, ri + 24], [0, 1], (q) => q)} n={16} spread={300} seed={3} />
            </g>
          )} />
          <Slide name="Papua New Guinea" to={TO.png} k={0.03 + m.lerp([0, m.end], [0, 0.05])} fill="#f2cf86" ghost={1} />
          <Slide name="Western New Guinea" to={TO.westNG} k={0.03 + m.lerp([0, m.end], [0, 0.05])} fill="#f2cf86" />
          <PinFlag at={[131.5, -26.5]} flag="Australia" k={1 - m.lerp([ab, ab + 10], [0, 1])} t={m.t} w={110} />
          <MapLabel at={[131.5, -23]} text="AUSTRALIA" size={58} hit={au} out={ab + 6} />
          <Arc a={[147, -32]} b={here} k={1} bow={40 + 160 * away} width={8} />
          <Arc a={here} b={ahead} k={m.lerp([la - 2, la + 18], [0, 1])} bow={120} />
          {/* clouds stream past below it: high in the sky and moving */}
          <Clouds k={1 - 0.5 * away} t={m.t + 129} n={5} seed={2} o={0.7} s={1 - 0.45 * away} />
          <g transform={`translate(${shudder} 0)`}>
            <On at={here} draw={(x, y) => (
              <Grow x={x} y={y} s={flyScale(lift)}>
                <SlideRing ring={NSW} to={TO.nsw} k={k} lift={lift} fill="#00b140" flag="Wales" />
              </Grow>
            )} />
            <MapLabel at={[here[0] - 4.5, here[1] + 4.2]} text="NEW SOUTH WALES" size={52} idle={false} out={sy} />
            <On at={[here[0] + 4.2, here[1] - 1.0]} draw={(x, y) => (
              <g>
                <Skyline x={x} y={y - lift * 26} s={(1.7 + 0.2 * m.pulse(ab + 4, 7)) * (1 - 0.2 * away)} k={sk} t={m.t} />
                <Sign x={x - 40} y={y - lift * 26 + 230 * (1 - 0.5 * away)} pole={90} h={110} size={52} text="SYDNEY" k={m.pop(sy)} hit={ab} out={la + 8} />
              </g>
            )} />
          </g>
        </World>
      </View>
      {/* the landing held back: a big "?" where the arc runs off the top-left of the frame, clear of the piece */}
      <QMark x={250} y={470} k={m.pop(la + 4)} t={m.t} size={260 + 70 * m.pulse(sh + 4, 10)} />
    </Stage>
  );
};
export default Cook;
