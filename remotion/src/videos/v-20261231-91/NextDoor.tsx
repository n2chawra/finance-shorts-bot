// NextDoor: "But next door, the driveway was poured with no lines at all,"
// The house next door in the morning, a woman already wheeling her trash bin behind her out of the garage: "driveway" its long
// smooth slab with the car on it; "poured" the camera follows her slowly down it toward the street; "no" a band of
// light runs down the whole driveway and finds not one line, only where our cut walk crosses its foot.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { FrontWalk, StreetLight, W } from "../../flat/home/street";
import { Actor } from "../../flat/home/acting";
import { Bin, Car, cam, lp } from "./props";

const NextDoor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dr = m.at("driveway", 30), po = m.at("poured", 52), no = m.at("no", 74);
  const walk = lp(m, [0, m.end], [0, 1]);
  const wy = 720 + 250 * walk, wx = 640 - 20 * walk;
  const sweep = lp(m, [no - 6, no + 26], [0, 1]);
  const sy = 700 + 640 * sweep;
  const c = cam(m, [{ f: 0, z: 1.12, cx: 800, cy: 880 }, { f: po - 6, z: 1.12, cx: 760, cy: 1040 }], 44);
  const clip = `M${W.drive.map(([x, y]) => `${x},${y}`).join(" L")} Z`;
  return (
    <Stage p={p} bg="#cfe6f6">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <FrontWalk t={f} house="garage" over={(
          <g>
            <defs><clipPath id="nd-drive"><path d={clip} /></clipPath></defs>
            {sweep > 0.01 && sweep < 0.99 ? <g clipPath="url(#nd-drive)"><rect x={500} y={sy - 50} width={700} height={100} fill="#ffffff" opacity={0.4 * Math.sin(Math.PI * sweep)} /></g> : null}
            <Alive x={820} y={960} hit={dr} idle={0}><Car x={820} y={960} s={0.74} color="#4f86c6" /></Alive>
            <Bin x={wx - 96} y={wy - 4} tilt={-24} jolt={0.15 * Math.abs(Math.sin(f / 4))} />
            <Actor x={wx} y={wy} s={110} pose="walk" t={f} top="#c0587a" pants="#3a3f4a" face="neutral" />
          </g>
        )} />
        <StreetLight dawn={0.4} />
      </View>
    </Stage>
  );
};
export default NextDoor;
