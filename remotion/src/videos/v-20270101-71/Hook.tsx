// Hook: "पम्बन पुल पर पटरी ही समुद्र से ऊपर उठ जाती है,"
// Frame 0 is the flash-forward: low over the Palk Strait from the south-east, the whole span already high between the two
// grey towers against the sky, water dripping off its underside, a fishing boat sliding in under it; the camera drifts in
// from the first frame. On "पम्बन" (by its end) the story starts: the driver's seat of a train on the approach spans
// (shots.tsx DRIVER), the rails running ahead over the sea to the span between the towers. "पटरी": the camera glides low
// along the rails toward the towers, the sleepers flicking past under it. "समुद्र": it cranes up and back to a low wide
// from the south-west, the line of piers across the sea and the two towers, and lands there. "उठ": held on that wide (a
// slow push only), the middle span with its rails rises straight up between the towers with a jolt as it starts, water
// dripping off its underside; "जाती": it hangs high over the open gap, the fixed rails ending short of it.
import React from "react";
import { random } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, ChannelBoat, Jolt, k01, KS, motion, PambanWorld, PB, SourceLine, spanY } from "./props";
import { Bridge, DRIVER, seaT, type View } from "./shots";

/** frame 0, the flash: low over the water south-east of the channel, the whole raised span between its two towers
 * against the sky, the open gap under it and a boat sliding in below, all above the captions */
const FLASH0: View = { pos: [98, 7.5, 58], look: [-4, 13, 0], fov: 44 };
const FLASH1: View = { pos: [92, 8.2, 52], look: [-4, 13.6, 0], fov: 44 };
/** low along the rails toward the towers, looking a little down so the sea fills the lower frame */
const RAILS: View = { pos: [-98, 12.6, 1.0], look: [-30, 5.5, 0], fov: 46 };
/** the lift section from the south-west, low enough that the span rises against the towers and the sky */
const WIDE_SW: View = { pos: [-104, 22, 74], look: [-6, 15, 0], fov: 46 };
/** held through the rise, pushing in a little; the train beat opens on exactly this pose (match) */
export const HOOK_END: View = { pos: [-90, 20.5, 62], look: [-6, 16.5, 0], fov: 46 };

/** water streaming off the span's underside: thin streaks falling to the sea, seeded, a pure function of time */
const Drips: React.FC<{ y: number; t: number; n?: number }> = ({ y, t, n = 70 }) => {
  const mat = React.useMemo(() => ({ color: "#e4f0f1", transparent: true, opacity: 0.75, roughness: 0.15 }), []);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: string) => random(`pambandrip|${i}|${k}`);
        const x = -34 + 68 * r("x"), z = (r("z") - 0.5) * 7;
        const fall = Math.sqrt((2 * y) / 9.81);
        const per = fall + 0.2 + 0.6 * r("p");
        const s = (((t + r("o") * per) % per) + per) % per;
        if (s > fall) return null;
        const h = y - 0.5 * 9.81 * s * s;
        const v = 9.81 * s;
        const len = 0.5 + Math.min(2.2, v * 0.08);
        return (
          <mesh key={i} position={[x, h, z]}>
            <cylinderGeometry args={[0.05, 0.05, len, 4]} />
            <meshStandardMaterial {...mat} />
          </mesh>
        );
      })}
    </group>
  );
};

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const t = seaT(p.beat.from, f, p.fps);
  const end = p.beat.frames;
  const pamban = m.at("पम्बन", 2);
  const patri = Math.max(m.at("पटरी", 24), pamban + 12);
  const samudra = Math.max(m.at("समुद्र", 44), patri + 12);
  const uth = Math.max(m.at("उठ", 66), samudra + 12);
  // the flash: about a second, no longer than the first word
  const flashEnd = Math.min(patri - 4, Math.max(18, pamban + 14));

  if (f < flashEnd) {
    // frame 0: the span already up, dripping, a boat sliding in under it; the camera drifts in from the first frame
    const pose = camPath(f, [KS(0, FLASH0.pos, FLASH0.look, FLASH0.fov), KS(1, FLASH1.pos, FLASH1.look, FLASH1.fov, flashEnd + 6)], 22, 0, flashEnd);
    return (
      <>
        <PambanWorld f={f} look={pose.look} shadowBox={70}>
          <CamNow pose={pose} />
          <Bridge lift={1} t={t} approach={6}>
            <Drips y={PB.underside + spanY(1)} t={t} />
            <ChannelBoat k={0.47 + 0.003 * f} f={f} />
          </Bridge>
        </PambanWorld>
        <SourceLine p={p} />
      </>
    );
  }

  // the driver's view, along the rails, then out to the wide on "समुद्र", which lands and holds (a slow push only) while
  // the span with its rails rises on "उठ" and hangs over the open gap on "जाती"
  const pose = camPath(f, [
    KS(flashEnd, DRIVER.pos, DRIVER.look, DRIVER.fov),
    KS(patri, RAILS.pos, RAILS.look, RAILS.fov, Math.max(14, samudra - patri + 4)),
    KS(samudra, WIDE_SW.pos, WIDE_SW.look, WIDE_SW.fov, Math.max(16, uth - samudra - 2)),
    KS(uth - 2, HOOK_END.pos, HOOK_END.look, HOOK_END.fov, Math.max(12, end - uth + 2)),
  ], 22, 0, end);
  // the span rises on "उठ", fully up just before the beat ends
  const riseLen = Math.max(14, Math.min(22, end - 4 - uth));
  const rise = k01(f, uth, riseLen);
  const wide = f >= samudra;
  return (
    <>
      <PambanWorld f={f} look={pose.look} shadowBox={wide ? 110 : 70}>
        <CamNow pose={pose} />
        {/* the span kicks as its drive takes it off the seats on "उठ" (about 0.4 m up and back), then rises smoothly */}
        <Jolt f={f} hit={uth} amp={0.025}>
          {(j) => {
            const lift = Math.max(0, rise + j);
            return (
              <Bridge lift={lift} t={t} approach={6}>
                {f >= uth && <Drips y={PB.underside + spanY(lift)} t={t} />}
              </Bridge>
            );
          }}
        </Jolt>
      </PambanWorld>
      <SourceLine p={p} />
    </>
  );
};
export default Hook;
