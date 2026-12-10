// The owner's home set for v-20261210-72: a table by a sunny window, the phone beside the car keys.
import React from "react";
import { Freeze } from "remotion";
import { DayStage } from "../../three/daylight/stage";
import { HomeTable } from "../../three/daylight/expressway";

export const Home: React.FC<{ f: number; msg: number; buzz: number; children?: React.ReactNode }> = ({ f, msg, buzz, children }) => (
  <Freeze frame={f}>
    <DayStage sun={[-6, 9, -4]} fog={{ near: 6, far: 30 }} fogColor="#efe6d8" shadowBox={2} shadowAt={[0, 0.75, 0]}>
      <HomeTable msg={msg} buzz={buzz} t={f} title="e-CHALLAN" body="OVERSPEED" />
      {children}
    </DayStage>
  </Freeze>
);

export default {};
