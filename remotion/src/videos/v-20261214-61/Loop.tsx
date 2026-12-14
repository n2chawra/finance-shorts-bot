// "वही गंगा, दोनों की ज़रूरत। आपकी राय? कमेंट में बताइए।" The camera eases back from the bank to the hook's first frame at
// the barrage: the Ganga surges on "वही गंगा", both arms stream on "दोनों" with their sides' tags, both pulse together on
// "ज़रूरत", a comment bubble drops by the gauge on "राय", and on "कमेंट" the tags and streams leave, the arms draw back up
// to the barrage and the gauge falls to its first level: the hook's first frame again.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Block, INK, STROKE, Stage, Txt, View, motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { ArmFlow, ArmTag, BD_C, Barrage, F, FARAKKA, FEEDER, GANGA, Gauge, HOOK0, IN_C, MapView, OnMap, PADMA, River, lerpFrame } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const va = m.at("vahi", 9), dn = m.at("dono", 31), zr = m.at("zaroorat", 44), ra = m.at("raay", 76), cm = m.at("comment", 84);
  const frame = lerpFrame(F.close, HOOK0, m.lerp([0, va + 40], [0, 1]));
  const pulse = m.pulse(zr + 4, 14);
  const settle = m.lerp([cm, m.end - 6], [0, 1]);
  const arms = (8 * m.lerp([dn, dn + 10], [0, 1]) + 8 * pulse) * (1 - settle);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + m.wave(80, 0.008)}>
        <MapView frame={frame} flagK={1} lift={0.15 + 0.3 * pulse}>
          <River via={GANGA} w={20 + 10 * m.pulse(va + 6, 14)} t={m.t} flow={1.4} />
          <River via={PADMA} k={1 - 0.88 * settle} w={20 + arms} color={BD_C} t={m.t} />
          <River via={FEEDER} k={1 - 0.88 * settle} w={20 + arms} color={IN_C} t={m.t} />
          <OnMap at={FARAKKA}>{(x, y) => <Alive x={x} y={y} hit={va}><Barrage x={x} y={y} t={m.t} s={1.1} /></Alive>}</OnMap>
          <ArmFlow from={[88.0, 24.62]} to={[88.27, 23.95]} k={m.pop(dn, 12)} width={48} color={IN_C} hit={zr} out={cm} />
          <ArmFlow from={[88.1, 24.64]} to={[88.85, 24.3]} k={m.pop(dn + 4, 12)} width={48} color={BD_C} hit={zr} out={cm} />
          <ArmTag at={[89.15, 24.08]} dy={-90} k={m.pop(dn + 6, 10)} hit={zr} out={cm + 4} text="बांग्लादेश" bg={BD_C} fg="#ffffff" />
          <ArmTag at={[88.3, 23.45]} dx={-40} k={m.pop(dn + 10, 10)} hit={zr} out={cm + 4} text="भारत" bg={IN_C} fg="#ffffff" />
        </MapView>
      </View>
      <Alive x={850} y={400} k={m.pop(va + 6, 12)} hit={zr}>
        <Gauge x={850} y={110} k={1} s={0.78} level={0.55 - 0.25 * settle} t={m.t} />
      </Alive>
      <Alive x={250} y={470} k={m.pop(ra, 10)} hit={cm} out={m.end - 8} ring="#ffffff" ringR={50}>
        <Block x={70} y={330} w={380} h={140} r={40} fill="#ffffff" sw={STROKE} shadow={false} />
        <path d="M 160 468 L 140 520 L 210 468 Z" fill="#ffffff" stroke={INK} strokeWidth={STROKE} />
        <Txt x={260} y={402} size={60} fill={INK} weight={900}>आपकी राय?</Txt>
      </Alive>
    </Stage>
  );
};

export default Loop;
