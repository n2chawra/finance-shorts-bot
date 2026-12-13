// Hook: "NASA's Perseverance reached Mars dangling on ropes under a rocket."
// Frame 0: the whole sky crane over the red ground (medium on "hero"): the rocket pack hovering, thrusters firing, the
// rover swinging on three ropes, dust blowing below. "NASA's": its name writes on; "rover": the rover's name;
// "dangling": it swings wider; "ropes" (close): the three ropes light; "hovering": the plumes flare and the dust blows
// out; "rocket" (medium): back on the whole crane holding still in mid-air.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, DustBlast, Focus, Label3D, MARS_SKY, MarsGround, Stage3D, TECH } from "../../three/index";
import { camKeys, Crane, k01, pulse, RecTag, STAGE_Y } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const nasa = m.at("nasa", 2);
  const rover = m.at("perseverance", 14);
  const dangling = m.at("landed", 30);
  const ropes = m.at("ropes", 50);
  const rocket = m.at("rocket", 70);
  const hovering = rocket;
  const sway = 0.35 + 0.45 * k01(f, dangling, 14) - 0.3 * k01(f, rocket, 20);
  const flare = 1.8 + 1.0 * k01(f, hovering, 8) - 0.5 * k01(f, rocket, 16);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={MARS_SKY} floor={false} bloom={0.55} dof={0.3} blur={1} light={1} threshold={0.95} fog={{ color: "#c99272", near: 30, far: 160 }} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1321-hook" />
        <Focus at={[0, 3.6, 0]} range={6} />
        <directionalLight position={[8, 12, 5]} intensity={1.6} color="#ffe6c8" castShadow />
        <MarsGround seed="jezero" blown={k01(f, hovering, 20)} />
        <DustBlast k={0.55 + 0.45 * k01(f, hovering, 10)} t={f} reach={6 + 3 * k01(f, hovering, 14)} seed="hk" />
        <Crane f={f} hit={[nasa, rocket]} roverHit={[rover, dangling]} sway={sway} plume={flare} fire={1} ropeLit={pulse(f, ropes + 6, 16)} stageLit={pulse(f, nasa + 6, 14)} roverLit={pulse(f, rover + 6, 14)} />
        <Label3D at={[0.9, STAGE_Y - 0.2, 0.6]} offset={[0.9, -1.1, 0.5]} text="NASA" start={nasa} end={ropes} px={58} color={TECH.white} />
        <Label3D at={[0.6, 2.4, 0.4]} offset={[0.8, -0.2, 0.6]} text="Perseverance" start={rover} end={rocket + 20} px={56} color={TECH.cyan} />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
