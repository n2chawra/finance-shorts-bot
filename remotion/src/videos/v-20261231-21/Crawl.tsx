// Crawl: "Yet all {fact1} tons of Bagger Two-Eighty-Eight shuffle forward at {fact5} miles an hour, slower than you walk."
// Ground level beside the crawlers. "yet": the whole weight bears down, the crawler pads pressing into the soil, dust
// puffing out round them. "tons": a weight plate on the crawler frame shows the figure (params.fig.tons). "shuffle": close
// on the huge track plates rolling a little way forward over their rollers. "miles": a speed sign beside the track shows
// the figure (params.fig.speed). "walk": wide: a worker in a hard hat strolls past and pulls ahead of the machine, soil
// streaking by on the belt overhead.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, FigLabel3D, Focus, paintedMetal, steel, TECH, type CamAnchor, type V3, type WordCam } from "../../three/index";
import { BAG, Bagger, SoilBurst, Worker3D } from "../../three/Bagger";
import { anc, camKeys, k01, MineStage, OMEGA, pulse, W } from "./props";

type Fig = { tons?: string; speed?: string };
const C: V3 = [17, 2, 6];
const G = BAG.groups[0]!;
const SIGN: V3 = [6, 0, 13];
const A: Record<string, CamAnchor> = {
  // a low 3/4 view of the front crawler group: its four tracks, the octagonal body bearing down on them
  tracks: anc([4, 6, 2], C, [0.75, 0.3, 1], 5.2),
  // the front of one track: its sprocket, the plates rolling over it, the frame bearing down
  plates: anc([G[0] + 6, 1.8, 4.5], C, [1, 0.32, 0.75], 3.4),
  // side on: the worker strolling past the crawler, both in frame
  walker: anc([12, 3.5, 8], C, [0.2, 0.12, 1], 1.6),
};
/** 0.4 mph is about 0.18 m a second: 0.006 m a frame. */
const CRAWL_V = 0.006;
/** Two size changes at most: the substructure, the track's front on "shuffle", then wide with the walker on "slower". */
const CAMS: WordCam[] = [
  { sec: 0, size: "medium", on: "tracks" },
  { at: "shuffle", size: "close", on: "plates" },
  { at: "slower", size: "wide", on: "walker" },
];

const Crawl: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = ((p.beat.params as { fig?: Fig }).fig ?? {}) as Fig;
  const yet = m.at("yet", 2);
  const all = m.at("all", 6);
  const tons = m.at("tons", 16);
  const bagger = m.at("bagger", 30);
  const shuffle = m.at("shuffle", 50);
  const fwd = m.at("forward", 60);
  const miles = m.at("miles", 74);
  const walk = m.at("walk", 104);
  const slower = m.at("slower", 96);
  const forward = Math.max(0, f - shuffle) * CRAWL_V;
  const walkerX = 2 + f * 0.047;
  return (
    <MineStage f={f} c={C} shadow={4} ground={0.3 * f}
      world={<>
        <Camera3D keys={camKeys(p, A, 34, 30, CAMS)} seed="v3121-crawl" drift={0.004} />
        <Focus at={f < slower ? W([G[0] + 3, 1.5, 4.5], C) : W([walkerX, 1, 11], C)} range={f < slower ? 2.5 : 3} />
        {fig.tons && <FigLabel3D fig={fig.tons} caption="tons" at={W([G[0] - 2 + forward, 7.4, G[2] + 4], C)} start={tons} end={miles} count={20} px={110} color={TECH.amber} />}
        {fig.speed && <FigLabel3D fig={fig.speed} caption="miles an hour" at={W([SIGN[0], 4.6, SIGN[2]], C)} start={miles} count={12} px={104} color={TECH.amber} />}
      </>}>
      <Bagger hit={[shuffle]} f={f} position={[forward, 0, 0]} roll={forward} wheel={0.2 + f * OMEGA} t={f} stream={1} travel={0.17 * f} tracksLit={0.6 * pulse(f, yet, 14) + 0.4 * pulse(f, shuffle, 12)} />
      {f >= shuffle && <SoilBurst at={[G[0] + 6.6 + forward, 0.4, G[2] + 4.2]} t={f - shuffle} n={18} size={0.4} dir={[0.9, 0.5, 0.3]} seed={58} spread={0.5} />}
      {f >= all && TRACK_FEET.map((q, i) => <SoilBurst key={i} at={[q[0] + forward, 0.3, q[2]]} t={f - all} n={10} size={0.35} dir={[i % 2 ? 0.8 : -0.8, 0.5, 0.6]} seed={50 + i} spread={0.6} />)}
      {/* the speed sign on its post beside the track */}
      <group position={[SIGN[0], SIGN[1] - 4.2 * (1 - k01(f, fwd, 12, Easing.out(Easing.back(1.6)))), SIGN[2]]}>
        <mesh position={[0, 1.6, 0]} material={steel("#8a8e94")} castShadow><cylinderGeometry args={[0.08, 0.08, 3.2, 10]} /></mesh>
        <mesh position={[0, 3.6, 0]} material={paintedMetal("#2b2f36")} castShadow receiveShadow><BevelGeometry args={[2.6, 1.3, 0.1]} /></mesh>
      </group>
      <Worker3D position={[walkerX, 0, 11]} rotation-y={Math.PI / 2} walk={f * 0.28} vest hat="hard" turn={0.45 * k01(f, bagger, 10) - 0.7 * k01(f, walk, 12)} />
    </MineStage>
  );
};
const TRACK_FEET: V3[] = [[G[0] - 6, 0, G[2] + 4.2], [G[0] + 6, 0, G[2] + 4.2], [G[0] + 6.5, 0, G[2] - 4.2]];
export default Crawl;
