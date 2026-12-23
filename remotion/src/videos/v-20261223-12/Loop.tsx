// Loop: "All from one name: watch New South Wales take off again." It opens on the payoff's last frame (New South Wales
// in the Welsh dragon beside Wales); on "All" it lifts off and flies home over the whole world, big and high, a trail
// drawn back to Wales behind it; its name tag writes on, on "watch" it drops into its own coast in Australia with a
// thud and turns back to its own colour; on "take" it rocks loose and on "again" it starts to lift: the hook's first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { SlideRing, ringAt } from "../../flat/slidering";
import { MapLabel } from "../../flat/map";
import { ImpactRing } from "../../flat/life";
import { Arc, Clouds, Grow, Hole, NSW, On, PinFlag, QMark, SEA, TO, World, type Frame, flyScale, mixF } from "./props";

const WALES_END: Frame = { center: [-7.6, 51.6], scale: 2900 };   // the payoff's last frame
const HOOK_START: Frame = { center: [148.9, -32.6], scale: 3500 };  // the hook's first frame
const WORLD: Frame = { center: [62, 14], scale: 470 };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const al = m.at("all", 2), na = m.at("name", 14), wa = m.at("watch", 24), wl = m.at("wales", 40), ta = m.at("take", 48), ag = m.at("again", 60);
  // the flight home: from beside Wales (k 1) back to its own coast (k 0.011, where the hook picks it up)
  const back = 0.011 + 0.989 * m.lerp([al, wa + 4], [1, 0], (q) => q * q * (3 - 2 * q));
  const flying = m.lerp([al - 4, al + 8], [0, 1]) * (1 - m.lerp([wa - 2, wa + 6], [0, 1]));
  const thud = m.pulse(wa + 6, 6);
  const rock = m.t >= ta ? Math.sin((m.t - ta) / 2.2) * 2.6 * m.lerp([ta, ta + 6], [0, 1]) * (1 - m.lerp([m.end - 8, m.end], [0, 1])) : 0;
  const lift = 0.4 + 3.6 * flying - 0.3 * thud + 0.3 * m.lerp([ag, m.end], [0, 1]);
  // the camera: out to the whole world while it flies, then down onto its coast as it lands (the hook's frame)
  const f = mixF(mixF(WALES_END, WORLD, m.lerp([al - 2, na + 2], [0, 1])), HOOK_START, m.lerp([na + 2, wl], [0, 1]));
  const at = ringAt(NSW, TO.nsw, back);
  const own = m.lerp([wa + 4, wl + 4], [0, 1]);   // the dragon gives way to its own colour once home
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.0 + 0.04 * thud + 0.006 * Math.sin(m.t / 6) * (1 - m.lerp([ta, m.end], [0, 1]))}>
        <World f={f} colors={{ Australia: { fill: "#e8c27a", k: 1 } }}>
          <Hole ring={NSW} k={0.55 * (1 - m.lerp([wa, wa + 6], [0, 1])) + 0.55 * m.lerp([ta, m.end], [0, 1])} />
          <Arc a={TO.nsw} b={at} k={flying > 0.05 ? 1 : 0} bow={160} width={8} />
          <Clouds k={flying} t={m.t} n={4} seed={5} dx={-4} dy={5} o={0.6} s={0.8} />
          <PinFlag at={[134, -25]} flag="Australia" k={m.pop(wa + 4)} t={m.t} />
          <MapLabel at={[134, -22]} text="AUSTRALIA" size={52} hit={wa + 4} k={m.lerp([wa, wa + 8], [0, 1])} />
          <On at={at} draw={(x, y) => (
            <g>
              <ImpactRing x={x} y={y} r={160} p={m.lerp([wa + 4, wa + 18], [0, 1])} color="#ffffff" flat={0.5} width={8} />
              <Grow x={x} y={y} s={flyScale(lift) * (1 + 0.5 * flying)}>
                <g transform={`rotate(${rock} ${x} ${y})`}>
                  <SlideRing ring={NSW} to={TO.nsw} k={back} lift={lift} fill="#f39c4a" ghost={0} />
                  {own < 1 ? <g opacity={1 - own}><SlideRing ring={NSW} to={TO.nsw} k={back} lift={lift} fill="#00b140" flag="Wales" ghost={0} /></g> : null}
                </g>
              </Grow>
            </g>
          )} />
          <SlideRing ring={NSW} to={TO.nsw} k={back} lift={lift} fill="none" ghost={0} opacity={0} label={m.t >= na ? "NEW SOUTH WALES" : undefined} labelSize={m.t < wa ? 60 : 66} />
        </World>
      </View>
      {m.t < ta + 8 ? <g opacity={1 - m.lerp([ta, ta + 8], [0, 1])}><QMark x={760} y={420} k={m.pop(wl)} t={m.t} size={200} /></g> : null}
    </Stage>
  );
};
export default Loop;
