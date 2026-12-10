// Ask: "So what does the pulling, high above the clouds?"
// The airliner cruising over the clouds (wide). "what": it slides across the frame; "pulling": the tank shows through
// the skin; "high" (medium on the tail): the camera rises to the tail; "above": clouds stream by; "clouds": the vent.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CloudSea, Focus, Label3D, LAV, Stage3D, TECH } from "../../three/index";
import { camKeys, k01, OutsidePlane, SKY } from "./props";

const Ask: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const what = m.at("what", 2);
  const pulling = m.at("pulling", 14);
  const above = m.at("above", 34);
  const clouds = m.at("clouds", 42);
  const x = -1.5 + 1.5 * k01(f, what, 24);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SKY} floor={false} bloom={1} dof={1} blur={1} light={0.75}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1022-ask" />
        <Focus at={[LAV.tank[0], 0, 0]} range={4} />
        <directionalLight position={[4, 8, 6]} intensity={1.3} color="#ffffff" />
        <CloudSea y={-4.5} t={f * (f >= above ? 3 : 1)} />
        <group position={[x, 0, 0]}>
          <OutsidePlane f={f} hit={[pulling, clouds]} see={0.7 * k01(f, pulling, 10)} fill={0.4} tankLit={f >= pulling ? 0.6 : 0} ventLit={f >= clouds ? 0.8 : 0} />
        </group>
        <Label3D at={[LAV.vent[0], LAV.vent[1], 0.3]} offset={[0.5, 0.7, 0.4]} text="vent" start={clouds + 2} px={58} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Ask;
