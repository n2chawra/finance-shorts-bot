// Skeleton: "behind the drywall, a skeleton of sticks holds up the roof."
// Same wall, close on the peeling sheet: "drywall" the sheet tips forward off the studs and slaps down on the floor in a
// puff of dust; "skeleton" the camera eases back to the whole cut-open house, roof to soil, the wall standing bare;
// "sticks" each stud lights in turn; "roof" the roof glows, its weight pressing down through the bedroom floor onto the
// top plate (an arrow), the studs flexing and the gauge stirring.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { FlowArrow, Glow, INK, Stage, View, motion, shade, Tag } from "../../flat/kit";
import { DRYWALL } from "../../flat/frame";
import { FY, Gauge, Room, STUD_GAP, WH, WTOP, WW, WX, Wall, cam } from "./props";

const Skeleton: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dry = m.at("drywall", 8), sk = m.at("skeleton", 26), st = m.at("sticks", 40), roof = m.at("roof", 66);
  // the sheet: still on until "drywall", then it tips forward about its foot and lands flat
  const fall = m.lerp([dry - 2, dry + 12], [0, 1], (x) => x * x);
  const ang = 90 * fall;                                     // degrees tipped toward us
  const sy = Math.cos((ang * Math.PI) / 180);
  const dust = m.pulse(dry + 13, 10);
  const c = cam(m, [{ f: 0, z: 1.26, cx: 560, cy: 760 }, { f: sk, z: 0.86, cx: 560, cy: 760 }], 40);
  const press = m.lerp([roof, roof + 14], [0, 1]);
  const flex = press * (4 + 2 * Math.sin(f / 3));
  return (
    <Stage p={p} bg="#e8eef2">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} load={press} />
        <g transform={`translate(0 ${flex * 0.6})`}>
          <Wall t={f} rack={18 + 4 * Math.sin(f / 9) + 12 * m.lerp([roof, roof + 16], [0, 1])} lit={f >= st ? m.lerp([st, st + 30], [0, 1]) : -1} />
        </g>
        {fall < 1 ? (
          <g transform={`translate(0 ${FY}) scale(1 ${Math.max(0.02, sy * 0.84)}) translate(0 ${-FY})`} opacity={1 - 0.3 * fall}>
            <rect x={WX - 8} y={FY - WH} width={WW + 16} height={WH} fill={fall > 0 ? shade(DRYWALL, -0.12 * fall) : DRYWALL} stroke={INK} strokeWidth={6} />
          </g>
        ) : <rect x={WX - 20} y={FY - 16} width={WW + 40} height={16} fill={shade(DRYWALL, -0.12)} stroke={INK} strokeWidth={5} />}
        {dust > 0 ? Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={WX + (i + 0.5) * (WW / 9)} cy={FY - 30 - 50 * (1 - dust)} r={26 + 30 * (1 - dust)} fill="#e9e1d2" opacity={0.7 * dust} />
        )) : null}
        {f >= st ? Array.from({ length: 7 }, (_, i) => {
          const on = st + i * 4;
          const k = m.pulse(on + 4, 8);
          return k > 0 ? <Glow key={i} x={WX + i * STUD_GAP + 12} y={FY - WH / 2} r={60} ry={360} color="#ffe27a" o={0.7 * k} /> : null;
        }) : null}
        {/* the roof's weight running down every stud to the floor plate and the footings */}
        {press > 0 ? (() => {
          const run = m.lerp([roof + 8, roof + 22], [0, 1]);
          return (
            <g>
              {Array.from({ length: 7 }, (_, i) => (
                <rect key={i} x={WX + i * STUD_GAP - 2} y={WTOP + 10} width={28} height={(WH - 20) * run} rx={6} fill="#ff6a4a" opacity={0.5 + 0.15 * Math.sin(f / 3 + i)} />
              ))}
              {run >= 1 ? [WX + 15, WX + WW - 15].map((x, i) => <circle key={i} cx={x} cy={FY + 150} r={50 + 8 * Math.sin(f / 4)} fill="#ff6a4a" opacity={0.35} />) : null}
            </g>
          );
        })() : null}
        <FlowArrow from={[672, 120]} to={[672, WTOP - 70]} k={m.lerp([roof, roof + 12], [0, 1])} color="#e23b34" width={44} hit={roof + 10} />
        <Gauge k={0.34 + 0.16 * m.lerp([roof, roof + 16], [0, 1]) + flex / 120} />
        <Tag x={WX + WW / 2 - 70} y={WTOP + 70} w={140} h={140} text="?" size={110} k={1} hit={sk} bg="#ffd23a" />
      </View>
    </Stage>
  );
};
export default Skeleton;
