// Share: "Your uncle who has his tank pumped right after a storm picked the very day it can float."
// The uncle's farmhouse kitchen on a stormy afternoon, the lamp on: "uncle" an older man on the phone at the counter, the
// wall calendar beside him; "pumped" he rings tomorrow on the calendar in red; "storm" the camera goes to the window, rain
// streaming down the glass over the shining wet yard; "float" out there his tank's lid rocks in its puddle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { K, Kitchen, KitchenLight } from "../../flat/home/kitchen";
import { Actor, actorHand, actorHead } from "../../flat/home/acting";
import { Gush, SepticLid } from "../../flat/home/septic";
import { FloorWater } from "../../flat/home/effects";
import { Rain } from "../../flat/nature";
import { cam } from "./props";

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const un = m.at("uncle", 16), pu = m.at("pumped", 50), st = m.at("storm", 79), pk = m.at("picked", 90), dy = m.at("day", 110), fl = m.at("float", 123);
  const reach = m.lerp([pu - 10, pu + 4], [0.15, 1]) - 0.08 * m.pulse(dy + 3, 4);
  const ring = m.lerp([pu + 2, pu + 18], [0, 1]);
  const phone = m.lerp([un - 4, un + 8], [0, 1]) * m.lerp([pk - 2, pk + 4], [1, 0]);
  const down = m.lerp([pk - 2, pk + 8], [0, 1]);
  const streams = m.lerp([st - 6, st + 10], [0.3, 1]);
  const man = { x: 470, y: 1560, s: 230, pose: "reach" as const, p: reach, t: f, dir: -1 as const, face: "neutral" as const, top: "#7a5a3a", pants: "#3b4a6b", hair: "bald" as const, hairColor: "#d8d8d8" };
  const [cx, cy] = actorHand({ ...man, p: 1 });
  const [hx, hy] = actorHand(man);
  const [hdx, hdy] = actorHead(man);
  const w = K.win;
  // "storm" the camera goes to the window; "day" it pushes in through the glass onto the lid; "float" the lid heaves
  const c = cam(m, [{ f: 0, z: 1.1, cx: 420, cy: 960 }, { f: un, z: 1.12, cx: 400, cy: 940 }, { f: st, z: 1.12, cx: 540, cy: 620 }, { f: dy - 4, z: 1.3, cx: 540, cy: w.y + 250 }], 30);
  const heave = m.lerp([fl - 6, fl + 10], [0, 1]);
  // the calendar hangs where his hand reaches; its "tomorrow" box is under the hand
  const cal = { x: cx - 120, y: cy - 150, w: 200, h: 210 };
  return (
    <Stage p={p} bg="#6a5a4a">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <Kitchen t={f} dawn={1} snow={0} hours={4.2} />
        {/* the yard through the window: grey sky, the fence, the soaked lawn, the tank's lid in its puddle */}
        <defs><clipPath id="v31-win"><rect x={w.x} y={w.y} width={w.w} height={w.h} /></clipPath></defs>
        <g clipPath="url(#v31-win)">
          <rect x={w.x} y={w.y} width={w.w} height={w.h} fill="#9aa6b4" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={w.x + i * 52} y={w.y + 150} width={44} height={110} fill="#b08a5a" stroke={INK} strokeWidth={3} />)}
          <rect x={w.x} y={w.y + 250} width={w.w} height={w.h} fill="#4f8f43" />
          <FloorWater x={540} y={w.y + 340} rx={170} ry={40} k={1} t={f} seed="s-pud" color="#7f9fb4" />
          <Alive x={540} y={w.y + 335} hit={fl}>
            <g transform={`translate(0 ${-14 * heave})`}>
              <SepticLid x={540} y={w.y + 335} r={56} t={f} well={0.8} tilt={0.6 * heave} rock={m.lerp([dy - 4, fl + 6], [0.15, 1])} />
            </g>
          </Alive>
          <Gush x={540} y={w.y + 330 - 14 * heave} k={0.8 * heave} t={f} spread={110} drop={20} up={70} color="#8fa7a8" />
          <Rain x={w.x} y={w.y} w={w.w} h={w.h} t={f} k={0.9} seed={21} />
          {/* "storm": lightning over the yard */}
          {(() => { const b = Math.max(m.pulse(st + 2, 3), 0.7 * m.pulse(st + 9, 2)); return b > 0.01 ? <g data-probe="skip">
            <rect x={w.x} y={w.y} width={w.w} height={w.h} fill="#ffffff" opacity={0.55 * b} />
            <path d={`M${w.x + w.w * 0.7},${w.y} l-40,70 l30,6 l-50,80`} fill="none" stroke="#fffbe0" strokeWidth={8} strokeLinejoin="round" opacity={b} />
          </g> : null; })()}
          {/* rain streaming down the glass */}
          {Array.from({ length: 12 }, (_, i) => (
            <line key={i} x1={w.x + 20 + i * 38} y1={w.y} x2={w.x + 26 + i * 38} y2={w.y + w.h} stroke="#e6f6ff" strokeWidth={5} strokeLinecap="round"
              strokeDasharray={`${30 + (i % 3) * 14} ${60 + (i % 4) * 20}`} strokeDashoffset={-f * (6 + (i % 3) * 2)} opacity={0.75 * streams} data-probe="skip" />
          ))}
        </g>
        <line x1={w.x + w.w / 2} y1={w.y} x2={w.x + w.w / 2} y2={w.y + w.h} stroke="#f6f1e6" strokeWidth={18} />
        <line x1={w.x} y1={w.y + w.h * 0.5} x2={w.x + w.w} y2={w.y + w.h * 0.5} stroke="#f6f1e6" strokeWidth={18} />
        {/* the wall calendar: a farm photo, the month's grid, tomorrow ringed in red pen */}
        <Alive x={cx} y={cy} hit={dy}>
          <rect x={cal.x} y={cal.y} width={cal.w} height={cal.h} fill="#fbfaf2" stroke={INK} strokeWidth={5} />
          <rect x={cal.x + 10} y={cal.y + 10} width={cal.w - 20} height={64} fill="#7fb06a" stroke={INK} strokeWidth={3} />
          <path d={`M${cal.x + 10},${cal.y + 74} l50,-34 l40,22 l40,-30 l50,42 Z`} fill="#4f7a4a" />
          {Array.from({ length: 20 }, (_, i) => <rect key={i} x={cal.x + 12 + (i % 5) * 36} y={cal.y + 86 + Math.floor(i / 5) * 30} width={30} height={24} fill="none" stroke="#9aa0a8" strokeWidth={2} />)}
          <path d={`M${cx - 30},${cy} a32,24 0 1 1 64,0 a32,24 0 1 1 -64,0`} fill="none" stroke="#d23a2e" strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${ring} 1`} />
        </Alive>
        <Actor {...man} />
        {/* the phone at his ear */}
        <g opacity={phone} transform={`translate(${hdx + 0.18 * man.s} ${hdy + 0.05 * man.s}) rotate(14)`}>
          <rect x={-14} y={-46} width={28} height={92} rx={8} fill="#2b2f3b" stroke={INK} strokeWidth={4} />
          <ellipse cx={8} cy={10} rx={20} ry={24} fill="#e0ac84" stroke={INK} strokeWidth={4} />
        </g>
        {/* "picked": the phone set down on the counter */}
        <Alive x={700} y={K.counter} hit={pk} k={down}>
          <rect x={660} y={K.counter - 14} width={92} height={18} rx={6} fill="#2b2f3b" stroke={INK} strokeWidth={4} />
        </Alive>
        {/* the pen in his reaching hand */}
        <line x1={hx} y1={hy} x2={hx - 10} y2={hy - 44} stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <line x1={hx} y1={hy} x2={hx - 10} y2={hy - 44} stroke="#d23a2e" strokeWidth={6} strokeLinecap="round" />
        <KitchenLight night={0.35} lamp={1} dawn={0.4} holes={[`M${w.x},${w.y} h${w.w} v${w.h} h${-w.w} Z`]} />
      </View>
    </Stage>
  );
};
export default Share;
