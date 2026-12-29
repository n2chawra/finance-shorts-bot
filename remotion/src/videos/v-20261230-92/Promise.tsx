// Promise: "Something is shoving it up that pipe. From where? The other side of town."
// Close on the opened riser, bubbles racing up and the pipe shuddering; "pipe" the camera slides down it to the
// bathroom floor; "where" the floor and the kitchen ceiling below open and the camera drops into the kitchen at dawn,
// the same pipe running down its wall, a woman at the stove; "town" the kitchen window shows the roofs of the town.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, INK, Stage, View, motion } from "../../flat/kit";
import { Bathroom, BathroomLight } from "../../flat/home/bathroom";
import { K, Kitchen, KitchenLight } from "../../flat/home/kitchen";
import { TownHill } from "../../flat/home/tower";
import { Actor } from "../../flat/home/acting";
import { Steam } from "../../flat/home/effects";
import { RX, Riser, ShowerJet, Surge, TILES, TilePeel, cam, tilesOpen } from "./props";

const KY = 1920;   // the kitchen hangs one frame below the bathroom
const Promise_: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const sv = m.at("shoving", 3), pi = m.at("pipe", 24), wh = m.at("where", 44), to = m.at("town", 70);
  const open = m.lerp([wh - 4, wh + 22], [0, 1]);
  const c = cam(m, [{ f: 0, z: 1.25, cx: 300, cy: 680 }, { f: pi, z: 1.25, cx: 330, cy: 1150 }, { f: wh, z: 1.0, cx: 420, cy: KY + 640 }, { f: to, z: 1.0, cx: 500, cy: KY + 560 }], 34);
  const room = <Bathroom t={f} shower={0} curtain={0.2} mirrorFog={1} tub={0.05} />;
  return (
    <Stage p={p} bg="#2b2630">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        {/* the kitchen below */}
        <g transform={`translate(0 ${KY})`}>
          <Kitchen t={f} dawn={0.8} snow={0} />
          <defs><clipPath id="v92-kwin"><rect x={K.win.x + 8} y={K.win.y + 8} width={K.win.w - 16} height={K.win.h - 16} /></clipPath></defs>
          <g clipPath="url(#v92-kwin)" opacity={m.lerp([to - 16, to + 4], [0, 1])}>
            <g transform={`translate(${K.win.x + K.win.w * 0.55 - 800 * 0.36} ${K.win.y + 150 - 440 * 0.36}) scale(0.36)`}><TownHill t={f} dawn={1} lights={m.lerp([to - 10, to + 20], [0.2, 0.9])} /></g>
          </g>
          <line x1={K.win.x + K.win.w / 2} y1={K.win.y} x2={K.win.x + K.win.w / 2} y2={K.win.y + K.win.h} stroke={INK} strokeWidth={10} />
          <Steam x={830} y={700} t={f} h={240} k={0.6} />
          <Actor x={860} y={1290} s={150} pose="stand" t={f} dir={-1} hold="mug" top="#b65c6a" pants="#3d4a6b" hair="bun" />
          <KitchenLight night={0.35} dawn={0.9} lamp={0.6} />
        </g>
        {/* the bathroom above, and the slot cut down through its floor and the kitchen ceiling */}
        {room}
        <TilePeel k={1} front={room} behind={<Riser t={f} flow={1} shudder={1} />} />
        <BathroomLight night={0.5} dawn={0.8} moon={0.7} lamp={0.4} holes={[tilesOpen(1)]} />
        <g opacity={open}>
          <rect x={RX - 90} y={900} width={180} height={KY + 260 - 900} fill="#3a3238" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 4 }, (_, i) => <rect key={i} x={RX - 90} y={KY - 140 + i * 40} width={180} height={26} fill="#c99e62" stroke={INK} strokeWidth={3} />)}
          <rect x={RX - 90} y={KY - 20} width={180} height={40} fill="#e8e1d2" stroke={INK} strokeWidth={4} />
        </g>
        <defs><clipPath id="v92-slot"><rect x={RX - 84} y={900} width={168} height={KY + 800 - 900} /></clipPath></defs>
        <g opacity={open} clipPath="url(#v92-slot)"><Riser t={f} flow={1} shudder={0.6} y0={900} y1={KY + 800} /></g>
        {/* "shoving": surges race up the riser, from the kitchen below to the head */}
        {(() => { const surges = [0, 1, 2, 3, 4].map((i) => <Surge key={i} pts={[[RX, KY + 700], [RX, TILES.y - 20]]} k={((m.t - sv + i * 12) / 60) % 1.15} w={24} />);
          return <g data-probe="skip" opacity={m.lerp([sv - 4, sv + 6], [0, 1])}>
            <g clipPath="url(#v92-tiles)">{surges}</g>
            <g clipPath="url(#v92-slot)" opacity={open}>{surges}</g>
          </g>; })()}
        <Alive x={RX} y={600} hit={sv}><ShowerJet t={f} force={1} /></Alive>
      </View>
    </Stage>
  );
};
export default Promise_;
