// Arm: "One arm rides up the side of the stack and stops at the right disk."
// The side of the stack along the arm's rail (medium on "rail"). "arm": the carriage lights at the foot of its rail;
// "rides": it climbs; "side": it passes disk after disk; "stops" (close on the carriage): it brakes; "right": that disk
// lights; "disk": the carriage settles level with it.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, Stage3D } from "../../three/index";
import { calmKeys, Drive, HOT, HY, k01, RecTag, ROOM } from "./props";

const Arm: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const arm = m.at("arm", 2);
  const rides = m.at("rides", 10);
  const stops = m.at("stops", 40);
  const right = m.at("right", 50);
  const disk = m.at("disk", 58);
  // climbs fast, brakes on "stops" with a small overshoot, settles on "disk"
  const climb = k01(f, rides, Math.max(10, stops - rides));
  const over = 0.012 * Math.sin(Math.max(0, f - stops) / 3) * (1 - k01(f, stops, 18)) * (f >= stops ? 1 : 0);
  const y = 0.02 + (HY - 0.02) * climb + over;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.6} dof={0.35} blur={1} light={1} threshold={0.94} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={calmKeys(p, m.at, undefined, 40)} seed="v1322-arm" drift={0.01} />
        <Focus at={[0.42, y, 0]} range={1} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[1.2, 1.0, 1.2]} intensity={5} color="#cfe3ff" />
        <Drive f={f} spin={f * 0.5} see={1} armY={y} armLit={0} hot={HOT} diskLit={0.5 + 0.5 * k01(f, right, 6)} hit={[arm, stops, disk]} />
      </Stage3D>
    </Freeze>
  );
};
export default Arm;
