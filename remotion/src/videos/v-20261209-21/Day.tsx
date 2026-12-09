// Day: "By day, that filter blocks infrared, light we can't see, so colours look right."
// Inside the camera (close). "day": the filter slides back over the sensor; "blocks": red, green and blue rays run in
// through the lens and the filter; "infrared": a dark red ray hits the filter and bounces off; "light": its label;
// "colours" (close on the sensor): the rays land and the chip glows; "right": the true colour label.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BrickWall, Camera3D, camWorld, GlowLine, Label3D, SCAM, SecurityCamera, Stage3D, TECH, type V3 } from "../../three/index";
import { camKeys, k01, SENSOR, SKY } from "./props";

const ray = (x: number, y: number): V3[] => [camWorld([x * 4, y * 4, 1.9]), camWorld([x * 2, y * 2, 1.2]), camWorld([x, y, SCAM.front]), camWorld([x * 0.6, y * 0.6, SCAM.filterZ]), camWorld([x * 0.4, y * 0.4, SCAM.sensorZ + 0.01])];

const Day: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const day = m.at("day", 4);
  const blocks = m.at("blocks", 20);
  const ir = m.at("infrared", 36);
  const light = m.at("light", 48);
  const col = m.at("colours", 70);
  const right = m.at("right", 88);
  const irPts: V3[] = [camWorld([0.2, 0.1, 1.9]), camWorld([0.1, 0.05, 1.2]), camWorld([0.04, 0.02, SCAM.front]), camWorld([0.02, 0.01, SCAM.filterZ + 0.02]), camWorld([0.08, 0.14, 0.4]), camWorld([0.16, 0.3, 0.75])];
  const flow = f * 0.02;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY.studio} floor={false} bloom={1.1} dof={0} blur={1} shadowBox={4} >
        <Camera3D keys={camKeys(p, m.at)} seed="v0921-day" />
        <BrickWall warm={0.6} />
        <SecurityCamera f={f} hit={[day, ir, col]} ghost={1} filter={1 - k01(f, day, 12)} filterLit={f >= ir ? 0.5 : 0.2} sensorLit={f >= col ? 0.9 : 0.15} />
        <GlowLine points={ray(-0.04, 0.02)} color="#ff4646" width={5} k={k01(f, blocks, 16)} dashed flow={flow} />
        <GlowLine points={ray(0, -0.03)} color="#46ff78" width={5} k={k01(f, blocks + 4, 16)} dashed flow={flow} />
        <GlowLine points={ray(0.04, 0.03)} color="#4f7bff" width={5} k={k01(f, blocks + 8, 16)} dashed flow={flow} />
        <GlowLine points={irPts} color="#8a0f1c" width={7} k={k01(f, ir, 18)} dashed flow={flow} />
        <Label3D at={camWorld([0.16, 0.3, 0.75])} offset={[0.25, 0.3, 0.2]} text="infrared" sub="invisible to us" start={light} px={58} color="#ff6a78" />
        <Label3D at={SENSOR} offset={[0.25, -0.35, 0.2]} text="true colour" start={right} px={58} color={TECH.lime} />
      </Stage3D>
    </Freeze>
  );
};
export default Day;
