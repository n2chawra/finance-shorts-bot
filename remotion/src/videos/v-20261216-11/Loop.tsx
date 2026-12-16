// "So which is the better match: the chicken, or the"
// Pulled out over the Atlantic: two score cards with a "?" flip up over the hen (in Europe) and the crocodile (in the
// Caribbean) on "better", the hen runs west across the ocean as the camera follows on "chicken", and on the last "the"
// the picture cuts back to the hook's close Caribbean, the crocodile filling the frame as on frame 0.
import React, { useContext } from "react";
import type { SceneProps } from "../../scenes/kit";
import { Flash, INK, Stage, View, motion } from "../../flat/kit";
import { Cutout } from "../../flat/shapes";
import { MapCtx, WorldMap } from "../../flat/map";
import { Alive } from "../../flat/life";
import { CARIB, CROC, CROC_GREEN, CrocBack, CrocFront, DayMap, Leg, Parts } from "./props";

const SMALL = 230;

const Card: React.FC<{ x: number; y: number; k: number; hit?: number }> = ({ x, y, k, hit }) => (
  <Alive x={x} y={y} k={k} hit={hit} idle={0.5} seed={`card${x}`}>
    <rect x={x - 70} y={y - 80} width={140} height={160} rx={18} fill="#fff6e0" stroke={INK} strokeWidth={7} transform={`rotate(${(1 - Math.min(1, k)) * 90} ${x} ${y})`} />
    <text x={x} y={y + 4} fontFamily="Poppins" fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central" fill="#e0302a">?</text>
  </Alive>
);

const Atlantic: React.FC<{ m: ReturnType<typeof motion> }> = ({ m }) => {
  const map = useContext(MapCtx);
  const bt = m.at("better", 6), ch = m.at("chicken", 26);
  const eu = map?.proj([14.8, 46.1]) ?? [800, 600];
  const cu = map?.proj([-79, 21.6]) ?? [200, 900];
  const last = m.at("the", m.end - 10);
  const run = m.lerp([ch - 4, last], [0, 0.8], (x) => x * x * (3 - 2 * x));
  const hx = eu[0] + (cu[0] - eu[0]) * run, hy = eu[1] + (cu[1] - eu[1]) * run - Math.sin(Math.PI * run) * 140 + Math.abs(Math.sin(m.t / 2.5)) * -12;
  return (
    <g>
      <Parts x={cu[0]} y={cu[1]}><CrocBack size={SMALL} paddle={m.t / 3} /></Parts>
      <Cutout name="Cuba" x={cu[0]} y={cu[1]} size={SMALL} k={1} fill={CROC_GREEN} idle={0.5} />
      <Parts x={cu[0]} y={cu[1]}><CrocFront size={SMALL} jaw={0.3 + 0.7 * Math.max(0, Math.sin(Math.max(0, m.t - ch) / 4))} look={[1, -1]} /></Parts>
      {run > 0 ? [1, 2, 3].map((i) => {
        const r = Math.max(0, run - i * 0.06);
        const px = eu[0] + (cu[0] - eu[0]) * r, py = eu[1] + (cu[1] - eu[1]) * r - Math.sin(Math.PI * r) * 140 + 40;
        return <circle key={i} cx={px} cy={py} r={10 + i * 5} fill="#ffffff" opacity={0.55 - i * 0.13} />;
      }) : null}
      <g transform={`rotate(${run > 0 ? -8 : 0} ${hx} ${hy})`}>
        <Parts x={hx} y={hy}>{[-1, 1].map((i) => <Leg key={i} x={i * 30} y={56} len={66} swing={Math.sin(m.t / 2.5 + (i > 0 ? Math.PI : 0)) * 34} color="#f2b233" />)}</Parts>
        <Cutout name="Slovenia" x={hx} y={hy} size={220} k={1} fill="#ffffff" flag="Slovenia" idle={0} />
      </g>
      <Card x={eu[0] + 10} y={eu[1] - 170} k={m.pop(bt)} hit={ch} />
      <Card x={cu[0]} y={cu[1] - 190} k={m.pop(bt + 6)} />
    </g>
  );
};

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ch = m.at("chicken", 26), last = m.at("the", m.end - 10);
  if (m.t >= last) {
    // back to the hook's first frame: the crocodile close on the Caribbean
    const k = m.lerp([last, last + 8], [0.96, 1.06]);
    return (
      <Stage p={p} bg="#7fc3df">
        <View zoom={k} cx={620} cy={860}>
          <DayMap center={CARIB.center} scale={CARIB.scale} hide={["Cuba"]}>
            <Parts x={CROC.x} y={CROC.y}><CrocBack size={CROC.size} paddle={m.t / 4} /></Parts>
            <Cutout name="Cuba" x={CROC.x} y={CROC.y} size={CROC.size} k={1} fill={CROC_GREEN} idle={0} />
            <Parts x={CROC.x} y={CROC.y}><CrocFront size={CROC.size} jaw={0.35} /></Parts>
          </DayMap>
        </View>
        <Flash k={1 - m.lerp([last, last + 6], [0, 1])} />
      </Stage>
    );
  }
  return (
    <Stage p={p} bg="#7fc3df">
      <View zoom={m.lerp([ch - 4, ch + 16], [1.15, 1.0])} cx={m.lerp([ch - 4, last], [700, 430])} cy={m.lerp([ch - 4, last], [760, 860])}>
        <WorldMap w={1080} h={1920} kind="flat" center={[-35, 32]} scale={620} political={0.55} land="#efe3c4" sea="#7fc3df" border="#5b5140" hide={["Cuba", "Slovenia"]}>
          <Atlantic m={m} />
        </WorldMap>
      </View>
    </Stage>
  );
};
export default Loop;
