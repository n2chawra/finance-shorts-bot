// "Plenty are small private strips on farms and ranches, with a hangar and a windsock." A farm on the American
// plains at golden hour: a red barn and a silo, rows of corn, a long grass strip beside them, a ranch fence with
// cattle. A small plane comes in low over the corn ("approach") and touches down on the grass ("land"); the farmer
// waves from the barn door ("wave"); the cattle look up ("cows"); the hangar's doors slide open ("hangar"); the
// windsock swings round in a gust ("sock").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { Plane, Hangar, Windsock, Cow, Dust, Cloud, StripSide, landing, acts } from "./props";

const Farm: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const ap = when("approach", 6), ld = when("land", ap + 40), wv = when("wave", 100000), cw = when("cows", 100000);
  const hg = when("hangar", 100000), sk = when("sock", 100000);
  const fly = landing(m.t, ap, ld, ld + 60, [-200, 300], [520, 812], 1160);
  const open = m.lerp([hg, hg + 24], [0, 1]);
  const lookUp = m.lerp([cw, cw + 10], [0, 1]);
  // camera: wide over the farm, in to the strip on the landing, in again to the hangar on its word
  const zoom = 1.0 + m.lerp([ld, ld + 20], [0, 0.12]) + m.lerp([hg, hg + 20], [0, 0.12]);
  const cx = 960 + m.lerp([ld, ld + 20], [0, 120]) + m.lerp([hg, hg + 20], [0, 260]);
  return (
    <Stage p={p} bg="#f6c98a">
      <View zoom={zoom + m.wave(120, 0.008)} cx={cx + m.wave(90, 10)} cy={600 + m.lerp([hg, hg + 20], [0, 40])}>
        <rect x={-400} y={-200} width={2800} height={800} fill="#f8d9a0" />
        <circle cx={1500} cy={300} r={90} fill="#ffe9a0" opacity={0.9} />
        {[0, 1, 2].map((i) => <Cloud key={i} x={-100 + i * 700} y={160 + i * 40} s={0.9} t={m.t} speed={0.25} color="#fff3dc" />)}
        <path d="M -400 640 Q 400 590 1100 620 Q 1700 650 2400 600 L 2400 700 L -400 700 Z" fill="#c9b06a" />
        <rect x={-400} y={660} width={2800} height={600} fill="#d9c27a" />
        {/* corn rows */}
        {Array.from({ length: 34 }, (_, i) => (
          <g key={i} transform={`translate(${-350 + i * 26} 680) rotate(${Math.sin(m.t / 15 + i * 0.7) * 3})`}>
            <line x1={0} y1={0} x2={0} y2={-90} stroke="#6a9a3a" strokeWidth={6} />
            <path d="M 0 -50 q 16 -10 22 -30 M 0 -70 q -16 -10 -22 -30" stroke="#7fb04a" strokeWidth={6} fill="none" />
          </g>
        ))}
        <StripSide x0={340} x1={1500} y={810} d={50} kind="grass" />
        {/* the barn, the silo and the hangar */}
        <rect x={1500} y={460} width={70} height={240} fill="#c9ced6" stroke={INK} strokeWidth={5} />
        <ellipse cx={1535} cy={460} rx={35} ry={18} fill="#9aa6b2" stroke={INK} strokeWidth={5} />
        <rect x={1580} y={520} width={260} height={180} fill="#c9463d" stroke={INK} strokeWidth={6} />
        <path d="M 1560 525 L 1710 420 L 1860 525 Z" fill="#8a2f2a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 1660 700 L 1660 600 L 1760 600 L 1760 700 M 1660 600 L 1760 700 M 1760 600 L 1660 700" stroke="#f4f1ea" strokeWidth={6} fill="none" />
        <Alive x={1300} y={800} hit={hg} ring="#ffffff" ringR={80}><Hangar x={1180} y={800} w={260} h={190} open={open} color="#a9b4be" /></Alive>
        <Alive x={1480} y={800} hit={sk}><Windsock x={1480} y={800} t={m.t} gust={m.lerp([sk, sk + 12], [0.2, 1])} s={0.9} /></Alive>
        {/* the farmer at the barn door */}
        <Char x={1720} y={708} s={70} top="#2a6fdb" pants="#3a4a6a" hair="cap" hat="#d9b36a" face={m.t > wv ? "grin" : "neutral"} armR={m.t > wv ? [160 + m.wave(8, 25), 20] : [10, 10]} />
        {/* the ranch fence and cattle */}
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={1860 + i * 40} y1={770} x2={1860 + i * 40} y2={840} stroke="#6b4a2a" strokeWidth={6} />)}
        <line x1={1850} y1={790} x2={2320} y2={790} stroke="#6b4a2a" strokeWidth={5} />
        <Alive x={2000} y={860} hit={cw}><Cow x={2000} y={870} s={1.2} look={lookUp} /></Alive>
        <Cow x={2180} y={880} s={1.1} look={lookUp} flip color="#7a4a2a" />
        <Dust x={fly.x - 90} y={850} t={m.t} at={ld} col="#c9b07a" />
        {fly.seen ? <Plane x={fly.x} y={fly.y} s={1.2} pitch={fly.pitch} prop={m.t * 1.2} bump={fly.bump} body="#f4f1ea" stripe="#d8323c" /> : null}
      </View>
    </Stage>
  );
};
export default Farm;
