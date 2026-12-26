// Climb: "दुनिया का आठवाँ सबसे बड़ा देश नीचे से चढ़ता है, और ये बस आधा मुक़ाबला है," A ribbon unrolls across
// Argentina on "दुनिया" and stamps on "आठवाँ"; on "नीचे" Argentina dips onto the sea off Kanyakumari (its pin bouncing,
// a ring where its shadow lands); on "चढ़ता" it climbs north over Kanyakumari as the camera comes in on the cape and the
// land tube starts to rise; "पहला: ज़मीन" pops over the land tube on "और", and on "आधा" a second, empty people tube
// drops in beside it with its question mark. A thick arrow runs up Argentina's middle on "चढ़ता", pointing north.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { FlowArrow, Ring, Stamp } from "../../flat/life";
import { MapPin } from "../../flat/map";
import { Argentina, F, IndiaView, KANYA, LAT, Meter, OnMap, Rim, TUBE, Tag, lerpFrame } from "./props";

const Climb: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const du = m.at("c0", 9), aa = m.at("c1", 26), ni = m.at("c4", 74), ch = m.at("c2", 87), aur = m.at("c5", 114), ad = m.at("c3", 142);
  const up = m.lerp([ch - 4, ch + 40], [0, 1]) * 0.8 + 0.2 * m.lerp([ch + 40, m.end], [0, 1]);
  const dip = m.lerp([ni - 4, ni + 6], [0, 1]) * (1 - m.lerp([ch - 4, ch + 6], [0, 1]));
  const lat = 0.7 + 0.5 * Math.sin(m.t / 12) * (1 - m.lerp([ni - 6, ni], [0, 1])) - 0.8 * dip + (9 - 0.7) * up;
  const frame = lerpFrame(F.india, F.cape, m.lerp([ch - 6, ch + 24], [0, 1]));
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.03 + m.wave(70, 0.01) + 0.03 * m.pulse(aa + 2, 8)}>
        <IndiaView frame={frame} t={m.t}>
          <Rim k={1} o={0.55} />
          <Argentina lat={lat} lift={0.9 - 0.7 * dip + 0.25 * m.pulse(ch + 6, 12)} hit={aa + 2} />
          <MapPin at={KANYA} k={m.pop(ni - 8, 10)} hit={ni + 2} />
          <OnMap at={KANYA}>{(x, y) => (
            <g>
              <Ring x={x} y={y + 30} r={70} ry={34} k={m.lerp([ni, ni + 3], [0, 1]) * (1 - m.lerp([ni + 8, ni + 20], [0, 1]))} color="#ffffff" width={8} glow={false} />
              <Tag x={x - 200} y={Math.min(y - 60, 1180)} k={m.pop(ni - 4, 10)} text="कन्याकुमारी" size={50} />
            </g>
          )}</OnMap>
        </IndiaView>
        <FlowArrow from={[500, 1340]} to={[500, 880]} k={m.lerp([ch - 2, ch + 10], [0, 1])} width={46} color="#ffd84a" hit={ch + 10} out={aur} />
        <Stamp x={330} y={1330 - 120 * m.lerp([ch - 4, ch + 16], [0, 1])} text="दुनिया में आठवाँ" size={60} color="#1f3b57" bg="#ffffff" rot={-6} k={m.pop(du, 12)} hit={aa + 2} out={ch + 14} />
        <Meter id="land" x={TUBE.land} k={1} level={0.16 * up} t={m.t} label="ज़मीन" q={1 - m.lerp([ch, ch + 10], [0, 1])} hit={ch + 2} />
        <Tag x={TUBE.land - 20} y={TUBE.y - TUBE.h - 165} k={m.pop(aur, 10)} text="पहला: ज़मीन" bg="#ffffff" size={46} />
        <Meter id="people" x={TUBE.people} k={m.pop(ad - 6, 13)} level={0} t={m.t} label="लोग" color="#f2a33a" q={1} hit={ad + 6} />
      </View>
    </Stage>
  );
};
export default Climb;
