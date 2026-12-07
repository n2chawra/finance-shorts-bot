// "नया शहर चंडीगढ़, ठीक दोनों की सरहद पर खड़ा था।" Close on Chandigarh: it traces round on "नया"; little city blocks rise
// inside it and its tag pops on "चंडीगढ़"; Punjab and Haryana pulse on "ठीक"; the border flashes bright on "सरहद" as the
// camera pushes in; the city lifts off the sheet between the two on "खड़ा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { CutLine, StateTag, StateUnion, type StateFx } from "../../flat/india";
import { AT, CH, CityCluster, F, HP, HP_C, HR, HR_C, MapView, OLD_C, OnMap, PB, lerpFrame } from "./props";


const Turn: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ny = m.at("naya", 2), cg = m.at("chandigarh", 8), th = m.at("theek", 22), sr = m.at("sarhad", 32), kh = m.at("khada", 42);
  const start = lerpFrame(F.pb, F.ch, 0.45);
  const frame = lerpFrame(lerpFrame(start, F.ch, m.lerp([0, 26], [0, 0.6])), F.ch, m.lerp([sr, sr + 20], [0, 1]));
  const pb = 0.15 + 0.4 * m.pulse(th + 4, 10), hr = 0.15 + 0.4 * m.pulse(th + 10, 10);
  const states: Record<string, StateFx> = { [PB]: { fill: OLD_C, lift: pb }, [HR]: { fill: HR_C, lift: hr }, [HP]: { fill: HP_C, lift: 0.1 } };
  const lift = m.lerp([kh, kh + 14], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(sr + 2, 7)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <StateUnion names={[CH]} fill="#f6efe0" lift={0.2 + 0.8 * lift} trace={m.lerp([ny, ny + 20], [0, 1])} />
          <CutLine state={HR} parent={PB} k={1} color={m.t >= sr ? "#ffd84a" : "#e8453c"} width={10 + 6 * m.pulse(sr + 6, 12)} />
          <OnMap at={AT[CH]!}>{(x, y) => <CityCluster x={x} y={y - 20 - 14 * lift} k={m.lerp([cg, cg + 24], [0, 1])} t={m.t} s={1.1} />}</OnMap>
          <StateTag state={CH} at={AT[CH]} k={m.pop(cg, 12)} size={60} dy={-330} />
          <StateTag state={PB} at={[76.3, 31.0]} k={m.pop(th + 2, 10)} size={56} dy={-20} bg={OLD_C} />
          <StateTag state={HR} at={[77.0, 30.35]} k={m.pop(th + 8, 10)} size={56} dy={60} bg={HR_C} />
        </MapView>
      </View>
    </Stage>
  );
};

export default Turn;
