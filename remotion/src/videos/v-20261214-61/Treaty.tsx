// "फरक्का पर गंगा का ये बँटवारा, {fact1} की एक संधि में लिखा है।" The same barrage, closer: a signpost "फरक्का बराज" drops on
// the bank on "फरक्का" as the camera pushes in, the Ganga surges into the gates on "गंगा", a gold split line draws down the
// fork between the two arms on "बँटवारा" and each arm gets its side's tag, the year flies down on "की", the treaty scroll
// drops on the bank and unrolls on "संधि", and its seal stamps the year on "लिखा".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, SourceLine, Stage, View, motion } from "../../flat/kit";
import { Alive, Sign } from "../../flat/life";
import { DateFlyIn } from "../../flat/studied";
import { ArmTag, BD_C, Barrage, F, FARAKKA, FEEDER, GANGA, GOLD, IN_C, MapView, OnMap, PADMA, River, HOOK0, Scroll, lerpFrame } from "./props";

type Params = { fig?: { year?: string } };

const Treaty: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const year = (p.beat.params as Params).fig?.year ?? "";
  const fk = m.at("farakka", 9), ga = m.at("ganga", 29), bt = m.at("batwara", 50), ki = m.at("ki", 103), sa = m.at("sandhi", 116), li = m.at("likha", 130);
  const frame = lerpFrame(HOOK0, F.close, m.lerp([fk - 6, fk + 30], [0, 1]));
  const split = m.lerp([bt - 2, bt + 16], [0, 1]);
  return (
    <Stage p={p} bg="#16354d" vignette={0.3}>
      <View zoom={1.02 + 0.03 * m.lerp([sa - 4, sa + 20], [0, 1]) + m.wave(90, 0.006)}>
        <MapView frame={frame} flagK={1}>
          <River via={GANGA} w={20 + 12 * m.pulse(ga + 6, 14)} t={m.t} flow={1.4 + m.pulse(ga + 6, 20)} />
          <River via={PADMA} w={20 + 8 * m.pulse(bt + 10, 12)} color={BD_C} t={m.t} />
          <River via={FEEDER} w={20 + 8 * m.pulse(bt + 10, 12)} color={IN_C} t={m.t} />
          <OnMap at={FARAKKA}>{(x, y) => (
            <g>
              <Alive x={x} y={y} hit={ga}><Barrage x={x} y={y} t={m.t} s={1.1} /></Alive>
              {split > 0 ? (
                <g data-probe="skip">
                  <path d={`M ${x + 30} ${y + 30} Q ${x + 110} ${y + 100} ${x + 240} ${y + 240}`} fill="none" stroke={GOLD} strokeWidth={34} opacity={0.3} pathLength={1} strokeDasharray={`${split} 1`} strokeLinecap="round" />
                  <path d={`M ${x + 30} ${y + 30} Q ${x + 110} ${y + 100} ${x + 240} ${y + 240}`} fill="none" stroke={INK} strokeWidth={16} pathLength={1} strokeDasharray={`${split} 1`} strokeLinecap="round" />
                  <path d={`M ${x + 30} ${y + 30} Q ${x + 110} ${y + 100} ${x + 240} ${y + 240}`} fill="none" stroke={GOLD} strokeWidth={9} pathLength={1} strokeDasharray={`${split} 1`} strokeLinecap="round" />
                </g>
              ) : null}
              <Sign x={x - 170} y={y + 330} text="फरक्का बराज" h={96} pole={150} k={m.pop(fk + 2, 10)} hit={ga} out={sa + 6} />
            </g>
          )}</OnMap>
          <ArmTag at={[88.95, 24.2]} dy={70} k={m.pop(bt + 8, 10)} out={ki - 4} text="बांग्लादेश" bg={BD_C} fg="#ffffff" />
          <ArmTag at={[88.3, 23.75]} dx={-150} k={m.pop(bt + 14, 10)} out={ki - 4} text="भारत" bg={IN_C} fg="#ffffff" />
        </MapView>
      </View>
      <Alive x={720} y={620} hit={li}>
        <Scroll x={720} y={250} k={m.pop(sa - 6, 10)} open={m.lerp([sa, sa + 18], [0, 1])} seal={m.pop(li, 8)} text={year} title="गंगा जल संधि" s={0.72} />
      </Alive>
      <DateFlyIn text={year} start={ki - 8} x={720} y={200} size={120} out={li} />
      <SourceLine p={p} />
    </Stage>
  );
};

export default Treaty;
