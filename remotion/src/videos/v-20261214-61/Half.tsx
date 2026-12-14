// "पानी {fact3} क्यूसेक या उससे कम हो, तो आधा भारत का, आधा बांग्लादेश का।" Close on the gauge board beside the barrage: the
// water rises on "पानी", the low mark's figure lands on "क्यूसेक", the level dips under it on "कम" and the mark flashes; the
// camera eases back to the fork on "आधा" as the gates open, India's half streams down the feeder on "भारत" and
// Bangladesh's equal half down the Padma on the second "आधा", each with its "आधा" tag; both pulse on "बांग्लादेश".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Stage, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { ArmFlow, ArmTag, BD_C, Barrage, F, FARAKKA, FEEDER, GANGA, Gauge, IN_C, MapView, OnMap, PADMA, River } from "./props";

type Params = { fig?: { low?: string } };

const Half: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const low = (p.beat.params as Params).fig?.low ?? "";
  const pa = m.at("paani", 9), cu = m.at("cusec", 43), ka = m.at("kam", 80), aa = m.at("aadha", 104), bh = m.at("bharat", 116), a2 = m.at("aadha2", 129), bd = m.at("bangladesh", 140);
  const level = m.lerp([pa, pa + 30], [0.22, 0.47]) - 0.08 * m.lerp([ka, ka + 14], [0, 1]);
  const back = m.lerp([aa - 20, aa + 50], [0, 1]);
  const both = m.pulse(bd + 6, 12);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.2 - 0.08 * back + m.wave(90, 0.006)} cx={400 + 120 * back} cy={600 + 200 * back}>
        <MapView frame={F.close} flagK={1}>
          <River via={GANGA} w={20} t={m.t} flow={0.8} />
          <River via={FEEDER} w={10 + 12 * m.lerp([bh - 4, bh + 12], [0, 1]) + 6 * both} color={IN_C} t={m.t} />
          <River via={PADMA} w={10 + 12 * m.lerp([a2 - 4, a2 + 12], [0, 1]) + 6 * both} color={BD_C} t={m.t} />
          <OnMap at={FARAKKA}>{(x, y) => <Alive x={x} y={y} hit={aa}><Barrage x={x} y={y} t={m.t} s={1.1} open={m.lerp([aa, aa + 12], [0.3, 1])} /></Alive>}</OnMap>
          <ArmFlow from={[88.0, 24.62]} to={[88.27, 23.95]} k={m.pop(bh, 12)} width={64} color={IN_C} hit={bd} />
          <ArmFlow from={[88.1, 24.64]} to={[88.85, 24.3]} k={m.pop(a2, 12)} width={64} color={BD_C} hit={bd} />
          <ArmTag at={[88.3, 23.62]} dx={-170} k={m.pop(bh + 4, 10)} hit={bd} text="भारत: आधा" bg={IN_C} fg="#ffffff" />
          <ArmTag at={[89.2, 24.55]} dy={-60} k={m.pop(a2 + 4, 10)} hit={bd} text="बांग्लादेश: आधा" bg={BD_C} fg="#ffffff" />
        </MapView>
        <Alive x={240} y={560} hit={ka}>
          <Gauge x={240} y={120} k={1} s={0.85} level={level} t={m.t} marks={[{ v: 0.45, text: low, k: m.pop(cu, 10), hot: m.pulse(ka + 4, 12) }]} />
        </Alive>
      </View>
    </Stage>
  );
};

export default Half;
