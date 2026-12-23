// Why: "That leaves New South Wales. James Cook named that coast after Wales, so it lands there." Back on the piece where
// beat 2 left it, hanging over the Indian Ocean under the "?": on "James Cook" Captain Cook (navy coat, white wig, a
// telescope) jumps onto it and a JAMES COOK sign drops; on "coast" he points and its east coast traces in white, a pen
// line from north to south; on "Wales" the "?" turns into the Welsh flag and the camera whips west to Britain, where the
// piece comes flying in and, on "lands", touches down beside Wales with a thud, Cook planting the Welsh flag on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Char } from "../../flat/cast";
import { FlagArt } from "../../flat/flags";
import { ImpactRing, Sign } from "../../flat/life";
import { MapWhip } from "../../flat/whip";
import { SlideRing, ringAt } from "../../flat/slidering";
import { Arc, HOME, NSW, On, PinFlag, QMark, SEA, TO, World, type Frame, mixF } from "./props";

const Why: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const le = m.at("leaves", 15), ja = m.at("james", 56), co = m.at("cook", 67), cs = m.at("coast", 85), wa = m.at("wales", 102), la = m.at("lands", 117);
  const before = m.t < wa + 2;
  const k = before ? 0.25 + m.lerp([0, wa], [0, 0.03], (q) => q) : m.lerp([wa + 2, la], [0.965, 1], (q) => 1 - (1 - q) * (1 - q));
  const lift = m.t < la ? 2.4 + 0.12 * Math.sin(m.t / 7) : 2.4 - 2.0 * m.lerp([la, la + 5], [0, 1]);
  const here = ringAt(NSW, TO.nsw, k);
  const follow: Frame = { center: ringAt(NSW, TO.nsw, k + 0.035), scale: 2300 };
  const brit: Frame = mixF({ center: [-9.5, 53.0], scale: 2100 }, { center: [-8.5, 52.6], scale: 2400 }, m.lerp([la - 4, la + 20], [0, 1], (q) => q));
  const ahead = ringAt(NSW, TO.nsw, 0.36);
  const jump = m.pop(ja, 12, 150);
  const coast = m.lerp([cs, cs + 16], [0, 1]);
  const pole = m.pop(la + 2, 10, 170);
  const cook = (x: number, y: number) => jump > 0 ? (
    <g>
      <Char x={x - 150} y={y - lift * 26 - 30 + (1 - Math.min(1, jump)) * -260} s={210} outfit="suit" top="#1f3a68" pants="#e9e1cf" hair="side" hairColor="#ece8df"
        face="happy" look={[0.5, -0.1]} blink armL={[14, 8]} armR={m.t >= cs - 4 && m.t < wa ? [100, 110] : [40, 60]}
        holdR={(hand) => <g transform={`translate(${hand[0]} ${hand[1]}) rotate(-20)`}><rect x={-6} y={-12} width={74} height={22} rx={6} fill="#b8862f" stroke={INK} strokeWidth={4} /><rect x={58} y={-15} width={20} height={28} rx={5} fill="#7a5a22" stroke={INK} strokeWidth={4} /></g>} />
    </g>
  ) : null;
  const place = (w: number) => (w < 0.5 ? (
    <World f={follow}>
      <Arc a={[147, -32]} b={here} k={1} bow={60} width={8} />
      <Arc a={here} b={ahead} k={1} bow={140} />
      <SlideRing ring={NSW} to={TO.nsw} k={k} lift={lift} fill="#00b140" flag="Wales" />
      {/* its east coast drawn on in white, on "coast" */}
      <On at={here} draw={(x, y) => (coast > 0 ? (
        <path d={`M${x + 150},${y - lift * 26 - 150} q30,90 0,170 t-80,150`} fill="none" stroke="#ffffff" strokeWidth={14} strokeLinecap="round"
          pathLength={1} strokeDasharray={`${coast} 1`} />
      ) : null)} />
      <On at={here} draw={(x, y) => cook(x, y)} />
      <MapLabel at={[here[0] - 2, here[1] - 5.2]} text="NEW SOUTH WALES" size={58} hit={le} k={1 - m.lerp([ja - 4, ja + 4], [0, 1])} />
      <On at={ahead} draw={(x, y) => (
        <g>
          <QMark x={x} y={y + 60} k={1 - m.lerp([wa - 4, wa], [0, 1])} t={m.t} size={250} />
          {m.t >= wa - 4 ? <g transform={`translate(${x} ${y}) scale(${m.pop(wa - 4)})`}><FlagArt name="Wales" x={-110} y={-75} w={220} h={146} /></g> : null}
        </g>
      )} />
    </World>
  ) : (
    <World f={brit}>
      <Arc a={[60, 30]} b={here} k={m.t < la + 6 ? 1 : 1 - m.lerp([la + 6, la + 20], [0, 1])} bow={200} />
      <MapLabel at={HOME.wales} text="WALES" size={56} hit={la} />
      <PinFlag at={[-3.2, 52.9]} flag="Wales" k={m.pop(wa + 4)} t={m.t} w={110} />
      <On at={TO.nsw} draw={(x, y) => (
        <g>
          <ImpactRing x={x} y={y} r={220} p={m.lerp([la, la + 18], [0, 1], (q) => q)} color="#ffffff" flat={0.5} width={10} />
          <ImpactRing x={x} y={y} r={130} p={m.lerp([la + 4, la + 22], [0, 1], (q) => q)} color="#e8f4f2" flat={0.5} />
        </g>
      )} />
      <SlideRing ring={NSW} to={TO.nsw} k={k} lift={lift} fill="#00b140" flag="Wales" />
      <On at={here} draw={(x, y) => (
        <g>
          {cook(x - 40, y)}
          {pole > 0 ? (
            <g transform={`translate(${x + 120} ${y - lift * 26})`}>
              <line x1={0} y1={0} x2={0} y2={-190 * Math.min(1, pole)} stroke={INK} strokeWidth={8} />
              <g transform={`rotate(${Math.sin(m.t / 6) * 3} 0 ${-190 * Math.min(1, pole)})`}><FlagArt name="Wales" x={0} y={-190 * Math.min(1, pole)} w={130} h={86} /></g>
            </g>
          ) : null}
        </g>
      )} />
    </World>
  ));
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(90, 0.008) + 0.035 * m.pulse(la + 3, 6)}>
        <MapWhip at={wa + 2} dur={16} dir={-1} cut zoomOn="map">{(w) => place(w)}</MapWhip>
      </View>
      <Sign x={540} y={430} text="JAMES COOK" h={120} k={m.pop(co)} hit={co} out={wa} />
    </Stage>
  );
};
export default Why;
