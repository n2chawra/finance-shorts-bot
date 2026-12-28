// Snap: "which yanks the contacts open faster than a blink."
// Close on the coil's plunger. "yanks": the magnet yanks the plunger down into the coil and its striker pin slams out of
// the bottom. "contacts": the camera drops to the contacts as the pin hits the moving contact's arm. "open": the contacts
// fly apart and an arc jumps into the steel plates beside them, splits and dies. "blink": the camera eases back to the
// whole inside; an eye beside the breaker only now starts to blink, slower than the whole snap, and the lever falls to
// OFF.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D, TECH } from "../../three/index";
import { Eye3D } from "../../three/HomeWiring";
import { anchors, Breaker, camKeys, Flash, HallStage, IllTag, k01, mcbPoint, pulse } from "./props";

const Snap: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const yanks = m.at("yanks", 3);
  const contacts = m.at("contacts", 20);
  const open = m.at("open", 32);
  const blink = m.at("blink", 50);
  const A = anchors();
  const pl = k01(f, yanks, 4, (t) => t * t);
  // the pin reaches the arm on "contacts"; the arm is knocked open from there
  const plunger = f < contacts ? 0.6 * pl : 0.6 + 0.4 * k01(f, contacts - 1, 3);
  const opened = k01(f, contacts, 4, (t) => t * t) * 0.35 + 0.65 * k01(f, open - 2, 4, (t) => t * t);
  const lid = f < blink + 2 ? 0 : Math.sin(Math.min(1, (f - blink - 2) / 10) * Math.PI);
  return (
    <HallStage f={f} overlay={<><IllTag /><Flash k={0.4 * pulse(f, open + 1, 4)} color="200,225,255" /></>}>
      <Camera3D keys={camKeys(p, A)} seed="v2821-snap" />
      <Focus at={f < contacts ? mcbPoint("plunger") : f < blink ? mcbPoint("contacts") : A.inside!.look} range={f < blink ? 1.0 : 2.4} />
      <Breaker f={f} open={1} lever={1 - k01(f, blink, 8)} contacts={opened} plunger={plunger} coilLit={1} field={1 - k01(f, open + 10, 14)} plungerLit={0.8}
        latch={k01(f, contacts, 6)} arc={k01(f, open - 1, 26, (t) => t)} current={0.9 * (1 - opened)} contactLit={0.7 * pulse(f, contacts, 8)} stripDim={0.6} hit={[yanks, contacts, open]} />
      <Label3D at={mcbPoint("pin", { plunger: 1 })} offset={[0.5, -0.25, 0.1]} text="PIN" start={yanks + 3} end={blink} px={52} color={TECH.cyan} dot={0.012} />
      <Label3D at={mcbPoint("chute")} offset={[-0.1, -0.75, 0.1]} text="ARC PLATES" start={open + 4} px={50} color={TECH.white} dot={0.012} />
      {f >= blink - 6 && (
        <group position={[-0.7, 1.3, 0.6]} scale={0.25 + 0.75 * k01(f, blink - 6, 6)}>
          <Eye3D r={0.4} blink={lid} />
        </group>
      )}
    </HallStage>
  );
};
export default Snap;
