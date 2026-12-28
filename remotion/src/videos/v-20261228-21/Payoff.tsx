// Payoff: "So what moves them? The fault's own current: the bigger the fault, the faster the trip."
// The cut breaker in the hallway panel, the whole inside. "moves": both guards light side by side under one "?" each.
// "fault's": the dashed battery outline flashes up in the empty case and is struck out again. "current": close on the
// strip as the fault's own current runs into the breaker, warms it and curls it. "bigger": close on the coil as a much
// bigger surge lights it and its plunger snaps down. "faster": back on the whole inside, the contacts part and the lever
// flips to OFF by itself, the copper going dark; a FASTER TRIP tag on the coil side, SLOWER on the strip side.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { anchors, Ask, Breaker, camKeys, Flash, HallStage, IllTag, k01, mcbPoint, NoBattery, PathBead, pulse } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const moves = m.at("moves", 10);
  const fault = m.at("fault's", 45);
  const current = m.at("current", 60);
  const bigger = m.at("bigger", 85);
  const faster = m.at("faster", 110);
  const trip = m.at("trip", 130);
  const A = anchors({ bend: 0.6 });
  const both = k01(f, moves, 10);
  const bend = 0.6 * k01(f, current + 2, 22);
  const big = k01(f, bigger - 2, 6);
  const snap = k01(f, bigger + 6, 4, (t) => t * t);
  const open = k01(f, faster - 2, 6, (t) => t * t);
  const dark = k01(f, faster + 4, 14);
  return (
    <HallStage f={f} hall={{ work: 1 - 0.4 * dark }} overlay={<><IllTag /><Flash k={0.35 * pulse(f, faster, 4)} color="200,225,255" /></>}>
      <Camera3D keys={camKeys(p, A)} seed="v2821-payoff" />
      <Focus at={f < current ? A.inside!.look : f < bigger ? mcbPoint("strip") : f < faster ? mcbPoint("coil") : A.inside!.look} range={f < current || f >= faster ? 2.4 : 1.0} />
      <Breaker f={f} open={1} lever={1 - k01(f, faster + 2, 6)} contacts={open} bend={bend} heat={0.2 + 0.6 * k01(f, current, 20)} stripLit={0.5 * both}
        coilLit={0.3 * both + 0.7 * big} field={big * (1 - dark)} plunger={snap} plungerLit={0.7 * big} arc={k01(f, faster - 1, 24, (t) => t)}
        current={(0.3 + 0.6 * k01(f, current, 10)) * (1 - dark)} hotPath={f < bigger ? 1 : 0} hit={[moves, current, bigger, faster]} />
      <Ask at={mcbPoint("coil")} start={moves} end={fault} />
      <Ask at={mcbPoint("strip")} start={moves + 4} end={fault} offset={[0.18, 0.05, 0.1]} />
      <NoBattery k={k01(f, fault - 2, 6) * (1 - k01(f, current, 10))} strike={k01(f, fault + 6, 8)} />
      <PathBead u={k01(f, current - 2, 18, (t) => t)} from={1} to={0.72} size={0.09} />
      <PathBead u={k01(f, bigger - 4, 10, (t) => t)} from={0} to={0.22} size={0.14} />
      <Label3D at={mcbPoint("coilTop")} offset={[-0.45, 0.42, 0.1]} text="FASTER TRIP" sub="big fault" start={faster + 2} px={52} color={TECH.cyan} dot={0.012} />
      <Label3D at={mcbPoint("stripTip", { bend })} offset={[0.5, 0.25, 0.1]} text="SLOWER" sub="small overload" start={trip - 4} px={52} color={TECH.amber} dot={0.012} />
    </HallStage>
  );
};
export default Payoff;
