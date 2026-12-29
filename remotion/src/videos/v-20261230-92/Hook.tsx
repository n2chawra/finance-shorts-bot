// Hook: "No pump in this house, yet water climbs upstairs."
// The upstairs bathroom at grey dawn: the shower blasting so hard its spray shoots past the curtain onto the floor, the
// tiles beside it rattling, a man in a robe grabbing the flapping curtain. "climbs" the rattling tiles peel back on the
// copper riser, water racing up it; "floors" the camera eases down the opened wall, the pipe shuddering.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { Bathroom, BathroomLight } from "../../flat/home/bathroom";
import { Actor } from "../../flat/home/acting";
import { FloorWater, Steam } from "../../flat/home/effects";
import { RX, Riser, ShowerJet, Surge, TILES, TilePeel, cam, tilesOpen } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const pu = m.at("pump", 4), sh = m.at("house", 30), cl = m.at("climbs", 60);
  const peel = m.lerp([cl - 4, cl + 34], [0, 1]);
  const rattle = (1 + 1.5 * m.lerp([sh, sh + 6], [0, 1])) * Math.sin(f * 2.2) * (1 - peel);
  const grab = m.lerp([pu, pu + 14], [0.2, 1]);
  const c = cam(m, [{ f: 0, z: 1.12, cx: 430, cy: 780 }, { f: cl - 14, z: 1.24, cx: 340, cy: 720 }], 30);
  const flap = 0.22 + 0.1 * Math.sin(f / 2.6) + 0.05 * Math.sin(f / 1.3) - 0.12 * grab;   // the spray beats the curtain out; his grab pulls it back
  const room = <Bathroom t={f} shower={0} curtain={flap} mirrorFog={0.7 + 0.3 * m.lerp([0, sh], [0, 1])} tub={0.05} />;
  return (
    <Stage p={p} bg="#cfd9dc">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        {room}
        <g transform={`translate(${rattle} 0)`}>
          <TilePeel k={peel} front={room} behind={<Riser t={f} flow={1} shudder={1} />} />
        </g>
        {/* "climbs": surges of water race up the opened riser into the shower head */}
        <g clipPath="url(#v92-tiles)" opacity={peel}>{[0, 1, 2, 3].map((i) => <Surge key={i} pts={[[RX, TILES.y + TILES.h], [RX, TILES.y - 20]]} k={((m.t - cl - 6 + i * 9) / 36) % 1.15} w={22} />)}</g>
        <FloorWater x={560} y={1330} rx={300} ry={80} k={m.lerp([0, sh + 20], [0.35, 0.9])} t={f} seed="v92-floor" />
        <Steam x={300} y={760} t={f} h={420} k={0.8} />
        <Alive x={540} y={1000} hit={pu}>
          <Actor x={540} y={1300} s={150} pose="reach" p={grab} t={f} dir={-1} face="shock" outfit="shirt" top="#e8e2d6" pants="#e8e2d6" hold="none" />
        </Alive>
        <BathroomLight night={0.55} dawn={0.8} moon={0.7} lamp={0.4} holes={[tilesOpen(peel)]} />
        <ShowerJet t={f} force={1} />
      </View>
    </Stage>
  );
};
export default Hook;
