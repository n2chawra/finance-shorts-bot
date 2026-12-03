// "Then how big is Greenland, really? Drag it down to the equator, and watch it shrink to its real {gl} square
// kilometres." On Mercator's map with its grid, Greenland lifts with its flag on its name; a hand grabs it on "Drag"
// and slides it down the globe, its huge home outline left dashed; it shrinks band by band as it crosses the parallels
// (flat/map.tsx Slide redraws it at every latitude), lands on Africa's equator at its true size on "shrink", and a tag
// with its true area pins to it on "real" as the camera pushes in.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, Tag, View, motion } from "../../flat/kit";
import { Graticule, MapLabel, Slide, useAt } from "../../flat/map";
import { AF_MID, GL_C, GL_FILL, GeoMap, Hand, SEA, WORLD, africa, between } from "./props";

type Params = { fig?: { gl?: string } };

const Grab: React.FC<{ k: number; grip: number; show: number; ll: [number, number] }> = ({ k, grip, show, ll }) => {
  const xy = useAt()(ll);
  return xy && show > 0 ? <Hand x={xy[0]} y={xy[1]} grip={grip} k={show} /> : null;
};

const Drag: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const gl = (p.beat.params as Params).fig?.gl ?? "";
  const gr = m.at("greenland", 6), rl = m.at("really", 18), dn = m.at("down", 40), km = m.at("kilometres", 110), dr = m.at("drag", 34), eq = m.at("equator", 46), wa = m.at("watch", 62), sh = m.at("shrink", 76), re = m.at("real", 90);
  const k = m.lerp([dr + 4, sh + 4], [0, 1]);
  const cam = between(WORLD, { center: [16, 6], scale: 520 }, m.lerp([re - 6, re + 18], [0, 1]));
  const here: [number, number] = [GL_C[0] + (AF_MID[0] - GL_C[0]) * k, GL_C[1] + (AF_MID[1] - GL_C[1]) * k];
  return (
    <Stage p={p} bg={SEA} vignette={0.35}>
      <View zoom={1.0 + m.wave(80, 0.008)} cy={960}>
        <GeoMap cam={cam} colors={{ ...africa(0.75), Greenland: { fill: "#c9d3d8", k: 1 } }}>
          <Graticule step={10} k={0.7} stretch={0.5} equator={m.lerp([eq, eq + 10], [0, 1])} />
          <Slide name="Greenland" to={AF_MID} k={k} fill={GL_FILL} flag="Greenland" ghost={m.lerp([dr, dr + 10], [0, 1])} opacity={0.92}
            label={m.t >= gr ? "GREENLAND" : undefined} labelSize={m.t > sh ? 56 : 60} />
          <Grab k={k} ll={here} grip={m.lerp([dr, dr + 6], [0, 1])} show={Math.min(m.lerp([dr - 6, dr], [0, 1]), m.lerp([sh + 6, sh + 16], [1, 0]))} />
          {m.t >= rl && m.t < dr + 6 ? <MapLabel at={[-20, 78]} text="?" size={110} k={m.pop(rl)} fill="#ffd84a" /> : null}
          <DownArrow k={m.lerp([dn, dn + 14], [0, 1]) * m.lerp([sh, sh + 10], [1, 0])} />
          {m.t >= km ? <StampAt text="TRUE SIZE" k={m.pop(km)} /> : null}
          <MapLabel at={[-40, 86]} text="BEFORE" size={44} k={m.pop(dr + 10)} fill="#ffffff" />
          {m.t >= re ? <GlTag text={gl} k={m.pop(re)} /> : null}
        </GeoMap>
      </View>
    </Stage>
  );
};

const GlTag: React.FC<{ text: string; k: number }> = ({ text, k }) => {
  const xy = useAt()([AF_MID[0], AF_MID[1] + 13]);
  return xy ? <Tag x={xy[0] - 210} y={xy[1] - 130} w={420} h={100} text={`${text} KM²`} size={58} k={k} /> : null;
};
const DownArrow: React.FC<{ k: number }> = ({ k }) => {
  const at = useAt();
  const a = at([-10, 66]), b = at([-10, 6]);
  if (!a || !b || k <= 0) return null;
  const y = a[1] + (b[1] - a[1]) * Math.min(1, k);
  return (
    <g opacity={Math.min(1, k * 2)}>
      <line x1={a[0]} y1={a[1]} x2={a[0]} y2={y} stroke="#ffd84a" strokeWidth={14} strokeDasharray="34 18" strokeLinecap="round" />
      <path d={`M ${a[0] - 34} ${y - 30} L ${a[0]} ${y + 14} L ${a[0] + 34} ${y - 30} Z`} fill="#ffd84a" stroke="#1d1a2b" strokeWidth={4} />
    </g>
  );
};
const StampAt: React.FC<{ text: string; k: number }> = ({ text, k }) => {
  const xy = useAt()([AF_MID[0], AF_MID[1] - 12]);
  return xy ? <Tag x={xy[0] - 180} y={xy[1] - 40} w={360} h={90} text={text} size={56} bg="#7dd67a" rot={-7} k={k} /> : null;
};
export default Drag;
