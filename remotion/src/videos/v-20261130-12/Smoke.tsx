// "In {fact1}, a fishing crew saw black smoke rising from the sea right here." A fishing boat rocks on the open sea
// south of the Westman Islands with the year on its bow sign; the crew stand and point; a black cloud bursts out of the
// sea and climbs; a pin drops on the spot.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel, MapPin } from "../../flat/map";
import { Boat, Foam, Map, On, SURTSEY, Scenery, Sign, Smoke, Waves, mix, type Frame } from "./props";

type Params = { fig?: { year?: string } };
const A: Frame = { center: [-20.45, 63.40], scale: 45000 };
const B: Frame = { center: [-20.5, 63.36], scale: 55000 };

const SmokeBeat: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const fi = m.at("fishing", 4), cr = m.at("crew", 14), bl = m.at("black", 26), sm = m.at("smoke", 34), he = m.at("here", 54);
  const f = mix(A, B, m.lerp([sm - 4, sm + 16], [0, 1]) - m.lerp([he, he + 16], [0, 0.4]));
  return (
    <Stage p={p} bg="#5f9fae" vignette={0.35}>
      <View zoom={1.03 + m.wave(70, 0.008)}>
        <Map f={f}>
          <Scenery t={m.t} label={0} />
          <On at={SURTSEY} draw={(x, y) => (
            <g>
              <Waves x={x - 40} y={y + 60} t={m.t} n={6} />
              <Foam x={x} y={y} r={60} t={m.t} k={m.lerp([bl, bl + 8], [0, 1])} />
              <Smoke x={x} y={y} s={190} k={m.lerp([bl, sm + 30], [0.15, 1]) * (m.t >= bl ? 1 : 0)} t={m.t} />
              <Boat x={x + 300} y={y + 200} s={300} t={m.t} crew={m.pop(cr, 12)} />
            </g>
          )} />
          <MapPin at={SURTSEY} k={m.pop(he, 12)} color="#e8453c" r={34} />
          <MapLabel at={[-20.27, 63.47]} text="WESTMAN ISLANDS" size={48} k={1 - m.lerp([sm, sm + 10], [0, 1])} />
        </Map>
      </View>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><Sign x={640} y={470} label="YEAR" value={year} k={m.pop(fi, 12)} w={340} /></svg>
    </Stage>
  );
};
export default SmokeBeat;
