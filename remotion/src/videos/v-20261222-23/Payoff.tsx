// Payoff: "If one engine quits, the other still turns both rotors through that shaft, in step. And the few times the
// shaft itself has failed on a Chinook, it was a disaster." High over the x-rayed Chinook, the whole drive in frame.
// "engine": both engines glow; "quits": the port engine goes dark under a red ENGINE OUT tag; "other": the starboard
// engine glows brighter; "both": its power runs as a line of light along the shaft to both rotors; "step": the patch keeps
// flashing cyan, red, cyan as the blades take turns; "failed" (close over the overlap): the shaft cracks in the middle,
// the break glowing red, and the light dies; "Chinook": with nothing holding them in time the rear rotor starts to run
// ahead; "disaster": both blades swing into the patch at once, a red shock ring between them, and everything freezes a
// hair apart.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CargoBox, CHK, Focus, glow, Label3D } from "../../three/index";
import { A, at, glideKeys, IllTag, k01, pulse, Valley3D } from "./props";

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const engine = m.at("engine", 6);
  const quits = m.at("quits", 16);
  const other = quits + 22; // "other" (not a named event): about 0.7 s after "quits"
  const both = m.at("both", 44);
  const step = m.at("step", 70);
  const failed = m.at("failed", 110);
  const disaster = m.at("disaster", 140);
  const e0 = at(CHK.engines[0]!), e1 = at(CHK.engines[1]!);
  const crack = k01(f, failed, 6);
  // freeze when a front blade points into the patch (psi ≡ π/3 mod 2π/3); the rear rotor, unlocked, runs ahead by just
  // under the 60° that kept them apart, so a rear blade is a hair from it
  const F = Math.min(disaster + 10, m.end - 4);
  const psi = Math.PI / 3 + (Math.min(f, F) - F) * 0.05;
  const lag = 0.97 * k01(f, failed + 8, Math.max(12, F - failed - 8), (t) => t * t);
  const run = k01(f, both, 16) * (1 - crack);
  const x0 = CHK.comb[0] + 0.3, x1 = CHK.fwd[0] - 0.25;
  const gx = x0 + (x1 - x0) * k01(f, both, 18);
  const bang = k01(f, disaster + 2, 6);
  const meet = at([0, (CHK.front[1] + CHK.rear[1]) / 2 + 0.1, 0]);
  return (
    <Freeze frame={f}>
      <Valley3D f={f} overlay={<IllTag />} bob={f > F ? 0 : 1}
        heli={{ psi, rearLag: lag, blur: 0, see: 1, engLit: 0.5 + 0.5 * k01(f, other, 8) * (1 - 0.6 * crack), engOff: k01(f, quits, 4), combLit: 0.4 + 0.5 * run, shaftLit: 0.9 * run, shaftSpin: f >= F ? F * 0.4 : f * 0.4 * (1 - crack), cut: crack, fwdLit: 0.8 * run, frontLit: 0.3 + 0.5 * run, rearLit: 0.3 + 0.5 * run + 0.4 * bang, overlap: 0.7, turns: k01(f, step - 10, 10), trail: k01(f, step - 10, 10), markFront: 0, markRear: 1 }}
        hit={[quits, both, failed, disaster]}
        inHeli={<group position={CHK.hook}><CargoBox drop={3.2} lit={0.2} /></group>}>
        <Camera3D keys={glideKeys(p, m.at, A, m.end, 36)} seed="v2221-payoff" />
        <Focus at={f < both ? A.flyW!.look : f < failed ? A.spineTop!.look : A.shaftClose!.look} range={9} />
        <Label3D at={e1} offset={[-0.4, 1.1, -0.6]} text="ENGINE OUT" start={quits} end={failed - 6} px={56} color="#ff6a6a" />
        {/* the running engine's power travelling forward along the shaft */}
        {run > 0.02 && gx > x0 + 0.05 && <mesh position={at([(x0 + gx) / 2, CHK.shaftY, 0])} rotation-z={Math.PI / 2} material={glow("#38e1ff", 0.8 * run)}><cylinderGeometry args={[0.13, 0.13, gx - x0, 14]} /></mesh>}
        {pulse(f, both + 4, 10) > 0.02 && <mesh position={e0} material={glow("#ffd27a", 0.8 * pulse(f, both + 4, 10))}><sphereGeometry args={[0.4, 18, 12]} /></mesh>}
        {crack > 0.02 && <mesh position={at([(CHK.comb[0] + CHK.fwd[0]) / 2, CHK.shaftY, 0])} material={glow("#ff3a2a", 0.6 + 0.4 * Math.abs(Math.sin(Math.min(f, F) / 4)))}><sphereGeometry args={[0.16 + 0.1 * crack, 16, 12]} /></mesh>}
        <Label3D at={at([(CHK.comb[0] + CHK.fwd[0]) / 2, CHK.shaftY, 0])} offset={[0.5, 0.9, 0.9]} text="SHAFT FAILS" start={failed + 2} end={disaster} px={56} color="#ff6a6a" />
        {bang > 0.02 && (
          <group position={meet} rotation-x={-Math.PI / 2}>
            <mesh material={glow("#ff3a3a", 0.95 * bang)}><torusGeometry args={[0.3 + 0.7 * k01(f, disaster + 2, 10), 0.07, 8, 40]} /></mesh>
          </group>
        )}
      </Valley3D>
    </Freeze>
  );
};
export default Payoff;
