// Basement: "So follow it down past the kitchen, through the basement's water meter,"
// The pipe keeps dropping past the kitchen floor into the basement at dawn; "basement's" the bare bulb flicks on over
// the block walls; "meter" the camera closes on the water meter by the wall, its dial spinning as the water rushes in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { Basement as Room, BasementLight, M } from "../../flat/home/basement";
import { WATER } from "../../flat/home/pipe";
import { Surge, cam } from "./props";

const Basement: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dn = m.at("down", 4), ba = m.at("basement's", 34), me = m.at("meter", 46);
  const bulb = m.lerp([ba, ba + 4], [0, 1]) * (1 - 0.6 * Math.max(0, Math.sin((f - ba) * 1.3)) * m.lerp([ba, ba + 10], [1, 0]));   // flickers on
  // "follow it down": the camera starts up in the joists where the pipe comes through the kitchen floor, rides the pipe
  // down the wall, and on "meter" lands close on the meter and holds
  const c = cam(m, [{ f: 0, z: 1.3, cx: 800, cy: 420 }, { f: dn, z: 1.2, cx: 760, cy: 660 }, { f: me - 12, z: 1.3, cx: 840, cy: 860 }], 34);
  const spin = f * 0.35 * (1 + m.lerp([me, me + 10], [0, 1]));
  const R = M.meter;
  // water racing up the riser out of the meter, to the joists
  const dashes = Array.from({ length: 10 }, (_, i) => { const u = ((f * 12 + i * 70) % 700); return <rect key={i} x={M.riser - 6} y={R.y - 40 - u} width={12} height={36} rx={6} fill="#e8f6ff" opacity={0.95} />; });
  return (
    <Stage p={p} bg="#2a2830">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Room t={f} bulb={bulb} day={0.35} snow={0} sump={0.15} />
        <g data-probe="skip">
          <rect x={M.riser - 11} y={R.y - 700} width={22} height={700} fill={WATER} opacity={0.75} />
          {dashes}
          {[0, 1, 2].map((i) => <Surge key={i} pts={[[M.riser, R.y - 40], [M.riser, R.y - 760]]} k={((f + i * 16) / 48) % 1.15} w={24} />)}
        </g>
        {/* the meter on the main: a brass body between two nuts, a round register with a sweep hand and the red
            low-flow star spinning as the water goes through */}
        <Alive x={R.x} y={R.y} hit={me}>
          <g transform={`translate(${R.x} ${R.y}) scale(${1.5 + 0.5 * m.lerp([me - 6, me + 10], [0, 1])}) translate(${-R.x} ${-R.y})`}>
          <rect x={R.x - 62} y={R.y - 22} width={124} height={44} rx={10} fill="#b98a4a" stroke={INK} strokeWidth={5} />
          {[-70, 70].map((dx) => <rect key={dx} x={R.x + dx - 10} y={R.y - 28} width={20} height={56} rx={4} fill="#8a6a3a" stroke={INK} strokeWidth={4} />)}
          <rect x={R.x - 40} y={R.y - 92} width={80} height={74} rx={14} fill="#a77a3c" stroke={INK} strokeWidth={5} />
          <circle cx={R.x} cy={R.y - 56} r={32} fill="#fbf7ee" stroke={INK} strokeWidth={4} />
          {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <line key={i} x1={R.x + 25 * Math.cos(a)} y1={R.y - 56 + 25 * Math.sin(a)} x2={R.x + 30 * Math.cos(a)} y2={R.y - 56 + 30 * Math.sin(a)} stroke={INK} strokeWidth={2} />; })}
          <line x1={R.x} y1={R.y - 56} x2={R.x + 24 * Math.cos(spin)} y2={R.y - 56 + 24 * Math.sin(spin)} stroke="#e0352b" strokeWidth={4} strokeLinecap="round" />
          <g transform={`translate(${R.x - 12} ${R.y - 46}) rotate(${(f * 22) % 360})`}>
            <path d="M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2 Z" fill="#e0352b" stroke={INK} strokeWidth={1.5} />
          </g>
          <circle cx={R.x} cy={R.y - 56} r={4} fill={INK} />
          </g>
        </Alive>
        <BasementLight night={0.75} lamp={bulb} window={0.6} dawn={0.6} />
      </View>
    </Stage>
  );
};
export default Basement;
