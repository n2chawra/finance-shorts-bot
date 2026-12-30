// Wander: "and overnight a jagged crack wandered across it, under their car."
// Same driveway, closer: "overnight" it is night under the streetlight and a crack starts at the driveway's edge;
// "jagged" it zigzags on as the sky goes to morning and its far side lifts a lip; "wandered" the woman wheeling her bin
// out hits the lip, the bin jolts and she yanks it over; "car" the crack runs out of sight under the car.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Alive, Stage, View, motion } from "../../flat/kit";
import { FrontWalk, StreetLight } from "../../flat/home/street";
import { Actor } from "../../flat/home/acting";
import { Steam } from "../../flat/home/effects";
import { Bin, Car, Chips, cam, lp } from "./props";

const Wander: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ov = m.at("overnight", 14), ja = m.at("jagged", 29), wa = m.at("wandered", 58), ca = m.at("car", 101);
  const stray = lp(m, [0, ov, ja + 10, ca + 4], [0.08, 0.3, 0.7, 1]);
  const lift = m.lerp([ja, ja + 16], [0, 1]);
  const night = lp(m, [0, ov + 6, wa + 10], [1, 0.9, 0]);
  const catchK = lp(m, [wa - 4, wa + 4, wa + 18], [0, 1, 0]);
  const yank = m.lerp([wa, wa + 20], [0.2, 1]);
  const bx = lp(m, [0, wa - 4, wa + 20, m.end], [520, 600, 616, 622]), by = lp(m, [0, wa - 4, wa + 20, m.end], [1020, 1008, 994, 990]);
  const c = cam(m, [{ f: 0, z: 1.25, cx: 760, cy: 960 }, { f: ca - 10, z: 1.25, cx: 830, cy: 940 }], 30);
  return (
    <Stage p={p} bg="#cfe6f6">
      <View zoom={c.zoom} cx={c.cx} cy={c.cy}>
        <FrontWalk t={f} house="garage" stray={stray} lift={lift} strayFrom={[626, 1000] as [number, number]} strayTo={[900, 930] as [number, number]} over={(
          <g>
            <Car x={820} y={960} s={0.74} color="#4f86c6" />
            <Chips x={720} y={985} t={f} t0={ja} n={8} seed={7} />
            {f > ov - 10 ? (
              <g>
                <Alive x={bx} y={by} hit={wa} idle={0}><Bin x={bx} y={by} tilt={22} jolt={catchK} /></Alive>
                <Actor x={bx - 110 - 10 * yank} y={by + 6} s={112} pose="reach" p={0.25 + 0.3 * yank} t={f} top="#c0587a" pants="#3a3f4a" face="worried" />
              </g>
            ) : null}
          </g>
        )} />
        {ja < m.end ? <Steam x={720} y={985} t={Math.max(0, f - ja)} h={140} k={lp(m, [ja, ja + 6, ja + 40], [0, 0.7, 0])} color="#d8d2c4" /> : null}
        <StreetLight night={night} lamp={night} dawn={0.4 + 0.6 * (1 - night)} />
      </View>
    </Stage>
  );
};
export default Wander;
