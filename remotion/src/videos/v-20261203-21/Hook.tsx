// Hook: "This elevator's rope snapped. Why didn't it fall?" (an 1850s brick hoist shaft)
// Frame 0: an open-frame car riding up a glass shaft at night on its one rope (medium). "rope": the rope glows taut;
// "snapped": it parts with a flash, the upper end whips away; "why" (wide): the camera pulls back over the shaft as
// the car lurches down; "car": it drops past a lit doorway; "fall" (close): it stops dead, sparks at the rail.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, ELEV, glow, Label3D, Stage3D, TECH } from "../../three/index";
import { NIGHT, Rig, Sparks, k01, pawlY } from "./props";

/** where the car is on frame f (it rides up, then falls after the snap and catches at "fall") */
export function hookCarY(f: number, snap: number, fall: number) {
  const ride = 3.2 + 0.02 * Math.min(f, snap);
  if (f < snap) return ride;
  const drop = 0.9 * k01(f, snap + 3, Math.max(6, fall - snap - 3), (t) => t * t);
  return ride - drop;
}

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rope = m.at("rope", 8);
  const snap = m.at("snapped", 22);
  const why = m.at("why", 40);
  const fall = m.at("fall", 70);
  const end = Math.max(m.end, fall + 16);
  const carY = hookCarY(f, snap, fall);
  const flash = f >= snap ? Math.max(0, 1 - (f - snap) / 8) : 0;
  const squeeze = 1 - k01(f, fall - 6, 6);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 4.6, 0], dir: [0.55, 0.12, 0.83], from: 8.2, to: 7.4, dur: Math.max(10, why), fov: 40 },
    { at: why, move: "pullback", look: [0, 6, 0], dir: [0.5, 0.2, 0.84], to: 15, dur: Math.max(10, fall - why) },
    { at: fall, move: "push", look: [ELEV.railX - 0.15, pawlY(carY), 0], dir: [0.35, 0.2, 0.92], to: 3.2, dur: Math.max(10, end - fall) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={NIGHT} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={{ color: "#03060d", near: 10, far: 34 }}>
        <Camera3D keys={keys} seed="v120321-hook" />
        <Rig carY={carY} squeeze={squeeze} cut={f >= snap ? k01(f, snap, 10) : 0} taut={f >= rope && f < snap ? k01(f, rope, 6) : 0} />
        {flash > 0 && (
          <mesh position={[0, carY + ELEV.h + 0.5 + (15 - carY - ELEV.h) * 0.25, 0.1]} material={glow("#fff1c4", flash)}>
            <sphereGeometry args={[0.18 + 0.4 * (1 - flash), 16, 12]} />
          </mesh>
        )}
        <Sparks at={[ELEV.railX - 0.1, pawlY(carY), 0]} f={f} start={fall - 2} />
        <Sparks at={[-ELEV.railX + 0.1, pawlY(carY), 0]} f={f} start={fall - 2} side={-1} />
        <Label3D at={[0, carY + ELEV.h + 1.4, 0]} offset={[0.9, 0.5, 0]} text="the only rope" start={rope + 2} end={snap + 6} px={58} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
