// Runway: "Low down? Even on a parked jet, the rocket climbs high enough for the chute to open."
// A green airfield on a grey morning. "Low": cut to the jet standing still on its runway, wheels chocked, the windsock
// swinging by the hangar. "parked": the camera closes on the jet as a cord flashes across the canopy, the glass bursts
// clear and the seat shoots up its rails out of the parked jet. "rocket": the rocket lights under the seat and it
// climbs, the camera easing back and tilting up after it, the jet at the bottom of the frame. "high": the seat passes the
// hangar's roof, still climbing. "chute ... open": at the top the chute blooms over the runway and the pilot swings under it while the empty
// seat drops away.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Plume } from "../../three/daylight/rocket";
import { Chute, EjectSeat, Fighter, Glow, Pilot, Puff, SeatRails } from "../../three/daylight/ejection";
import { FIGHTER_GEAR_H, FighterGear } from "../../three/daylight/seaair";
import { Field, PARK, SEAT0, SeatAndPilot, camFlow, k01, pw } from "./props";
import type { V3 } from "./props";

const JET: V3 = [PARK[0], PARK[1] + FIGHTER_GEAR_H, PARK[2]];
const jp = (q: V3): V3 => [q[0] + JET[0], q[1] + JET[1], q[2] + JET[2]];
const APEX: V3 = [-3, 17, 0];

const Runway: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const low = m.at("low", 9);
  const parked = m.at("parked", 47);
  const rocket = m.at("rocket", 70);
  const high = m.at("high", 96);
  const open = m.at("open", 132);
  // the seat (jet frame): up its rails on "parked", then the rocket climb to the top, slowing as it burns out
  const rail = 2.4 * k01(f, parked + 4, 10);
  const u = Math.min(1, Math.max(0, (f - rocket) / Math.max(20, open - 10 - rocket)));
  const start: V3 = [SEAT0[0], SEAT0[1] + 2.4, 0];
  const climb: V3 = f < rocket ? [SEAT0[0], SEAT0[1] + rail, 0] : [start[0] + (APEX[0] - start[0]) * Math.pow(u, 1.2), start[1] + (APEX[1] - start[1]) * (1 - (1 - u) * (1 - u)), 0];
  const after = Math.max(0, f - (open - 10));
  const pilotAt: V3 = [climb[0] - 0.02 * after, climb[1] - 0.04 * after, 0];
  const seatAt: V3 = [climb[0] - 0.5 * k01(f, open - 10, 8), climb[1] - 0.012 * after * after, 0.3 * k01(f, open - 10, 8)];
  const lit = k01(f, rocket, 4) * (1 - k01(f, open - 16, 8));
  // one low, steady place off the jet's nose quarter: a push in on "parked" as the canopy bursts, then on "rocket" the
  // camera eases back and tilts up after the climbing seat, the parked jet staying at the bottom of the frame
  // the tilt aims at a fixed point halfway up the climb, so the camera moves once, smoothly, however fast the seat goes
  const up: V3 = jp([(SEAT0[0] + APEX[0]) / 2, 8.3, 0]);
  const pose = camFlow(f, [
    { at: 0, pos: [24.99, 10.71, 33.78], look: [0, 2.45, 4], fov: 46 },
    { at: low, pos: [24.6, 10.5, 33.4], look: [0.3, 2.45, 4.2], fov: 46, glide: 30 },
    { at: parked, pos: [16.9, 7.0, 26.0], look: pw([1.4, 3.4, 0]), fov: 46, glide: 22 },
    { at: rocket, pos: [17.2, 6.6, 29.4], look: up, fov: 48, glide: 56 },
  ], 22, 0.1);
  const cord = k01(f, parked - 4, 6);
  const shatter = k01(f, parked + 1, 24);
  const chuteK = k01(f, open - 10, 10);
  return (
    <Field f={f} pose={pose} focus={f > parked - 6 && f < rocket ? jp([3.2, 2.4, 0]) : null}>
      <group position={JET}>
        <FighterGear />
        <Punch f={f} hit={parked} at={[3.2, 2.4, 0]} amt={0.02}>
          <Fighter f={f} plain cord={cord} shatter={shatter} />
        </Punch>
        <SeatRails glow={0.6 * k01(f, parked, 6) * (1 - k01(f, rocket, 20))} />
        {f < open - 10 ? (
          <group position={climb} rotation-z={0.12 * u}>
            <SeatAndPilot f={f} hands={1} pull={1} gun={f > parked + 2 && f < parked + 12 ? 1 : 0} rocket={lit} />
            {[0.14, -0.14].map((z) => <group key={z} position={[-0.08, -0.25, z]} rotation-z={-0.1}><Plume f={f} k={lit} r={0.08} len={2.2} seed={`rw${z}`} /></group>)}
            {lit > 0.02 && <Glow at={[-0.12, -0.85, 0]} s={2.8 * lit} color="#ffb050" o={0.9} />}
          </group>
        ) : (
          <>
            <group position={seatAt} rotation-z={0.05 * after}><EjectSeat detail f={f} pull={1} pilot={false} /></group>
            <group position={pilotAt} rotation-z={Math.sin(f * 0.12) * 0.12 * chuteK}>
              <Pilot detail pull={1 - chuteK} hang={chuteK} />
              <group position={[-0.1, 1.3 + 3.2 * chuteK, 0]}><Chute open={chuteK} r={3.0} to={[0.05, -0.25 - 3.2 * chuteK, 0]} f={f} /></group>
            </group>
          </>
        )}
        {f > parked + 2 && f < parked + 12 && <Glow at={[SEAT0[0] - 0.42, SEAT0[1] - 0.2, 0]} s={2.4} color="#ffd890" o={1 - (f - parked - 2) / 10} />}
        <Puff at={[SEAT0[0], SEAT0[1] + 1.2, 0]} k={f - parked - 2} color="#e8e4dc" s={0.6} seed="rw-gun" />
        {/* the rocket's smoke trail up from the jet */}
        {[0, 5, 10, 16, 22, 30, 38, 46, 54].map((d) => {
          const uu = Math.min(1, d / Math.max(20, open - 10 - rocket));
          const q = start;
          const at: V3 = [q[0] + (APEX[0] - q[0]) * Math.pow(uu, 1.2), q[1] + (APEX[1] - q[1]) * (1 - (1 - uu) * (1 - uu)) - 1.0, 0];
          return <Puff key={d} at={at} k={f - rocket - d} color="#eef0f1" s={0.9 + d * 0.02} seed={`rwp${d}`} />;
        })}
        {/* passing the hangar roof's height on "high": a ring of smoke where it crosses */}
        <Puff at={[climb[0] + 0.3, 12, 0]} k={f - high} color="#f4f4f2" s={1.2} seed="rw-high" />
      </group>
    </Field>
  );
};
export default Runway;
