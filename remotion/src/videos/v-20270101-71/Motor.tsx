// Motor: "मोटर अकेले खींचे, तो इतना बोझ उसे वहीं रोक दे,"
// Inside the machine room on top of the cut-open lift tower (roof off), the span down on its seats. "मोटर": close on the
// near drive motor as the brake lifts and it spins up, its coupling turning into the transfer gearbox. "अकेले": the
// what-if, the motor pulling the span alone: the camera slides along the motor to the gearbox as it loses speed under the
// load. "इतना": a plain cut out to what it pulls, the mainland tower from the south-east with the ropes running down to
// the span's end and the fixed rails meeting it: the span creeps up about a metre. "बोझ": the
// load bites, the span kicks back (a Jolt on the lift), then shudders, barely moving. "रोक": it stops dead and sags back
// onto its seats, the step closing (the reset, in plain sight, before the beat's end).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { CamNow, camPath, Jolt, k01, KS, motion, PambanWorld } from "./props";
import { Bridge, seaT, TowerSea } from "./shots";

const NEAR = { pos: [3.0, 37.4, 3.6] as V3, look: [0.3, 34.8, 1.6] as V3, fov: 40 };
const ALONG = { pos: [3.5, 37.7, 2.3] as V3, look: [0.1, 34.75, 0.9] as V3, fov: 40 };
/** the load: down at the span's end beside the near column, the rail joint at the foot of the frame and the span's
 * ropes climbing from its bracket up the column, so a few centimetres of lift show as a step at the joint */
// (bridge metres, shots.tsx: outside the mainland tower at x = −39 from the south-east, its ropes running down to the
// span's end at x ≈ −36, the fixed rails meeting it; the counterweights are out of sight inside the tower: the what-if)
const LOAD = { pos: [-19, 19, 42] as V3, look: [-37, 13.5, 0] as V3, fov: 44 };
const LOAD2 = { pos: [-21, 18, 38] as V3, look: [-37, 13, 0] as V3, fov: 44 };

const Motor: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const N = p.beat.frames;
  const t = seaT(p.beat.from, f, p.fps);
  const motor = m.at("मोटर", 2);
  const akele = Math.max(m.at("अकेले", Math.round(N * 0.22)), motor + 10);
  const bojh = Math.max(m.at("बोझ", Math.round(N * 0.5)), akele + 10);
  const rok = Math.max(m.at("रोक", Math.round(N * 0.7)), bojh + 10);
  // "इतना": the cut down to the load it is pulling (a few frames before "बोझ")
  const load = Math.max(akele + 14, bojh - 10);
  // the drum stops dead on "रोक", then the span sags back (done, with the brake on, before the last second)
  const sagAt = Math.max(rok + 2, Math.min(rok + 6, N - 50));
  const sagLen = 8;
  const brakeOn = sagAt + sagLen;

  // the span's rise: the motor spins up, then the load slows it to a crawl (speed in lift per frame)
  const speed = (g: number) => {
    if (g < motor) return 0;
    if (g < akele) return 0.0022 * k01(g, motor, 12);
    if (g < bojh) return 0.0022 - 0.0018 * k01(g, akele, 16);
    if (g < rok) return 0.0004 * (1 - k01(g, rok - 6, 6));
    return 0;
  };
  let peak = 0;
  for (let g = 0; g <= Math.min(f, rok); g++) peak += speed(g);
  // the strain: the drive judders back and forth while it crawls
  const strain = f >= bojh && f < sagAt ? Math.min(1, (f - bojh) / 6) * (f < rok ? 1 : 0.4) : 0;
  const judder = strain * 0.0025 * Math.sin(f * 1.9) * Math.sin(f * 0.7 + 1);
  const lift = Math.max(0, peak * (1 - k01(f, sagAt, sagLen)) + judder);
  // brake: released as it starts, applied again once the span is back on its seats
  const brake = k01(f, motor - 4, 6) * (1 - k01(f, brakeOn, 6));

  const pose = camPath(f, [
    KS(0, NEAR.pos, NEAR.look, NEAR.fov),
    KS(akele, ALONG.pos, ALONG.look, ALONG.fov, 22),
    // a plain cut on "इतना" down to the span's end it is trying to lift, then a slow push in that holds
    KS(load, LOAD.pos, LOAD.look, LOAD.fov, 1),
    KS(load + 1, LOAD2.pos, LOAD2.look, LOAD2.fov, Math.max(20, N - load - 1)),
  ], 22, 0.0, N);
  // the camera shudders with the straining drive
  const sh = strain * 0.02;
  const cam = {
    pos: [pose.pos[0] + sh * Math.sin(f * 2.3), pose.pos[1] + sh * Math.sin(f * 3.1 + 1), pose.pos[2] + sh * Math.sin(f * 2.7 + 2)] as V3,
    look: pose.look,
    fov: pose.fov,
  };
  return (
    <PambanWorld f={f} look={pose.look} shadowBox={f >= load ? 28 : 8}>
      <CamNow pose={cam} />
      {/* the load bites on "बोझ": the drum and ropes jerk back a few centimetres, then judder on */}
      <Jolt f={f} hit={bojh} amp={-0.01}>
        {(j) => (f >= load
          ? <Bridge lift={Math.max(0, lift + j)} t={t} approach={4} />
          : <TowerSea lift={Math.max(0, lift + j)} t={t} lock={0} brake={brake} cut />)}
      </Jolt>
    </PambanWorld>
  );
};
export default Motor;
