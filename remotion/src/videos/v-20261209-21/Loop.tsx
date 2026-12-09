// Loop: "At dawn, the filter clicks back, and the colours return, until the sun goes down again."
// The camera on the wall again (medium). "dawn": the sky brightens; "clicks": the filter snaps back over the sensor
// with a ring; "colours": the ring of lights goes out; "return": the wall warms; "sun" (orbit): the sky runs on to the
// sunset; "down": the shell closes back to white as in the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BrickWall, Camera3D, ClickRing, Label3D, SecurityCamera, Stage3D, TECH } from "../../three/index";
import { camKeys, FILTER, k01, sky, SKY } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dawn = m.at("dawn", 4);
  const clicks = m.at("clicks", 22);
  const col = m.at("colours", 40);
  const ret = m.at("return", 52);
  const sun = m.at("sun", 70);
  const down = m.at("down", 84);
  const morning = k01(f, dawn, 18);
  const toSunset = k01(f, sun, 20);
  const back = f < sun ? sky(SKY.night, { top: "#4f7fc9", bottom: "#f0c08a" }, morning) : sky({ top: "#4f7fc9", bottom: "#f0c08a" }, SKY.sunset, toSunset);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={back} floor={false} light={0.5 + 0.5 * morning} bloom={1} dof={0} blur={1} shadowBox={6} >
        <Camera3D keys={camKeys(p, m.at)} seed="v0921-loop" />
        <directionalLight position={[3, 2, 8]} intensity={2.2 * k01(f, ret, 14)} color="#ffa860" />
        <BrickWall warm={k01(f, ret, 16)} />
        <SecurityCamera f={f} hit={[clicks, down]} ghost={1 - k01(f, down, 10)} filter={1 - k01(f, clicks, 8)} leds={0.5 * (1 - k01(f, col, 8))} filterLit={f >= clicks && f < down ? 0.6 : 0} />
        <ClickRing f={f} at={clicks + 6} position={FILTER} r={0.2} color={TECH.amber} />
        <Label3D at={FILTER} offset={[0.35, 0.45, 0.25]} text="click" start={clicks + 4} end={sun} px={60} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
