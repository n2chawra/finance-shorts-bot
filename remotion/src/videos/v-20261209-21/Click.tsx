// Click: "First, the camera slides the filter out of the way. That's the click."
// Inside the camera at night (close). "first"/"camera": the shell turns see-through; "slides": the carriage starts
// along its rail; "filter": the clear glass slides in; "way": the filter reaches the end, labelled; "click" (extreme
// on the sensor): the carriage snaps home, a ring pops.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BrickWall, Camera3D, camWorld, ClickRing, Label3D, SCAM, SecurityCamera, Stage3D, TECH } from "../../three/index";
import { camKeys, FILTER, k01, SKY } from "./props";

const Click: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const first = m.at("first", 2);
  const cam = m.at("camera", 12);
  const slides = m.at("slides", 26);
  const filt = m.at("filter", 36);
  const way = m.at("way", 52);
  const click = m.at("click", 80);
  const slide = 0.6 * k01(f, slides, Math.max(8, way - slides)) + 0.4 * k01(f, way, Math.max(6, click - way - 2));
  const jolt = -0.02 * m.pulse(click + 2, 5);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY.night} floor={false} light={0.7} bloom={1.1} dof={0} blur={1} shadowBox={4} >
        <Camera3D keys={camKeys(p, m.at)} seed="v0921-click" />
        <BrickWall warm={0} />
        <SecurityCamera f={f} hit={[click]} ghost={0.3 + 0.7 * k01(f, Math.min(first, cam), 12)} filter={slide} jolt={jolt} filterLit={0.4} sensorLit={0.3} />
        <Label3D at={camWorld([0, 0.12 - SCAM.slide * slide, SCAM.filterZ])} offset={[-0.2, 0.45, 0.25]} text="filter" start={slides} end={click} px={58} color={TECH.cyan} />
        <Label3D at={camWorld([0, -0.1, SCAM.filterZ])} offset={[0.3, -0.4, 0.25]} text="clear glass" start={filt} px={58} color={TECH.white} />
        <ClickRing f={f} at={click} position={FILTER} r={0.2} color={TECH.amber} />
        <Label3D at={camWorld([0.12, 0.15, SCAM.filterZ])} offset={[0.3, 0.35, 0.2]} text="click!" start={click} px={64} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Click;
