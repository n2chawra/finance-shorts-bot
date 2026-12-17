// Hook: "Koenigsegg's Regera has one gear. Why doesn't it stall?"
// Frame 0: the whole Regera from high behind on a dark studio floor, its white body see-through, the engine's pistons
// pumping and the exhaust glowing (the engine running), the tyres dead still. "Regera": REGERA writes on; "one": the
// single gear between the engine and the rear axle glows amber; "gear": the camera glides down to the rear half, the body
// fading further so the gear and the still rear wheels fill the shot; "stall": the engine revs harder, the exhaust flares,
// the car shakes, while red rings hold the rear wheels still.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, Stage3D, TECH } from "../../three/index";
import { BigWord, Car, glide, idleShake, k01, Punch, REAR, RecTag, TOP, W, WheelHold } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const regera = m.at("regera", 36);
  const one = m.at("one", 61);
  const gear = m.at("gear", 69);
  const stall = m.at("stall", 105);
  const rev = k01(f, stall, 10);
  let crank = 0;
  for (let i = 0; i < f; i++) crank += 0.55 + 0.5 * k01(i, stall, 10);
  const exhaust = 0.45 + 0.25 * Math.sin(crank * 0.5) + 0.3 * rev;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor="reflect" bloom={1} dof={1} blur={1} light={0.8}
        overlay={<><RecTag /><BigWord text="REGERA" k={k01(f, regera, 14)} /></>}>
        <Camera3D keys={glide([TOP, { ...TOP, at: 2, d: 7.9, dur: 60 }, { ...REAR, at: gear - 1, dur: 40 }])} seed="v1722-hook" />
        <Focus at={f < gear + 20 ? W.car : W.gear} range={3} />
        <Punch f={f} hit={[one, stall]} at={W.gear} amount={0.03}>
          <Car see={0.35 + 0.55 * k01(f, one, 24)} exhaust={exhaust} shake={idleShake(f, 1 + 2 * rev)}
            pt={{ crank, gearLit: k01(f, one, 8), engineGlow: 0.75 + 0.25 * rev, drumIn: crank, drumOut: 0 }} />
        </Punch>
        <WheelHold k={k01(f, stall, 8)} />
        <Label3D at={W.gear} offset={[0.7, 0.55, 0]} text="ONE GEAR" start={one} color={TECH.amber} px={46} />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
