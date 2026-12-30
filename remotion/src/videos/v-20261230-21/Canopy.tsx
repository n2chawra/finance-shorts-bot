// Canopy: "the canopy has to go: blown off, or shattered by an explosive cord inside the glass."
// Above the cockpit looking down on the canopy, the sea rushing past beside the jet. "canopy": the canopy shudders on
// its frame. "blown": the camera eases back to a medium side view as the whole canopy lifts off and tumbles away behind the jet. "shattered":
// a flash cuts back to the canopy closed again, a thin zigzag cord drawing on inside the clear glass. "cord": close on
// it, the cord burns bright along its length and the glass bursts into shards that blow clear, the frame staying on
// the jet.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Fighter, Glow, JET, Panel, Puff, SeatRails } from "../../three/daylight/ejection";
import { GlowLine } from "../../three/Aero";
import { Label3D } from "../../three/Label3D";
import { Flash, JET_AT, SEAT0, Sea, SeatAndPilot, Stick, camFlow, jw, k01 } from "./props";
import type { V3 } from "./props";

/** the detonating cord's zigzag over the closed canopy's glass (jet frame), as the kit lights it */
const CORD: V3[] = Array.from({ length: 24 }, (_, i) => {
  const u = i / 23, th = 0.25 + u * 2.6, ph = i % 2 ? 0.35 : -0.35;
  return [JET.cockpit + Math.cos(th) * 1.95 * 0.98, JET.canopyY + Math.sin(th) * 0.58 * Math.cos(ph), Math.sin(ph) * 0.6 * Math.sin(th)];
});

const Canopy: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const can = m.at("canopy", 8);
  const blown = m.at("blown", 39);
  const shat = m.at("shattered", 62);
  const cord = m.at("cord", 93);
  const second = f >= shat; // the second way: the canopy closed again, with its cord
  const MED = { pos: [8.62, 17.73, 5.42] as V3, look: jw([3.2, 2.3, 0]), fov: 42 };
  const pose = camFlow(f, [
    { at: 0, ...MED },
    { at: blown, pos: jw([9.8, 7.4, 9.6]), look: jw([1.2, 3.4, 0]), fov: 44, glide: 24 },
    { at: shat, ...MED, cut: true },
    { at: cord, pos: jw([6.2, 5.6, 4.4]), look: jw([3.2, 2.6, 0]), fov: 40, glide: 22 },
  ], 22, 0.1);
  const shake = f > can && f < blown ? Math.abs(Math.sin((f - can) * 1.4)) * 0.25 * (0.4 + 0.6 * k01(f, can, 20)) : 0;
  const off = second ? 0 : shake + 2.25 * k01(f, blown, 34);
  const lit = second ? k01(f, cord, 12) : 0;
  const burst = second ? k01(f, cord + 12, 26) : 0;
  return (
    <Sea f={f} pose={pose} focus={second ? jw([3.2, 2.6, 0]) : null} overlay={<Flash k={1 - Math.abs(f - shat) / 7} />}>
      <group position={JET_AT}>
        <Punch f={f} hit={second ? cord + 12 : blown} at={[3.2, 2.4, 0]} amt={0.02}>
          <Fighter f={f} plain cut={1} ghost={0.16} canopy={off} cord={lit} shatter={burst} burner={0.55 + 0.05 * Math.sin(f * 0.9)} />
        </Punch>
        <SeatRails />
        <Panel f={f} />
        <Stick />
        <group position={SEAT0}><SeatAndPilot f={f} hands={1} pull={1} /></group>
        {/* the cord in the glass, dark until it burns */}
        {second && burst < 0.05 && <GlowLine points={CORD} k={k01(f, shat + 2, 20)} color="#ff9a3a" width={7} />}
        {/* the cord picked out bead by bead as it is named, so it reads through the glass */}
        {second && f < cord + 12 && CORD.map((q, i) => i / 23 <= k01(f, shat + 2, 24) && <mesh key={i} position={q}><sphereGeometry args={[0.045, 10, 8]} /><meshBasicMaterial color={i / 23 <= k01(f, cord, 12) ? "#fff1a8" : "#ff8a2a"} toneMapped={false} /></mesh>)}
        {second && f > cord + 11 && f < cord + 22 && <Glow at={[JET.cockpit, JET.canopyY + 0.4, 0]} s={3.4} color="#fff0b0" o={1 - (f - cord - 11) / 11} />}
        <Puff at={[JET.cockpit, JET.canopyY + 0.6, 0]} k={second ? f - cord - 12 : -1} color="#dfe8ee" s={0.22} seed="mb-glass" />
        {/* the canopy frame picked out on its word, as it starts to shake */}
        {!second && f > can && f < blown + 4 && (
          <mesh position={[JET.cockpit, JET.canopyY + Math.min(1, off) * 0.9, 0]} rotation-z={Math.min(1, off) * 0.5} rotation-x={Math.PI / 2} scale={[2.0, 0.62, 1]}>
            <torusGeometry args={[1, 0.05, 6, 40, Math.PI]} /><meshBasicMaterial color="#ffd23a" toneMapped={false} transparent opacity={k01(f, can, 8) * (1 - k01(f, blown, 4))} />
          </mesh>
        )}
        <Puff at={[JET.cockpit - 1, JET.canopyY + 0.3, 0]} k={!second ? f - blown : -1} color="#e6e3dc" s={0.45} seed="mb-blow" />
      </group>
      <Label3D at={jw([JET.cockpit + 0.6, JET.canopyY + 0.5, 0.5])} offset={[0.8, 0.9, 0.4]} text="CANOPY" start={can + 2} end={blown + 4} px={52} />
    </Sea>
  );
};
export default Canopy;
