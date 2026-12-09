// "इसके एक तरफ़ नेपाल, दूसरी तरफ़ बांग्लादेश, और ऊपर भूटान।" The corridor with its neighbours: Nepal fills with its flag on
// "नेपाल", the camera slides on "दूसरी", Bangladesh fills on "बांग्लादेश", the camera lifts on "ऊपर", Bhutan on "भूटान".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Neighbour } from "../../flat/india";
import { AT, F, MapView, NE, Strip, lerpFrame, mainland, northeast } from "./props";

const Padosi: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const np = m.at("nepal", 2), du = m.at("dusri", 12), bd = m.at("bangla", 20), up = m.at("upar", 30), bt = m.at("bhutan", 38);
  const a = lerpFrame(F.corridor, { center: [F.corridor.center[0] + 0.25, F.corridor.center[1] - 0.25], scale: F.corridor.scale }, m.lerp([du, du + 16], [0, 1]));
  const frame = lerpFrame(a, F.neighbours, m.lerp([up, up + 18], [0, 1]));
  const states = { ...mainland(1), ...northeast(Object.fromEntries(NE.map((n) => [n, 1]))) };
  const fk = (w: number) => m.lerp([w, w + 12], [0, 1]);
  return (
    <Stage p={p} bg="#14324a" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.01) + 0.03 * m.pulse(bt + 2, 6)}>
        <MapView frame={frame} states={states} dim={0.5}>
          <Neighbour name="Nepal" fill="#cdbb9e" flag="Nepal" flagK={fk(np)} lift={fk(np) * 0.6} />
          <Neighbour name="Bangladesh" fill="#cdbb9e" flag="Bangladesh" flagK={fk(bd)} lift={fk(bd) * 0.6} />
          <Neighbour name="Bhutan" fill="#cdbb9e" flag="Bhutan" flagK={fk(bt)} lift={fk(bt) * 0.6} />
          <Strip k={1} glow={0.3} t={m.t} />
          <MapLabel at={[87.9, 26.95]} text="नेपाल" size={58} k={m.pop(np + 4, 10)} hit={np} />
          <MapLabel at={[89.0, 25.75]} text="बांग्लादेश" size={58} k={m.pop(bd + 4, 10)} hit={bd} />
          <MapLabel at={AT.bhutan} text="भूटान" size={58} k={m.pop(bt + 4, 10)} hit={bt} />
        </MapView>
      </View>
    </Stage>
  );
};

export default Padosi;
