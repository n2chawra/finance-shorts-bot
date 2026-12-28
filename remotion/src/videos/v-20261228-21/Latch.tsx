// Latch: "until it shoves a latch, and a spring flings the contacts apart."
// Inside the thermal side, close on the strip's hot tip at the trip bar. "shoves": the tip pushes the trip bar over.
// "latch": the camera eases back to the whole inside as the latch the bar holds tips over and lets go. "spring": the
// opening spring under the moving contact arm lights and snaps short. "flings": the arm swings the moving contact away
// from the fixed one. "contacts": close on the gap: an arc flashes and is driven into the steel plates, where it dies,
// and the lever drops to OFF.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { anchors, Breaker, camKeys, Flash, HallStage, IllTag, k01, mcbPoint, pulse } from "./props";

const Latch: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shoves = m.at("shoves", 5);
  const latch = m.at("latch", 25);
  const spring = m.at("spring", 45);
  const flings = m.at("flings", 60);
  const contacts = m.at("contacts", 78);
  const bend = 0.85 + 0.15 * k01(f, shoves - 2, 10);
  const trip = k01(f, shoves, 10);
  const freed = k01(f, latch, 8, (t) => t * t);
  const open = k01(f, flings - 2, 7, (t) => t * t);
  const A = anchors({ bend: 0.85 });
  return (
    <HallStage f={f} hall={{ work: 1.1 }} overlay={<><IllTag /><Flash k={0.35 * pulse(f, flings + 4, 4)} color="200,225,255" /></>}>
      <Camera3D keys={camKeys(p, A)} seed="v2821-latch" />
      <Focus at={f < latch ? mcbPoint("stripTip", { bend }) : f < contacts ? A.inside!.look : mcbPoint("contacts", { contacts: open })} range={f < latch ? 0.9 : 1.6} />
      <Breaker f={f} open={1} lever={1 - k01(f, flings, 8)} contacts={open} bend={bend} heat={0.85} trip={trip} latch={freed} spring={1 - k01(f, spring, 6)}
        springLit={0.9 * k01(f, spring - 2, 4) * (1 - k01(f, flings + 20, 10))} latchLit={0.8 * k01(f, latch - 3, 6)} arc={k01(f, flings + 2, 28, (t) => t)}
        current={0.5 * (1 - open)} hotPath={1} coilDim={0.8} hit={[shoves, latch, flings]} />
      <Label3D at={mcbPoint("latch")} offset={[0.42, 0.42, 0.1]} text="LATCH" start={latch} end={contacts + 4} px={54} color={TECH.amber} dot={0.012} />
      <Label3D at={mcbPoint("spring")} offset={[-0.5, -0.4, 0.1]} text="SPRING" start={spring} end={contacts + 4} px={54} color={TECH.amber} dot={0.012} align="right" />
      <Label3D at={mcbPoint("contacts", { contacts: open })} offset={[0.35, -0.42, 0.1]} text="CONTACTS APART" start={contacts + 2} px={50} color={TECH.white} dot={0.012} />
    </HallStage>
  );
};
export default Latch;
