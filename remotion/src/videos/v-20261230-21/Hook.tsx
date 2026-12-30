// Hook: "This Martin-Baker seat leaves the jet with no help from the pilot,"
// Frame 0 is the flash-forward: the seat already climbing out of the empty canopy frame on its rocket flame over the
// grey sea, big in the middle of the frame. "Martin-Baker": a white flash cuts to the whole jet racing low over the sea,
// spray behind it, the near side of its cockpit cut open and a MARTIN-BAKER label writing on beside the seat. "seat":
// the camera pushes in on the seat with the pilot strapped in it. "leaves": the canopy shudders and a dashed path draws
// straight up out of the cockpit. "help": the pilot's hands come off the stick and drop toward the yellow-and-black
// handle between his knees. "help": the camera leans down to his hands and the lit handle. "pilot": his hands close on it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Plume } from "../../three/daylight/rocket";
import { EjectSeat, Fighter, Glow, Panel, Puff, SeatRails } from "../../three/daylight/ejection";
import { GlowLine } from "../../three/Aero";
import { Label3D } from "../../three/Label3D";
import { Flash, HANDLE, HANDS, JET_AT, SEAT0, SEAT_CLOSE, SIDE, Sea, SeatAndPilot, Stick, camFlow, jw, k01 } from "./props";
import type { V3 } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const mb = m.at("martin-baker", 22);
  const seat = m.at("seat", 31);
  const leaves = m.at("leaves", 41);
  const help = m.at("help", 88);
  const pilot = m.at("pilot", 116);
  const flash = f < mb;

  if (flash) {
    // the flash-forward: the seat already 2 m out of the cockpit and still climbing on its flame, accelerating
    const rise = 2.0 + 0.045 * f + 0.0016 * f * f;
    // close enough that the seat and its flame fill the middle of the frame, the open cockpit just under them, the
    // camera rising with the seat
    const look: V3 = jw([3.0, 1.54 + rise - 0.55, 0]);
    const pose = camFlow(f, [{ at: 0, pos: jw([7.2, 1.54 + rise + 0.6, 5.2]), look, fov: 44 }], 22, 0.08);
    const flick = 0.85 + 0.15 * Math.sin(f * 2.3);
    return (
      <Sea f={f} pose={pose} focus={jw([3.1, 1.54 + rise, 0])}>
        <group position={JET_AT}>
          <Fighter f={f} plain shatter={1} burner={0.6} />
          <SeatRails glow={0.5} />
          <group position={[SEAT0[0], SEAT0[1] + rise, 0]} rotation-z={0.05}>
            <EjectSeat detail f={f} pull={1} rocket={1} />
            {[0.14, -0.14].map((z) => <group key={z} position={[-0.08, -0.25, z]} rotation-z={-0.1}><Plume f={f} k={1} r={0.08} len={1.9} seed={`hf${z}`} /></group>)}
            <Glow at={[-0.12, -0.75, 0]} s={2.6 * flick} color="#ffb050" o={0.9} />
          </group>
          {[0, 5, 10, 15, 20].map((d) => <Puff key={d} at={[SEAT0[0] - 0.15, SEAT0[1] + 1.4 + d * 0.06, 0]} k={f + 26 - d} color="#e9ecee" s={0.6} seed={`hfp${d}`} />)}
        </group>
      </Sea>
    );
  }

  // after the cut: the jet over the sea, the pilot in his seat; the camera cuts in on the whole jet, pushes in on the
  // seat on its word and on "help" leans down to his hands and the lit handle, where the next line pulls it
  const pose = camFlow(f, [
    { ...SIDE, at: mb, cut: true },
    { ...SEAT_CLOSE, at: seat, glide: 26 },
    { ...HANDS, at: help, glide: 22 },
  ], 22, 0.1);
  const close = f >= seat + 10;
  // the canopy shudders on "leaves"
  const shake = f > leaves && f < leaves + 26 ? Math.abs(Math.sin((f - leaves) * 1.3)) * 0.03 * (1 - (f - leaves) / 26) : 0;
  // hands: on the stick, then down toward the handle on "help", closing on it as the pilot is named
  const hands = 0.75 * k01(f, help, 16) + 0.17 * k01(f, pilot, 10);
  const up = k01(f, leaves, 16);
  return (
    <Sea f={f} pose={pose} focus={close ? (f >= help ? jw([3.45, 1.95, 0]) : jw([3.2, 2.1, 0])) : null} overlay={<Flash k={1 - (f - mb) / 8} />}>
      <group position={JET_AT}>
        <Punch f={f} hit={leaves} at={[3.2, 2.4, 0]} amt={0.012}>
          <Fighter f={f} plain cut={1} ghost={0.2} canopy={shake} burner={0.55 + 0.05 * Math.sin(f * 0.9)} />
        </Punch>
        <SeatRails />
        <Panel f={f} />
        <Stick />
        <group position={SEAT0}><SeatAndPilot f={f} hands={hands} /></group>
        {/* the way out: a dashed path drawn straight up out of the cockpit */}
        <GlowLine points={Array.from({ length: 16 }, (_, i) => [SEAT0[0] - 0.1, SEAT0[1] + 1.5 + i * 0.45, 0] as V3)} k={up} color="#ffd23a" width={9} dashed dash={0.3} gap={0.2} flow={f * 0.02} opacity={1 - k01(f, pilot + 4, 6)} />
        {/* the yellow handle picked out as the hands come down to it, and held lit while he grips it */}
        {f > help && <Glow at={HANDLE} s={0.32 + 0.08 * Math.sin(f * 0.4) + 0.25 * (1 - k01(f, help, 14))} color="#ffd23a" o={0.75 * k01(f, help, 8)} />}
      </group>
      <Label3D at={jw([SEAT0[0] - 0.3, SEAT0[1] + 1.3, 0.3])} offset={[-0.8, 1.0, 0]} align="right" text="MARTIN-BAKER" start={mb + 2} end={leaves + 10} px={50} />
      <Label3D at={jw(HANDLE)} offset={[0.7, -0.55, 0.4]} text="FIRING HANDLE" start={help + 4} px={48} />
    </Sea>
  );
};
export default Hook;
