// Build: "But the line stopped at the Rocky Mountains. Past them, both sides wanted the Oregon Country." The line's head
// halts against the Rockies with a STOP stamp, peaks rise along the range and take their snow, the camera pulls back
// west to the coast, Britain's and the US flag plant in the land beyond, and the Oregon Country hatches in with its name.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { FlagArt } from "../../flat/flags";
import { MapLabel } from "../../flat/map";
import { Stamp } from "../../flat/life";
import { TexturedTerritory } from "../../flat/texture";
import { LINE_1818, Line, Map, OREGON, On, Planted, ROCKIES, ROCKIES_LON, Ridge, SEA, US_NAME, mix, pair, usePath, type Frame } from "./props";

const EDGE: Frame = { center: [-111.5, 49.6], scale: 2000 };
const WESTF: Frame = { center: [-118.5, 48.6], scale: 1500 };

const Oregon: React.FC<{ at: number; hit: number }> = ({ at, hit }) => {
  const d = usePath(OREGON);
  return d ? <TexturedTerritory d={d} at={at} dur={22} color="#ffd84a" pattern="hatch" opacity={0.55} tint={0.22} hit={hit} /> : null;
};

const Rockies: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const sto = m.at("stopped", 8), ro = m.at("rocky", 18), mo = m.at("mountains", 26), pa = m.at("past", 44), bo = m.at("both", 56), or = m.at("oregon", 72);
  const f = mix(EDGE, WESTF, m.lerp([pa - 2, pa + 24], [0, 1]));
  const run = m.lerp([0, sto], [0.86, 1]);
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <Map f={f} colors={pair({ us: { k: 0.6 }, ca: { k: 0.6 } })}>
          <Oregon at={or - 4} hit={or + 14} />
          <Ridge via={ROCKIES} k={m.lerp([0, mo + 6], [0.35, 1])} s={f.scale > 2000 ? 44 : 30} snow={m.lerp([mo - 2, mo + 10], [0, 1])} />
          <Line via={[...LINE_1818]} k={run} width={13} glow={0.5 + 0.5 * m.pulse(sto, 12)} head />
          <On at={[ROCKIES_LON, 49]} draw={(x, y) => <Stamp x={Math.max(x + 40, 260)} y={y - 170} text="STOP" size={76} k={m.pop(sto)} hit={ro} out={pa + 6} />} />
          <MapLabel at={[-112.0, 51.9]} text="ROCKY MOUNTAINS" size={48} k={m.pop(mo)} out={pa + 4} />
          <On at={[-120.5, 45.4]} draw={(x, y) => <Planted x={x} y={y} k={m.pop(bo)} t={m.t}>{(fx, fy, w, h) => <FlagArt name={US_NAME} x={fx} y={fy} w={w} h={h} />}</Planted>} />
          <On at={[-122.3, 51.6]} draw={(x, y) => <Planted x={x} y={y} k={m.pop(bo + 6)} t={m.t}>{(fx, fy, w, h) => <FlagArt name="United Kingdom" x={fx} y={fy} w={w} h={h} />}</Planted>} />
          <MapLabel at={[-106, 51.6]} text="CANADA" size={54} out={pa} />
          <MapLabel at={[-106, 47.0]} text="USA" size={54} out={pa} />
          <MapLabel at={[-119.5, 48.6]} text="OREGON COUNTRY" size={54} k={m.pop(or)} hit={or + 10} />
        </Map>
      </View>
    </Stage>
  );
};
export default Rockies;
