// Hook: "गंगा का कितना पानी बांग्लादेश, कितना भारत?" Frame 0: the Farakka barrage on the Ganga, the river reaching the
// fork, both arms only begun, the gauge board waiting top right. Gates lift and the Ganga surges on "गंगा", the gauge's
// water rises on "कितना", the camera eases east as the Padma runs into Bangladesh (its land lifts) on "बांग्लादेश", then back
// as the feeder runs south to India's side on "भारत"; each arm gets its "?" tag on its word.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { ArmTag, BD_C, Barrage, FARAKKA, FEEDER, GANGA, Gauge, IN_C, MapView, OnMap, PADMA, River, HOOK0, lerpFrame, type Frame } from "./props";

const EAST: Frame = { center: [88.75, 24.15], scale: 17500 };
const SOUTH: Frame = { center: [88.35, 23.75], scale: 15500 };

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const ga = m.at("ganga", 13), ki = m.at("kitna", 30), bd = m.at("bangladesh", 52), bh = m.at("bharat", 89);
  const toEast = m.lerp([bd - 6, bd + 22], [0, 1]), toSouth = m.lerp([bh - 6, bh + 22], [0, 1]);
  const frame = lerpFrame(lerpFrame(HOOK0, EAST, toEast), SOUTH, toSouth);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <MapView frame={frame} flagK={1} lift={0.15 + 0.5 * m.pulse(bd + 8, 14)}>
          <River via={GANGA} k={m.lerp([0, ga + 18], [0.9, 1])} w={20 + 10 * m.pulse(ga + 8, 14)} t={m.t} flow={1.4} />
          <River via={PADMA} k={m.lerp([bd - 4, bd + 26], [0.12, 1])} w={20} color={BD_C} t={m.t} />
          <River via={FEEDER} k={m.lerp([bh - 4, bh + 22], [0.12, 1])} w={20} color={IN_C} t={m.t} />
          <OnMap at={FARAKKA}>{(x, y) => (
            <Alive x={x} y={y} hit={ga}><Barrage x={x} y={y} open={m.lerp([ga, ga + 14], [0.15, 1])} t={m.t} s={1.1} /></Alive>
          )}</OnMap>
          <ArmTag at={[89.15, 24.08]} dy={-90} k={m.pop(bd + 6, 10)} hit={bh + 14} text="बांग्लादेश ?" bg={BD_C} fg="#ffffff" />
          <ArmTag at={[88.3, 23.45]} dx={-40} k={m.pop(bh + 4, 10)} hit={bh + 14} text="भारत ?" bg={IN_C} fg="#ffffff" />
        </MapView>
      </View>
      <Alive x={850} y={400} hit={ki}>
        <Gauge x={850} y={110} k={1} s={0.78} level={0.3 + 0.25 * m.lerp([ki, ki + 20], [0, 1])} t={m.t} />
      </Alive>
    </Stage>
  );
};

export default Hook;
