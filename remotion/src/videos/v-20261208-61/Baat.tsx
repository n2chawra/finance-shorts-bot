// "भारत बरसों बात करता रहा, पर बात नहीं बनी।" All of India: a Delhi pin drops on "भारत"; letters fly from Delhi to Goa
// on "बरसों" and "बात"; a नहीं stamp lands on them at Goa on "नहीं"; they bounce back toward Delhi on "बनी".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Stamp } from "../../flat/life";
import { MapLabel, MapPin, useAt } from "../../flat/map";
import { type StateFx } from "../../flat/india";
import { AT, F, GOA, Letter, MapView, OnMap, Pole, TEAL, freeStates, lerpFrame } from "./props";

const Fly: React.FC<{ go: number; back: number }> = ({ go, back }) => {
  const at = useAt();
  const a = at(AT.delhi), b = at(AT.goa);
  if (!a || !b || go <= 0) return null;
  const u = Math.min(1, go) * (1 - back);
  const cx = (a[0] + b[0]) / 2 - 260, cy = (a[1] + b[1]) / 2;
  const x = (1 - u) ** 2 * a[0] + 2 * (1 - u) * u * cx + u * u * b[0];
  const y = (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * cy + u * u * b[1];
  return <Letter x={x} y={y - 40} rot={-20 + 40 * u + back * 180} s={0.9} />;
};

const Baat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const bh = m.at("bharat", 2), br = m.at("barson", 10), bt = m.at("baat", 20), nh = m.at("nahi", 40), bn = m.at("bani", 50);
  const frame = lerpFrame(F.india, F.region, m.lerp([nh - 4, nh + 18], [0, 0.35]));
  const states: Record<string, StateFx> = { ...freeStates(1), [GOA]: { fill: TEAL, lift: 0.8 } };
  const back = m.lerp([bn, bn + 22], [0, 0.85]);
  return (
    <Stage p={p} bg="#12304a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <MapPin at={AT.delhi} k={m.pop(bh, 11)} color="#e8453c" r={26} hit={bh + 4} />
          <MapLabel at={[AT.delhi[0], AT.delhi[1] + 1.6]} text="दिल्ली" size={52} k={m.pop(bh + 4, 11)} />
          <OnMap at={AT.pole}>{(x, y) => <Pole x={x} y={y} t={m.t} s={0.5} flags={[{ name: "Portugal", h: 1 }]} />}</OnMap>
          <Fly go={m.lerp([br, nh], [0, 1])} back={back} />
          <Fly go={m.lerp([bt, nh + 6], [0, 1])} back={m.lerp([bn + 4, bn + 26], [0, 0.85])} />
          <OnMap at={AT.goa}>{(x, y) => <Stamp x={Math.min(x + 140, 800)} y={y - 120} text="नहीं" size={60} k={m.pop(nh, 10)} hit={bn} out={m.end - 4} />}</OnMap>
        </MapView>
      </View>
    </Stage>
  );
};

export default Baat;
