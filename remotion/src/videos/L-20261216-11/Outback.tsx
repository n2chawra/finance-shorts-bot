// "Its outback cattle stations have strips where the flying doctor lands, but the land is so big they barely cover
// it." Red outback earth under a huge sky, a homestead with a turning windmill and a dirt strip. Cattle wander past the
// windmill ("cows"), a white plane with a red stripe drops toward the strip ("approach") and lands, red dust rolling
// behind it ("land"); the doctor steps out with a bag and the rancher hurries over ("doctor"); the camera rises over
// red land to the horizon ("pull") and kangaroos bound away across it ("roos").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, View, motion } from "../../flat/kit";
import { Char } from "../../flat/cast";
import { Alive } from "../../flat/life";
import { Plane, Cow, Dust, Bush, StripSide, landing, acts } from "./props";

const Roo: React.FC<{ x: number; y: number; t: number; seed: number }> = ({ x, y, t, seed }) => {
  const hop = Math.abs(Math.sin(t / 7 + seed)) * 40;
  return (
    <g transform={`translate(${x} ${y - hop})`}>
      <path d="M -40 0 Q -60 -20 -80 -10" stroke="#b0703a" strokeWidth={10} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-30} rx={30} ry={22} fill="#c47a3a" stroke={INK} strokeWidth={4} transform="rotate(-30)" />
      <ellipse cx={22} cy={-62} rx={13} ry={10} fill="#c47a3a" stroke={INK} strokeWidth={4} />
      <path d="M 18 -72 L 14 -90 M 26 -72 L 28 -90" stroke="#c47a3a" strokeWidth={6} />
      <line x1={0} y1={-10} x2={14} y2={4} stroke={INK} strokeWidth={5} />
    </g>
  );
};

const Outback: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const when = acts(p, m.at);
  const cw = when("cows", 0), ap = when("approach", 20), ld = when("land", ap + 40), dc = when("doctor", 100000), pl = when("pull", 100000), rs = when("roos", 100000);
  const fly = landing(m.t, ap, ld, ld + 50, [-260, 260], [560, 790], 1080);
  const walk = m.lerp([dc, dc + 40], [0, 1]);
  const zoom = 1.04 + m.lerp([ld, ld + 16], [0, 0.14]) - m.lerp([pl, pl + 40], [0, 0.52]);
  return (
    <Stage p={p} bg="#9fd3ef">
      <View zoom={zoom + m.wave(120, 0.008)} cx={960 + m.lerp([ld, ld + 16], [0, 160]) + m.lerp([pl, pl + 40], [0, 300]) + m.wave(90, 10)} cy={600 + m.lerp([pl, pl + 40], [0, 100])}>
        <rect x={-2500} y={-1200} width={7000} height={1800} fill="#bfe3f4" />
        <rect x={-2500} y={600} width={7000} height={1800} fill="#c8643a" />
        <path d="M -2500 600 L 4500 600 L 4500 640 L -2500 640 Z" fill="#b5553a" />
        {Array.from({ length: 30 }, (_, i) => <Bush key={i} x={-2300 + i * 230} y={640 + (i % 4) * 160} h={70 + (i % 3) * 20} t={m.t} seed={i} color="#8a9a4a" />)}
        <StripSide x0={360} x1={1500} y={790} d={50} kind="dirt" />
        {/* the homestead and its windmill */}
        <rect x={1560} y={620} width={300} height={140} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
        <path d="M 1540 625 L 1710 560 L 1880 625 Z" fill="#9aa6b2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <line x1={1960} y1={760} x2={1960} y2={480} stroke={INK} strokeWidth={8} />
        <Alive x={1960} y={480} hit={cw}>
          <g transform={`translate(1960 480) rotate(${m.t * 6})`}>{Array.from({ length: 8 }, (_, i) => <path key={i} d="M 0 0 L 70 -10 L 70 10 Z" fill="#c9ced6" stroke={INK} strokeWidth={3} transform={`rotate(${i * 45})`} />)}</g>
        </Alive>
        <Cow x={2100 - m.lerp([cw, cw + 300], [0, 200])} y={800} s={1.1} color="#8a4a2a" />
        <Cow x={2260 - m.lerp([cw, cw + 300], [0, 160])} y={820} s={1.0} flip />
        <Dust x={fly.x - 90} y={840} t={m.t} at={ld} col="#d98a5a" n={9} />
        {fly.seen ? <Plane x={fly.x} y={fly.y} s={1.15} pitch={fly.pitch} prop={m.t * (m.t > dc ? 0.2 : 1.2)} bump={fly.bump} body="#f8f8f4" stripe="#d8323c" /> : null}
        {/* the doctor and the rancher */}
        {dc < 100000 ? <Char x={1080 + 120 * walk} y={845} s={70} top="#f4f1ea" pants="#2a3f6a" face="happy" armL={[20, 20]} holdL={(h) => <rect x={h[0] - 22} y={h[1]} width={44} height={34} rx={6} fill="#d8323c" stroke={INK} strokeWidth={4} />} /> : null}
        {dc < 100000 ? <Char x={1650 - 330 * walk} y={845} s={72} top="#2f9a48" hair="cap" hat="#c9a24a" face="grin" armR={[100 + m.wave(10, 20), 30]} /> : null}
        {rs < 100000 ? [0, 1, 2].map((i) => <Roo key={i} x={2600 + i * 220 + 700 * m.lerp([rs, rs + 60], [0, 1])} y={900 + i * 60} t={m.t} seed={i} />) : null}
      </View>
    </Stage>
  );
};
export default Outback;
