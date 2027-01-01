// Back: "पर लौटते पुल की पटरी ज़रा भी चूक गई, तो?"
// Cut to the bridge's mainland (−x) end from above the strait. "लौटते": wide, the raised span comes down between the
// towers toward the track. "पटरी": close at the joint inside the tower portal: the span's rail ends drop toward the fixed
// rail ends. "ज़रा" (what-if): the span lands a hand's width off to the south, a step at each rail joint. "चूक": medium on
// the joint: a train wheelset rolls along the fixed rails up to the step. "तो": its flange climbs the step and the wheels
// drop off the rails onto the span's sleepers with a jolt; then it resets in plain sight: the wheelset rolls back up onto
// its rails and away, and the span lifts a touch and slides back into line (the signal beat lets it settle).
// The offset is the real span moved sideways (PambanLift has no offset prop): the span's own group is shifted in z after
// each render (useSpanShift, pambanfx.tsx), so the rails, sleepers and girders all land off together.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { BevelGeometry } from "../../three/Bevel";
import { steel } from "../../three/materials";
import { CamNow, camPath, Jolt, k01, KS, motion, PambanWorld, PB, useSetRef, useSpanShift } from "./props";
import { Bridge, seaT, type View } from "./shots";

const WIDE_V: View = { pos: [-78, 40, 52], look: [-8, 13, 0], fov: 46 };
/** on the fixed track inside the tower's portal, looking along the rails at the joint and the span coming down onto it,
 * so a sideways step reads as a jog in each rail line; the wheelset rolls away from the camera up to it */
const CLOSE_V: View = { pos: [-44, 8.2, 1.4], look: [-35, 6.85, 0.1], fov: 40 };
/** a little higher and to the south on the fixed track, over the wheelset as it rolls up to the joint */
const MED_V: View = { pos: [-43, 8.9, 2.3], look: [-35.6, 6.8, 0], fov: 42 };

/** the span lands this far off to the south (+z), metres: a hand's width, readable in the close */
const OFF = 0.13;
const HALF = PB.gauge / 2;
const WR = 0.46;
/** the joint: where the span's rails begin at its mainland end */
const JOINT = -PB.span.halfLength;

/** a broad-gauge wheelset: two wheels with tread and flange (flanges inside), the axle and its axle boxes */
const Wheelset: React.FC<{ at: V3; spin: number; tilt: number }> = ({ at, spin, tilt }) => {
  const m = steel("#6d6a66");
  const dark = steel("#3b3936");
  return (
    <group position={at} rotation-x={tilt}>
      <group rotation-z={-spin}>
        {[-1, 1].map((s) => (
          <group key={s} position={[0, 0, s * (HALF + 0.02)]}>
            {/* tread */}
            <mesh material={m} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[WR, WR * 0.985, 0.14, 40]} /></mesh>
            {/* flange, on the inside of the rail */}
            <mesh material={m} rotation-x={Math.PI / 2} position={[0, 0, -s * 0.085]} castShadow><cylinderGeometry args={[WR + 0.035, WR + 0.035, 0.03, 40]} /></mesh>
            {/* web and hub, with spoke-like lightening holes shown by dark bosses */}
            <mesh material={dark} rotation-x={Math.PI / 2} position={[0, 0, s * 0.02]}><cylinderGeometry args={[WR * 0.82, WR * 0.82, 0.16, 32]} /></mesh>
            <mesh material={m} rotation-x={Math.PI / 2} position={[0, 0, s * 0.03]}><cylinderGeometry args={[0.16, 0.16, 0.24, 20]} /></mesh>
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <mesh key={k} material={m} position={[Math.cos(k * 1.047) * 0.27, Math.sin(k * 1.047) * 0.27, s * 0.1]}><BevelGeometry args={[0.06, 0.06, 0.03]} radius={0.01} /></mesh>
            ))}
          </group>
        ))}
        <mesh material={m} rotation-x={Math.PI / 2} castShadow><cylinderGeometry args={[0.09, 0.09, 2 * HALF + 0.5, 20]} /></mesh>
      </group>
      {/* axle boxes outside the wheels (they don't turn) */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={dark} position={[0, 0, s * (HALF + 0.3)]} castShadow><BevelGeometry args={[0.36, 0.34, 0.22]} radius={0.04} /></mesh>
      ))}
    </group>
  );
};

const Back: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const t = seaT(p.beat.from, f, p.fps);
  const lautte = m.at("लौटते", 2);
  const patri = Math.max(m.at("पटरी", 34), lautte + 12);
  const zara = Math.max(m.at("ज़रा", 52), patri + 10);
  const chook = Math.max(m.at("चूक", 64), zara + 6);
  const to = Math.max(m.at("तो", 86), chook + 12);
  // the reset: after the drop has been seen, finished a second before the beat ends
  const resetAt = Math.max(to + 16, Math.min(end - 34, to + 26));
  const resetLen = 16;
  const reset = k01(f, resetAt, resetLen);

  // the span: down from high on "लौटते", landing on "ज़रा", the what-if drifting it off to the side as it lands;
  // on the reset it lifts a few centimetres and slides back into line
  const down = k01(f, lautte, zara - lautte);
  const lift = (1 - down) + 0.03 * reset;
  const dz = OFF * k01(f, patri, zara - patri + 2) * (1 - reset);

  // the wheelset: rolls in on "चूक" to the step, climbs and drops on "तो", rolls back on the reset
  const x0 = JOINT - 4.2, xStep = JOINT - 0.22, xOver = JOINT + 0.12;
  // the wheelset rolls in from "भी" to the step, climbs it on "चूक" and is down on the sleepers by "गई", lying there
  // through "तो?" so the derailment is seen, not flashed
  const rollIn = zara + 6, hitStep = chook;
  const roll = k01(f, rollIn, hitStep - rollIn);
  const climb = k01(f, hitStep, 5);
  const fall = f < hitStep + 4 ? 0 : Math.min(1, ((f - hitStep - 4) / 5) ** 2);
  const off = (1 - reset);
  const xw0 = x0 + (xStep - x0) * roll + (xOver - xStep) * climb;
  const xw = xw0 + (JOINT - 5 - xw0) * reset;
  const yRail = PB.railTop + WR, ySleeper = PB.deck + WR;
  const yw = (yRail + 0.04 * climb * (1 - fall) + (ySleeper - yRail) * fall) * off + yRail * (1 - off);
  const zw = (-0.13 * fall) * off;
  const tilt = 0.1 * fall * off;
  const showWheel = f >= rollIn - 4;
  // a short jolt of the camera when it lands
  const jolt = f >= hitStep + 9 ? 0.05 * Math.exp(-(f - hitStep - 9) / 5) * Math.sin((f - hitStep - 9) * 1.9) : 0;

  const pose = camPath(f, [
    KS(0, WIDE_V.pos, WIDE_V.look, WIDE_V.fov),
    KS(lautte, [WIDE_V.pos[0] + 6, WIDE_V.pos[1] - 4, WIDE_V.pos[2] - 6], WIDE_V.look, WIDE_V.fov, Math.max(12, patri - lautte)),
    // a plain cut on "पटरी" onto the track (the path would pass through the tower)
    KS(patri, CLOSE_V.pos, CLOSE_V.look, CLOSE_V.fov, 1),
    KS(patri + 1, [CLOSE_V.pos[0] + 0.3, CLOSE_V.pos[1] + 0.15, CLOSE_V.pos[2] + 0.2], CLOSE_V.look, CLOSE_V.fov, Math.max(8, chook - patri - 1)),
    KS(rollIn, MED_V.pos, MED_V.look, MED_V.fov, 18),
    KS(resetAt, [MED_V.pos[0] - 0.8, MED_V.pos[1] + 0.3, MED_V.pos[2] + 0.6], [MED_V.look[0] - 0.6, MED_V.look[1], MED_V.look[2]], MED_V.fov, resetLen + 6),
  ], 22, 0.0, end);
  const cam = { ...pose, pos: [pose.pos[0], pose.pos[1] + jolt, pose.pos[2]] as V3 };

  const ref = useSetRef();
  useSpanShift(ref, dz, lift);
  const near = f >= patri + 8;
  return (
    <PambanWorld f={f} look={cam.look} shadowBox={near ? 14 : 90}>
      <CamNow pose={cam} />
      <group ref={ref}>
        <Bridge lift={lift} t={t} />
      </group>
      {/* it lands on the sleepers with a jolt (the flange over the step on "तो", down 9 frames later) */}
      {showWheel && (
        <Jolt f={f} hit={hitStep + 9} amp={0.035 * off} tilt={0.05 * off} pivot={[xw, yw - WR, zw]}>
          <Wheelset at={[xw, yw, zw]} spin={(xw - x0) / WR} tilt={tilt} />
        </Jolt>
      )}
    </PambanWorld>
  );
};
export default Back;
