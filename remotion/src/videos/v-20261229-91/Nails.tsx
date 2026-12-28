// Nails: "a nail every few inches down each stud, pinning every stick to one sheet."
// Close on one sheathed stud: "nail" a nail gun walks down the stud, recoiling as each nail punches in with a spark;
// "inches" a tape measure's blade runs out beside the nail line, ticks every few inches; "stud" the gun jumps to the
// next stud and races down it; "pinning" the camera eases to the sheet's edge as the heads flash in a row; "sheet" back
// to the whole wall, rows of nail heads down every stud.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Block, INK, Stage, View, motion, shade } from "../../flat/kit";
import { FY, Room, STUD_GAP, WH, WTOP, WX, Wall, cam } from "./props";

const N = 7, COUNT = 9, PLATE = WH * 0.045, STUD_W = 24;
const nailY = (j: number) => FY - PLATE - (WH - PLATE * 3) * (1 - (j + 0.5) / COUNT);   // j 0 at the top
const studX = (i: number) => WX + i * STUD_GAP + STUD_W / 2;

const NailGun: React.FC<{ x: number; y: number; kick: number }> = ({ x, y, kick }) => (
  <g transform={`translate(${x + 14 * kick} ${y}) rotate(${-6 * kick})`}>
    <rect x={8} y={-34} width={150} height={60} rx={14} fill="#d23b2f" stroke={INK} strokeWidth={6} />
    <rect x={-22} y={-18} width={40} height={30} rx={6} fill="#5a5f6a" stroke={INK} strokeWidth={5} />
    <rect x={40} y={22} width={34} height={86} rx={8} fill="#2f2a33" stroke={INK} strokeWidth={5} />
    <rect x={92} y={-8} width={80} height={22} rx={6} fill={shade("#d23b2f", -0.25)} stroke={INK} strokeWidth={4} />
    <path d="M150,24 L170,90 L196,96" fill="none" stroke="#2f2a33" strokeWidth={16} strokeLinecap="round" />
    {/* the builder's gloved hand on the grip, his sleeve running off to the right */}
    <path d="M70,70 L420,250 L440,170 L96,40 Z" fill="#e98b2a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={26} y={34} width={66} height={52} rx={20} fill="#f2c94c" stroke={INK} strokeWidth={5} />
    {kick > 0.3 ? <circle cx={-26} cy={-3} r={14 + 20 * kick} fill="#fff3b0" opacity={kick} /> : null}
  </g>
);

const Nails: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nail = m.at("nail", 4), inch = m.at("inches", 22), stud = m.at("stud", 36), pin = m.at("pinning", 50), sheet = m.at("sheet", 76);
  // nails punched: stud 1 from "nail" to "stud", stud 2 from "stud" to "pinning", then the rest race in to "sheet"
  const k1 = m.lerp([nail, stud - 4], [0, 1], (x) => x), k2 = m.lerp([stud, pin], [0, 1], (x) => x);
  const rest = m.lerp([pin, sheet + 10], [0, 1]);
  const others = [0, 3, 4, 5, 6];
  const shownOn = (i: number): number => {
    const k = i === 1 ? k1 : i === 2 ? k2 : Math.max(0, Math.min(1, rest * others.length - others.indexOf(i) * 0.7));
    return Math.min(COUNT, Math.floor(k * COUNT + 0.001));
  };
  // where the gun is: the newest nail
  const lead = k2 > 0 ? (k2 < 1 ? [2, k2] : null) : [1, k1];
  const li = lead ? lead[0]! : 1, lk = lead ? lead[1]! : 1;
  const j = Math.min(COUNT - 1, Math.floor(lk * COUNT));
  const sub = (lk * COUNT) % 1;
  const kick = lead && lk < 1 && f >= nail ? Math.max(0, 1 - sub * 3) : 0;
  const gx = studX(li) + 10, gy = nailY(j);
  const gunOut = m.lerp([pin, pin + 14], [0, 1]);
  const tape = m.lerp([inch, inch + 18], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.26, cx: studX(1) + 160, cy: 860 }, { f: stud - 6, z: 1.26, cx: studX(2) + 120, cy: 880 }, { f: sheet - 8, z: 1.0, cx: 560, cy: 820 }], 40);
  const flash = m.pulse(pin + 6, 10);
  return (
    <Stage p={p} bg="#e8eef2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} />
        <Wall t={f} sheath={1} />
        {Array.from({ length: N }, (_, i) => Array.from({ length: shownOn(i) }, (_, jj) => (
          <circle key={`${i}-${jj}`} cx={studX(i)} cy={nailY(jj)} r={11} fill="#a9b1bf" stroke={INK} strokeWidth={4} />
        )))}
        {/* nail heads flashing along the sheet's edge on "pinning" */}
        {flash > 0 ? Array.from({ length: COUNT }, (_, jj) => <circle key={jj} cx={studX(2)} cy={nailY(jj)} r={16} fill="#fff3b0" opacity={flash * (0.5 + 0.5 * Math.sin(jj + f / 2))} />) : null}
        {/* the tape measure: its case on the top plate, the blade running down beside the first stud's nails */}
        {tape > 0 ? (
          <Alive x={studX(1) - 70} y={WTOP + 90} k={tape} hit={inch + 18}>
            <rect x={studX(1) - 58} y={WTOP + 120} width={30} height={(WH - 200) * tape} fill="#ffe14a" stroke={INK} strokeWidth={4} />
            {Array.from({ length: 16 }, (_, i) => (i + 1) / 16 <= tape ? (
              <line key={i} x1={studX(1) - 58} x2={studX(1) - (i % 4 === 3 ? 36 : 46)} y1={WTOP + 120 + (i + 1) * ((WH - 200) / 16)} y2={WTOP + 120 + (i + 1) * ((WH - 200) / 16)} stroke={INK} strokeWidth={3} />
            ) : null)}
            <Block x={studX(1) - 110} y={WTOP + 40} w={100} h={96} fill="#ffd23a" r={22} shadow="right" sw={5} />
            <circle cx={studX(1) - 60} cy={WTOP + 88} r={22} fill="#2f2a33" stroke={INK} strokeWidth={4} />
          </Alive>
        ) : null}
        {/* the nail gun walking down the stud, leaving to the right once the rest race in */}
        <g transform={`translate(${520 * gunOut} ${-80 * gunOut})`} opacity={1 - gunOut}>
          <Alive x={gx} y={gy} hit={stud}><NailGun x={gx + 6} y={gy} kick={kick} /></Alive>
        </g>
      </View>
    </Stage>
  );
};
export default Nails;
