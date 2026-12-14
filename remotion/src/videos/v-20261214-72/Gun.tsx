// Gun: "सीट के पीछे की गन, उसे रेल पर ऊपर धकेलती है।"
// Behind the seat: "सीट": the camera moves round behind the seat where the gun tube runs; "गन": its base flashes;
// "रेल": the rails light blue; "धकेलती": the seat slides up the rails, rollers spinning, until it clears the cockpit.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { EjectSeat, Fighter, Glow, Panel, SeatRails } from "../../three/daylight/ejection";
import { Base, camFlow, JET_AT, SEAT0, jw, k01 } from "./props";

const Gun: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const seat = m.at("सीट", 2);
  const gun = m.at("गन", 16);
  const rail = m.at("रेल", 30);
  const push = m.at("धकेलती", 44);
  const rise = k01(f, push, 24) * 2.2;
  // from the canopy's high view the camera eases round behind the seat to the gun tube, pushes a little on "गन", and on
  // "धकेलती" cranes up with the seat as the gun's inner tube telescopes out under it
  const pose = camFlow(f, [
    { at: 0, pos: [8.2, 6.0, 16], look: jw([2.8, 3.0, 0]), fov: 46 },
    { at: seat, pos: [0.2, 3.0, 13.4], look: jw([2.9, 2.0, 0]), fov: 40 },
    { at: gun, pos: [0.6, 2.7, 12.8], look: jw([2.85, 1.85, 0]), fov: 38 },
    { at: push, pos: [0.2, 3.3 + rise * 0.6, 14.0], look: jw([3.0, 2.1 + rise * 0.8, 0]), fov: 42 },
  ], 30, 0.1);
  const tube = rise + 0.05;
  const hot = k01(f, gun, 6) * (1 - k01(f, push + 24, 16));
  return (
    <Base f={f} pose={pose} focus={jw([2.85, 2.0 + rise * 0.8, 0])}>
      <group position={JET_AT}>
        <Fighter f={f} cut={1} shatter={1} ghost={0.12} />
        <SeatRails glow={0.7 * k01(f, rail, 8) * (1 - 0.5 * k01(f, push + 20, 20))} />
        <Panel f={f} />
        {/* the gun's inner tube, fixed to the cockpit floor, telescoping out as the seat rides up */}
        {rise > 0.02 && <mesh position={[SEAT0[0] - 0.42, SEAT0[1] - 0.25 + tube / 2, 0]} castShadow><cylinderGeometry args={[0.034, 0.034, tube, 12]} /><meshStandardMaterial color="#c9ced2" roughness={0.2} metalness={0.9} /></mesh>}
        <group position={[SEAT0[0], SEAT0[1] + rise, 0]}>
          {/* the gun tube picked out in hot orange from "गन" while it fires (a cross-section highlight) */}
          {hot > 0.02 && <mesh position={[-0.42, 0.45, 0]}><cylinderGeometry args={[0.062, 0.062, 1.34, 14]} /><meshStandardMaterial color="#ff9a2a" emissive="#ff7a10" emissiveIntensity={0.9 * hot} transparent opacity={0.85 * hot} /></mesh>}
          <Punch f={f} hit={gun} at={[-0.42, 0.4, 0]} amt={0.08}><EjectSeat f={f} pull={1} gun={f > gun && f < gun + 12 ? 1 - (f - gun) / 12 : f > push && f < push + 8 ? 1 - (f - push) / 8 : 0} /></Punch>
        </group>
        {/* the charge fires at the gun's base and the flash runs up the tube */}
        {f > gun && f < gun + 16 && <Glow at={[SEAT0[0] - 0.42, SEAT0[1] - 0.2 + 1.3 * k01(f, gun, 12), 0]} s={0.7} color="#ffe2a0" o={1 - k01(f, gun + 10, 6)} />}
        {f > gun && f < gun + 14 && <Glow at={[SEAT0[0] - 0.42, SEAT0[1] - 0.2, 0]} s={1.6} color="#ffcc70" o={1 - (f - gun) / 14} />}
        {f > push && f < push + 10 && <Glow at={[SEAT0[0] - 0.42, SEAT0[1] - 0.25, 0]} s={2.4} color="#ffd890" o={1 - (f - push) / 10} />}
      </group>
    </Base>
  );
};
export default Gun;
