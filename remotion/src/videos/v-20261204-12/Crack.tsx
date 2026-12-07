// "Then, about {ago} million years ago, it cracked, and the Atlantic opened like a zipper." The counter ticks forward to
// the figure; a red crack zigzags down between the Americas and Africa; water seeps in; the Americas slide west to
// today's places and a zipper pull runs down the new ocean.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Ball, Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { ATL, At, Counter, PlateMap, RED, SEA, between, mix } from "./props";

type Params = { fig?: { ago?: string } };
const CRACK: [number, number][] = [[-22, 62], [-28, 48], [-24, 38], [-32, 26], [-26, 14], [-30, 2], [-22, -10], [-26, -24], [-20, -38]];

const Crack: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ago = (p.beat.params as Params).fig?.ago ?? "";
  const mi = m.at("million", 24), it = m.at("it", 44), th = m.at("then", 2), ab = m.at("about", 10), lk = m.at("like", 84), ag = m.at("ago", 36), cr = m.at("cracked", 50), at = m.at("atlantic", 62), op = m.at("opened", 72), zi = m.at("zipper", 88);
  const crack = m.lerp([cr, cr + 14], [0, 1]);
  const past = m.lerp([op, zi + 14], [1, 0]);
  const zip = m.lerp([zi, m.end], [0, 1]);
  return (
    <Stage p={p} bg={"#2f6f85"} vignette={0.4}>
      <View zoom={1.0 + m.wave(80, 0.01)} cy={960 + Math.sin(m.t * 2) * 6 * m.pulse(it + 6, 10)}>
        <PlateMap cam={between({ center: [-14, 10], scale: 520 }, ATL, m.lerp([op, zi + 10], [0, 1]))} s={{ past }}>
          {crack > 0 && past > 0.2 ? (
            <g opacity={Math.min(1, past * 1.5)}>
              {CRACK.slice(0, Math.max(2, Math.ceil(CRACK.length * crack))).map((c, i, a) => i === 0 ? null : (
                <At key={i} ll={a[i - 1]!}>{(x1, y1) => <At ll={c}>{(x2, y2) => <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={m.t > at ? "#4aa3d8" : RED} strokeWidth={(m.t > at ? 22 : 12) + 6 * m.pulse(lk + 4, 8)} strokeLinecap="round" />}</At>}</At>
              ))}
            </g>
          ) : null}
          <MapLabel at={[-35, 20]} text="ATLANTIC" size={56} k={m.pop(op + 6)} />
          {zip > 0 ? <At ll={[-30, mix(55, -30, zip)]}>{(x, y) => <g><rect x={x - 24} y={y - 50} width={48} height={70} rx={10} fill="#c9c9c9" stroke="#1d1a2b" strokeWidth={5} /><Ball x={x} y={y + 34} r={16} fill="#9a9a9a" /></g>}</At> : null}
        </PlateMap>
      </View>
      <Counter value={ago} label="MILLION YEARS AGO" k={0.6 + 0.4 * m.lerp([ab, ag], [0, 1]) - 0.12 * m.pulse(mi + 3, 6)} />
    </Stage>
  );
};
export default Crack;
