// "आप कहाँ घूमेंगे, यूरोप या लैटिन अमेरिका? कमेंट कीजिए। और याद रखिए," The payoff's stamp leaves as the camera rises
// to the whole world map on "आप", a plane takes off from India on "घूमेंगे" and flies in an arc with a dashed trail, a ring is drawn
// round Europe with its tag as it arrives on "यूरोप", it flies on and a ring is drawn round Latin America with its tag on "लैटिन",
// a comment bubble pops on "कमेंट", and on "याद" the rings, tags and bubble leave, the beam swings back level, the heaps empty and
// the lock clamps on: the first frame.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ring, Stage, motion } from "../../flat/kit";
import { Balance, panAt } from "../../flat/balance";
import { Alive, Stamp } from "../../flat/life";
import { BAL, BG, Bubble, EUB, EU_MID, F, IN_MID, LAG, Lock, OnMap, Tag, World, dots, figOf, lerpF, tiltFor } from "./props";

const LA_RING: [number, number] = [-72, -6];

const Plane: React.FC<{ x: number; y: number; a: number; k: number }> = ({ x, y, a, k }) => (k <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(1.5)`} opacity={Math.min(1, k * 3)}>
    <ellipse cx={4} cy={22} rx={36} ry={8} fill="#1b1b24" opacity={0.25} />
    <path d="M -40 -6 L 30 -6 Q 50 0 30 6 L -40 6 Z" fill="#ffffff" stroke="#1b1b24" strokeWidth={4} />
    <path d="M -4 -6 L -22 -38 L -10 -38 L 14 -6 Z M -4 6 L -22 38 L -10 38 L 14 6 Z M -40 -6 L -50 -22 L -42 -22 L -30 -6 Z" fill="#e8453c" stroke="#1b1b24" strokeWidth={3} />
  </g>
));

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = figOf(p.beat.params), nIn = dots(fig.india), nEu = dots(fig.eu), nLa = dots(fig.la);
  const ap = m.at("aap", 2), gh = m.at("ghoomenge", 8), eu = m.at("europe", 22), la = m.at("latin", 34), co = m.at("comment", 48), ya = m.at("yaad", 64);
  const level = m.lerp([ya, ya + 14], [0, 1]);
  const tilt = tiltFor(nIn, nEu + nLa) * 2.6 * (1 - level);
  const [lx, ly] = panAt(BAL.x, BAL.y, BAL.w, tilt, -1);
  // the plane: India -> Europe by "यूरोप", Europe -> Latin America by "लैटिन"
  const leg1 = m.lerp([gh, eu + 2], [0, 1]), leg2 = m.lerp([eu + 8, la + 4], [0, 1]);
  const empty = 1 - m.lerp([ya, ya + 16], [0, 1]);
  return (
    <Stage p={p} bg={BG} vignette={0.3}>
      <World frame={lerpF(lerpF(F.india, F.world, 0.6), F.world, m.lerp([ap - 2, ap + 20], [0, 1]))} eu={1} la={1}>
        <OnMap at={EU_MID}>{(x, y) => <Ring x={x} y={y + 6} r={96} ry={74} k={m.lerp([eu, eu + 14], [0, 1])} color="#9fc0ff" width={8} out={ya} seed="eu3" />}</OnMap>
        <OnMap at={LA_RING}>{(x, y) => <Ring x={x} y={y} r={150} ry={250} k={m.lerp([la, la + 16], [0, 1])} color="#8be0b4" width={8} out={ya} seed="la3" />}</OnMap>
        <OnMap at={IN_MID}>{(x0, y0) => <OnMap at={EU_MID}>{(x1, y1) => <OnMap at={LA_RING}>{(x2, y2) => {
          const on2 = leg1 >= 1, q = on2 ? leg2 : leg1;
          const [ax, ay, bx, by] = on2 ? [x1, y1, x2, y2] : [x0, y0, x1, y1];
          const arc = (u: number) => [ax + (bx - ax) * u, ay + (by - ay) * u - (on2 ? 120 : 80) * Math.sin(Math.PI * u)] as const;
          const [x, y] = arc(q), [xn, yn] = arc(Math.min(1, q + 0.02));
          const a = (Math.atan2(yn - y, xn - x) * 180) / Math.PI;
          const trail = Array.from({ length: 14 }, (_, i) => arc(Math.max(0, q - (i + 1) * 0.04)));
          const k = (leg1 > 0 ? 1 : 0) * (1 - m.lerp([la + 4, la + 14], [0, 1]));
          return k > 0 ? <g>
            {trail.map(([tx, ty], i) => <circle key={i} cx={tx} cy={ty} r={5} fill="#ffffff" opacity={0.7 * (1 - i / 14) * k} />)}
            <Plane x={x} y={y} a={a} k={k} />
          </g> : null;
        }}</OnMap>}</OnMap>}</OnMap>
        <OnMap at={EU_MID}>{(x, y) => <Tag x={x} y={y - 110} k={m.pop(eu, 10) * empty} text="यूरोप" bg={EUB} fg="#ffffff" />}</OnMap>
        <OnMap at={LA_RING}>{(x, y) => <Tag x={x + 20} y={y - 10} k={m.pop(la, 10) * empty} text="लैटिन अमेरिका" bg={LAG} fg="#ffffff" />}</OnMap>
      </World>
      <Balance x={BAL.x} y={BAL.y} w={BAL.w} tilt={tilt} t={m.t} left={nIn} right={nEu + nLa} kl={empty} kr={empty} rightColors={[{ n: nEu, color: EUB }, { n: nLa, color: LAG }]}
        labelL="भारत" labelR="?" hit={m.pulse(ya + 14, 14)} />
      <Lock x={BAL.x} y={BAL.y} k={m.pop(ya + 10, 10)} />
      <Stamp x={Math.max(230, lx)} y={ly - 160} text="भारी" size={80} k={1} out={ap} rot={-8} />
      <Alive x={640} y={810} k={m.pop(co, 10)} hit={co + 12} out={ya} seed="bub"><Bubble x={640} y={810} w={520} h={140} k={1} text="कमेंट कीजिए" /></Alive>
    </Stage>
  );
};

export default Loop;
