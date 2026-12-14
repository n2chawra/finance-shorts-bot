// "पर पानी {fact4} क्यूसेक या उससे ज़्यादा हो तो? भारत लेता है {fact5}, बाकी सारा बांग्लादेश को।" Close on the gauge in flood:
// the river swells and the level climbs on "पानी", the upper mark's figure lands on "क्यूसेक", the water passes it with foam
// on "ज़्यादा" and surges on "तो"; the camera eases down to the fork on "भारत", India's fixed share streams down the feeder with
// its figure on "लेता"; on "बाकी" the Padma swells wide and a fat stream pours east, faster on "सारा", tagged on "बांग्लादेश".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { ArmFlow, ArmTag, BD_C, Barrage, F, FARAKKA, FEEDER, GANGA, Gauge, IN_C, MapView, OnMap, PADMA, River } from "./props";

type Params = { fig?: { mark?: string; india?: string } };

const High: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fg = (p.beat.params as Params).fig;
  const pa = m.at("paani", 16), cu = m.at("cusec", 56), up = m.at("upar", 86), to = m.at("to", 101), bh = m.at("bharat", 113), le = m.at("leta", 124), bk = m.at("baki", 170), sr = m.at("sara", 180), bd = m.at("bangladesh", 190);
  const level = m.lerp([pa, up + 12], [0.4, 0.82]) + 0.05 * m.pulse(to + 4, 16);
  const down = m.lerp([to - 10, le + 30], [0, 1]);
  const swell = m.lerp([bk - 2, bk + 18], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.2 - 0.08 * down + m.wave(90, 0.006)} cx={400 + 120 * down} cy={600 + 200 * down}>
        <MapView frame={F.close} flagK={1}>
          <River via={GANGA} w={20 + 12 * m.lerp([pa, up], [0, 1])} t={m.t} flow={1.4 + 0.8 * m.lerp([pa, up], [0, 1])} />
          <River via={FEEDER} w={16} color={IN_C} t={m.t} />
          <River via={PADMA} w={16 + 26 * swell} color={BD_C} t={m.t} flow={1.6 + 1.4 * m.pulse(sr + 4, 20)} />
          <OnMap at={FARAKKA}>{(x, y) => <Alive x={x} y={y} hit={le}><Barrage x={x} y={y} t={m.t} s={1.1} open={m.lerp([pa, up], [0.5, 1])} /></Alive>}</OnMap>
          <ArmFlow from={[88.0, 24.62]} to={[88.27, 23.95]} k={m.pop(le, 12)} width={40} color={IN_C} />
          <ArmFlow from={[88.1, 24.64]} to={[89.0, 24.22]} k={m.pop(bk, 12)} width={96} color={BD_C} hit={sr} speed={1.4 + 1.2 * m.lerp([sr, sr + 10], [0, 1])} />
          <ArmTag at={[88.3, 23.62]} dx={-170} k={m.pop(le + 4, 10)} text={`भारत: ${fg?.india ?? ""}`} bg={IN_C} fg="#ffffff" />
          <ArmTag at={[89.2, 24.55]} dy={-60} k={m.pop(bd, 10)} text="बांग्लादेश: बाकी सारा" bg={BD_C} fg="#ffffff" size={50} />
        </MapView>
        <Alive x={240} y={560} hit={up}>
          <Gauge x={240} y={120} k={1} s={0.85} level={level} t={m.t} marks={[{ v: 0.72, text: fg?.mark ?? "", k: m.pop(cu, 10), hot: m.pulse(up + 4, 14) }]} />
        </Alive>
      </View>
    </Stage>
  );
};

export default High;
