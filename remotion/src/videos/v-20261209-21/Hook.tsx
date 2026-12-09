// Hook: "At dusk, a CCTV camera drops its filter."
// The camera on the brick wall at sunset (medium). "night": the warm light drains to blue; "security": the shell turns
// see-through; "pulls": the filter carriage slides off the sensor; "filter" (close inside): its label; "sensor": the
// chip lights; "why": the ring of lights glows faint red.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BrickWall, Camera3D, Label3D, SecurityCamera, Stage3D, TECH } from "../../three/index";
import { camKeys, FILTER, k01, SENSOR, sky, SKY } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const night = m.at("dusk", 4);
  const sec = m.at("cctv", 14);
  const pulls = m.at("drops", 24);
  const filt = m.at("filter", 36);
  const sens = filt + 6;
  const why = sens + 12;
  const dusk = k01(f, night, 40);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={sky(SKY.sunset, SKY.dusk, dusk)} floor={false} light={1 - 0.45 * dusk} bloom={1} dof={0} blur={1} shadowBox={6}
        >
        <Camera3D keys={camKeys(p, m.at)} seed="v0921-hook" />
        <directionalLight position={[3, 2, 8]} intensity={2.2 * (1 - dusk)} color="#ffa860" />
        <BrickWall warm={1 - dusk} />
        <SecurityCamera f={f} hit={[pulls, sens]} ghost={k01(f, sec, 12)} filter={k01(f, pulls, 14)} filterLit={f >= filt ? 0.6 : 0} sensorLit={f >= sens ? 0.8 : 0} leds={0.45 * k01(f, why, 10)} />
        <Label3D at={FILTER} offset={[0.35, 0.45, 0.25]} text="filter" start={filt} px={60} color={TECH.cyan} />
        <Label3D at={SENSOR} offset={[0.3, -0.45, 0.2]} text="sensor" start={sens} px={60} color={TECH.violet} />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
