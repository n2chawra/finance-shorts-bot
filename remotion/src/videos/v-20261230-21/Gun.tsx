// Gun: "after one pull. A gun behind the seat fires it up its rails, yet the seat isn't first out."
// The same cut-open cockpit over the sea, on the hook's last framing (his hands on the lit handle). "one": his hands
// close on the yellow handle, still labelled. "pull": he yanks it up between his knees (a quick flash on the canopy and
// its glass is gone). "gun": a flash cuts round behind the seat to the tube along its back, which glows hot from
// its base up. "fires": a flash at the tube's base, its inner barrel punches out and the seat starts up. "rails": the
// seat, pilot and all, slams up its two lit rails in a burst of smoke. "first": above the rising seat the canopy
// frame is already empty (its glass burst into shards just after the pull), lit, a "?" over it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Fighter, Glow, Panel, Puff, SeatRails } from "../../three/daylight/ejection";
import { Label3D } from "../../three/Label3D";
import { Flash, HANDLE, HANDS, InnerBarrel, JET_AT, SEAT0, Sea, SeatAndPilot, Stick, camFlow, jw, k01 } from "./props";

const Gun: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const one = m.at("one", 8);
  const pull = m.at("pull", 20);
  const gun = m.at("gun", 39);
  const fires = m.at("fires", 80);
  const rails = m.at("rails", 114);
  const first = m.at("first", 161);
  const end = Math.max(first + 20, p.beat.frames ?? 192);
  // the seat's ride: nothing until the gun fires, a short punch up, a slam up the rails, then it coasts to the top of
  // its throw by the end of the line
  const rise = f < fires ? 0 : f < rails ? 0.25 * k01(f, fires, Math.max(6, rails - fires)) : 0.25 + 0.95 * k01(f, rails, 14) + 1.0 * k01(f, rails + 14, Math.max(10, end - rails - 14));
  // from the hook's own framing (down on his hands and the handle): a small push as he pulls, then up and round to the
  // gun tube behind the seat (seen from above and behind, clear of the intakes), back out to the seat riding up its
  // rails, and up over the cockpit on "first" to the empty canopy frame above the climbing seat
  const pose = camFlow(f, [
    { ...HANDS, at: 0 },
    { at: gun, pos: jw([0.6, 4.4, 2.8]), look: jw([2.85, 2.1, 0]), fov: 40, cut: true },
    { at: rails, pos: jw([1.4, 5.3, 5.6]), look: jw([3.0, 3.0, 0]), fov: 42, glide: 30 },
    { at: first, pos: jw([2.2, 6.6, 6.2]), look: jw([3.0, 3.8, 0]), fov: 44, glide: 26 },
  ], 22, 0.1);
  const hands = 0.92 + 0.08 * k01(f, one, 8);
  const yank = k01(f, pull, 6);
  // the canopy glass bursts into shards just after the pull, before the gun fires (the canopy beat tells how)
  const glass = k01(f, pull + 6, 30);
  const hot = k01(f, gun, 10) * (1 - k01(f, rails + 10, 16));
  const rail = k01(f, rails, 6) * (1 - 0.6 * k01(f, first, 20));
  return (
    <Sea f={f} pose={pose} overlay={<Flash k={1 - Math.abs(f - gun) / 6} />} focus={f < gun ? jw([3.45, 1.95, 0]) : f < rails + 10 ? jw([2.8, 2.0 + rise, 0]) : jw([3.2, 2.2 + rise * 0.6, 0])}>
      <group position={JET_AT}>
        <Fighter f={f} plain cut={1} ghost={0.16} shatter={glass} burner={0.55 + 0.05 * Math.sin(f * 0.9)} />
        {f > pull + 4 && f < pull + 14 && <Glow at={[3.2, 2.7, 0]} s={3.0} color="#fff3c8" o={1 - (f - pull - 4) / 10} />}
        <SeatRails glow={rail} />
        <Panel f={f} />
        <Stick />
        <InnerBarrel rise={rise} />
        <group position={[SEAT0[0], SEAT0[1] + rise, 0]}>
          {/* the gun tube picked out hot from its base up while the charge burns */}
          {hot > 0.02 && <mesh position={[-0.42, -0.2 + 0.65 * k01(f, gun, 30), 0]} scale={[1, Math.max(0.02, k01(f, gun, 30)), 1]}><cylinderGeometry args={[0.064, 0.064, 1.3, 14]} /><meshStandardMaterial color="#ff9a2a" emissive="#ff7a10" emissiveIntensity={1.1 * hot} transparent opacity={0.85 * hot} /></mesh>}
          <Punch f={f} hit={pull} at={[0.42, 0.1, 0]} amt={0.1}>
            <Punch f={f} hit={rails} at={[0, 0.3, 0]} amt={0.07}><SeatAndPilot f={f} hands={hands} pull={yank} gun={f > fires && f < fires + 12 ? 1 - (f - fires) / 12 : 0} /></Punch>
          </Punch>
        </group>
        {f > fires && f < fires + 14 && <Glow at={[SEAT0[0] - 0.42, SEAT0[1] - 0.25, 0]} s={2.2} color="#ffd890" o={1 - (f - fires) / 14} />}
        <Puff at={[SEAT0[0] - 0.4, SEAT0[1] + 0.1, 0]} k={f - rails} color="#e6e3dc" s={0.55} seed="gun-r" />
        <Puff at={[SEAT0[0] - 0.4, SEAT0[1] - 0.1, 0.3]} k={f - fires} color="#ece8e0" s={0.4} seed="gun-f" />
      </group>
      {/* the canopy frame, empty above the climbing seat: picked out on "first" */}
      {f > first && <Glow at={jw([3.2, 2.95, 0])} s={1.6 + 0.2 * Math.sin(f * 0.5)} color="#ffd23a" o={0.55 * k01(f, first, 8)} />}
      <Label3D at={jw(HANDLE)} offset={[0.7, -0.55, 0.4]} text="FIRING HANDLE" start={-40} end={pull + 12} px={48} />
      <Label3D at={jw([SEAT0[0] - 0.42, SEAT0[1] + 0.3 + rise, 0.06])} offset={[-0.7, 0.5, 0.5]} align="right" text="CATAPULT GUN" start={gun + 4} end={rails + 12} px={48} />
      <Label3D at={jw([3.2, 2.95, 0])} offset={[1.0, 0.9, 0]} text="?" start={first} px={110} />
    </Sea>
  );
};
export default Gun;
