// Wales (payoff): "And tiny Wales wins: its new land is {gap_ratio} its own size, and Sydney, Australia's biggest city, is
// now Welsh." Wales and its huge new land in the dragon flag: Wales ringed on "tiny", a WINNER stamp on "wins", the
// times-bigger figure (computed from the two sourced areas) on a sign in the new land, then a push in on Sydney rising, a Welsh flag planted on "Welsh".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Ring, Sign, Stamp } from "../../flat/life";
import { SlideRing, ringAt } from "../../flat/slidering";
import { HOME, NSW, On, PinFlag, SEA, Skyline, TO, WALES, World, type Frame, mixF } from "./props";

type Params = { fig?: { ratio?: string } };

const WALES_END: Frame = { center: [-7.6, 51.6], scale: 2900 };

const WalesBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as Params).fig ?? {};
  const is = m.at("is", 44), ne = m.at("new", 30), ci = m.at("city", 90), ti = m.at("tiny", 4), wa = m.at("wales", 10), wi = m.at("wins", 18), ow = m.at("own", 50), sy = m.at("sydney", 62), bi = m.at("biggest", 80), we = m.at("welsh", 100);
  const here = ringAt(NSW, TO.nsw, 1);
  const city: [number, number] = [here[0] + 4.5, here[1] - 1.5];
  // from "Why"'s last frame, one ease back on "tiny" until both lands are whole in frame (tiny Wales beside its huge new
  // land), held while the size is told; then one push in on Sydney's new coast on "Sydney", held to the end
  const whole: Frame = { center: [-9.6, 52.4], scale: 1500 };
  const f = mixF(mixF({ center: [-8.5, 52.6], scale: 2400 }, whole, m.lerp([ti - 4, wi + 6], [0, 1], (q) => q)), WALES_END, m.lerp([sy - 6, bi + 2], [0, 1], (q) => q));
  // a Wales-sized copy flies into the middle of the new land on "own": how small Wales is next to it
  const copy = m.lerp([ow - 10, ow + 6], [0, 1]);
  const done = m.lerp([sy - 8, sy], [1, 0]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.03 * m.pulse(wi + 2, 6) + 0.03 * m.pulse(we + 2, 6)}>
        <World f={f}>
          <SlideRing ring={NSW} to={TO.nsw} k={1} lift={0.3 + 0.8 * m.pulse(ne + 6, 10)} fill="#00b140" flag="Wales" />
          {copy > 0 && done > 0 ? (
            <g opacity={done}>
              <SlideRing ring={WALES} to={[-15.0, 51.0]} k={copy} lift={0.6 + 1.6 * Math.sin(Math.PI * copy)} fill="#ffd84a" opacity={0.95} />
            </g>
          ) : null}
          <SlideRing ring={WALES} to={HOME.wales} k={0} lift={0.6 + 1.2 * m.pulse(ti + 4, 10) + 0.8 * m.pulse(wi + 3, 8)} fill="#00b140" flag={m.t >= wa ? "Wales" : undefined} />
          <MapLabel at={[-3.2, 52.9]} text="WALES" size={50} hit={wa} />
          <On at={HOME.wales} draw={(x, y) => (
            <g>
              <Ring x={x} y={y} r={95} k={m.lerp([ti, ti + 12], [0, 1])} hit={wi} out={sy} />
              <Stamp x={x + 60} y={y - 200} text="WINNER" size={60} color="#c8102e" k={m.pop(wi)} hit={we} />
            </g>
          )} />
          {/* the computed times-bigger figure on a big sign planted in the middle of the new land */}
          <On at={[-14.6, 52.6]} draw={(x, y) => <Sign x={x} y={y} pole={150} text={fig.ratio ?? ""} h={190} k={m.pop(is)} hit={ow} out={sy - 2} color="#ffd84a" />} />
          <On at={city} draw={(x, y) => (
            <g>
              <Skyline x={x - 60} y={y + 40} s={2.3 + 0.15 * m.pulse(bi + 4, 8) + 0.12 * m.pulse(ci + 4, 8)} k={m.lerp([sy, sy + 14], [0, 1])} t={m.t} />
              <Sign x={x - 300} y={y + 180} pole={60} h={90} text="SYDNEY" k={m.pop(sy + 2)} hit={bi} />
              <Sign x={x - 60} y={y - 330} pole={0} h={96} text="BIGGEST CITY" k={m.pop(bi)} hit={ci} />
            </g>
          )} />
          <PinFlag at={[city[0] + 1.6, city[1] + 0.2]} flag="Wales" k={m.pop(we - 2)} t={m.t} w={170} />
        </World>
      </View>
    </Stage>
  );
};
export default WalesBeat;
