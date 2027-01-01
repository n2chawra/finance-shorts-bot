// Payoff: "यानी ये {fact3} का पुल, मोटर नहीं, नीचे गिरते दो वज़न उठाते हैं।"
// Cut back out over the Palk Strait, east of the bridge and a little south, looking along it between the towers.
// "यानी": wide, the span high between the towers, a fishing boat coming up the channel under it; a painted plate on the
// span's south truss carries its weight (params.fig.weight). "पुल": the span hangs steady as the boat passes under it
// and clears it. "मोटर": cut close into the cut-open machine room on a tower (pambantower.tsx's own frame): the motors
// turn only a little, the brake released. "गिरते": cut back to the mainland tower from the south: its lattice turns
// glass-like and inside the near column the counterweight hangs low, near the bottom. "दो": pull out wide along the
// bridge: both towers glass-like, a counterweight low in each, and the span starts down as the two weights climb.
// The towers' see-through: PambanLift has no prop for it, so after each render the tower paint of its two tower groups is
// swapped for a glass-like material of our own (useGlassTowers); the counterweights, ropes, sheaves' trim and cabins stay
// solid (useGlassTowers, pambanfx.tsx).
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { CamNow, camPath, ChannelBoat, k01, KS, motion, PambanWorld, PB, PT, SourceLine, spanY, Tag, useGlassTowers, useSetRef } from "./props";
import { Bridge, TowerSea, faceCam, seaT, type View } from "./shots";

type Params = { fig?: { weight?: string } };

const WIDE_V: View = { pos: [92, 40, 46], look: [0, 15, 0], fov: 40 };
const WIDE_END: View = { pos: [120, 52, 50], look: [0, 15, 0], fov: 42 };
/** the mainland tower from the south, its near column and the counterweight inside it */
const GLASS_V: View = { pos: [-17, 30, 46], look: [-38, 16, 4], fov: 44 };
/** in pambantower.tsx's frame: above the cut-open machine room, from the span side, looking down at the motors */
const MOTOR_V: View = { pos: [8, 41, 8], look: [-0.2, 35.2, 0.8], fov: 42 };

/** the plate on the span's south truss, between the chords (span down; add the lift) */
const PLATE: V3 = [4, PB.span.bottomChord + 6.2, PB.span.trussZ + 0.5];

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const t = seaT(p.beat.from, f, p.fps);
  const fig = (p.beat.params as Params).fig ?? {};
  const yaani = m.at("यानी", 2);
  const pul = Math.max(m.at("पुल", 30), yaani + 12);
  const ka = Math.min(Math.max(m.at("का", yaani + 8), yaani + 4), pul - 2);
  const motor = Math.max(m.at("मोटर", 46), pul + 10);
  const girte = Math.max(m.at("गिरते", 80), motor + 18);
  const doo = Math.max(m.at("दो", 100), girte + 12);

  // the span: high until "दो", then starting down as the weights climb (a quarter of the way by the end)
  const lift = 1 - 0.25 * k01(f, doo + 2, Math.max(20, end - doo - 8));
  // the boat: coming up the channel from the south, under the span on "पुल", then on north
  const boat = 0.42 + 0.15 * (f / Math.max(1, end));
  const glassK = k01(f, girte, 14);
  const ref = useSetRef();
  useGlassTowers(ref, f >= girte ? glassK : 0);

  if (f >= motor && f < girte) {
    // the machine room, cut open: the motors barely turn (a few centimetres of rope), the brake released
    const k = k01(f, motor + 2, girte - motor);
    const pose = camPath(f, [
      KS(motor, MOTOR_V.pos, MOTOR_V.look, MOTOR_V.fov),
      KS(motor + 1, [MOTOR_V.pos[0] - 1.4, MOTOR_V.pos[1] - 0.8, MOTOR_V.pos[2] - 1.2], [MOTOR_V.look[0] + 0.3, MOTOR_V.look[1] - 0.2, MOTOR_V.look[2] + 0.4], MOTOR_V.fov, Math.max(12, girte - motor - 2)),
    ], 22, 0.0, end);
    return (
      <PambanWorld f={f} look={PT.motors} shadowBox={14}>
        <CamNow pose={pose} />
        <TowerSea lift={1 - 0.002 * k} t={t} brake={k01(f, motor, 6)} />
      </PambanWorld>
    );
  }

  const L = spanY(lift);
  const plate: V3 = [PLATE[0], PLATE[1] + L, PLATE[2]];
  const keys = f < motor
    ? [
      KS(0, WIDE_V.pos, WIDE_V.look, WIDE_V.fov),
      KS(yaani, [WIDE_V.pos[0] - 6, WIDE_V.pos[1] - 2, WIDE_V.pos[2] - 4], [WIDE_V.look[0], WIDE_V.look[1] + 1, WIDE_V.look[2]], WIDE_V.fov, Math.max(14, pul - yaani)),
      KS(pul, [WIDE_V.pos[0] - 14, WIDE_V.pos[1] - 4, WIDE_V.pos[2] - 2], [WIDE_V.look[0] - 2, WIDE_V.look[1] + 2, WIDE_V.look[2]], WIDE_V.fov, Math.max(14, motor - pul)),
    ]
    : [
      KS(girte, [GLASS_V.pos[0] + 2, GLASS_V.pos[1] + 1, GLASS_V.pos[2] + 3], GLASS_V.look, GLASS_V.fov),
      KS(girte + 1, GLASS_V.pos, GLASS_V.look, GLASS_V.fov, Math.max(10, doo - girte - 1)),
      KS(doo, WIDE_END.pos, WIDE_END.look, WIDE_END.fov, 26),
    ];
  const pose = camPath(f, keys, 22, 0.0, end);
  return (
    <AbsoluteFill>
      <PambanWorld f={f} look={pose.look} shadowBox={f >= girte && f < doo ? 60 : 110}>
        <CamNow pose={pose} />
        <group ref={ref}>
          <Bridge lift={lift} t={t} />
        </group>
        <ChannelBoat k={boat} f={f} />
        <Tag at={plate} w={12} ry={faceCam(plate, pose.pos)} text={fig.weight ?? ""} bg="#c8861a" f={f} hit={ka} />
      </PambanWorld>
      <SourceLine p={p} />
    </AbsoluteFill>
  );
};
export default Payoff;
