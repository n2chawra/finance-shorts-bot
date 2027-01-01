// Signal: "इसलिए जुड़ने तक, सिग्नल लाल।"
// Match from the joint onto the same set, wide through the mainland tower's portal over the joint, back along the
// approach spans. "इसलिए": the Rameswaram train, far back at the start of the bridge, brakes to a stop short of the home signal
// (its brake blocks clamped). "जुड़ने": in the foreground the span settles the last few centimetres onto its seats, its
// rails in line with the fixed rails. "सिग्नल": cut close on the signal head: its red lamp glows; from the post's junction box
// a cable runs away along the cable trough toward the tower's machine room. "लाल": medium from beside the waiting engine:
// the signal, the cable trailing off along the bridge to the tower; red holds, and once the span is down and joined the
// green lamp lights.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import type { V3 } from "../../three/daylight/stage";
import { BevelGeometry } from "../../three/Bevel";
import { paintedMetal } from "../../three/materials";
import { BridgeSignal, CamNow, camPath, k01, KS, motion, PambanTrain, PambanWorld, PB, SIGNAL_AT, TroughCable } from "./props";
import { Bridge, seaT, type View } from "./shots";

/** through the mainland tower's portal, over the span's joint, back along the approach spans to the waiting train */
const WIDE_V: View = { pos: [-14, 24, 2.5], look: [-70, 2, 0], fov: 46 };
/** the signal head (lamps face +z, the south side) */
const HEAD: V3 = [SIGNAL_AT[0], SIGNAL_AT[1] + 5.3, SIGNAL_AT[2]];
const CLOSE_V: View = { pos: [HEAD[0] + 1.3, HEAD[1] + 1.2, HEAD[2] + 4.3], look: [HEAD[0], HEAD[1] - 0.15, HEAD[2]], fov: 40 };

/** where the train stops: its nose short of the signal */
const STOP = SIGNAL_AT[0] - 3.5;

/** the signal's cable: from the junction box at the post's foot along the cable trough to the tower, up its column to
 * the machine room on top */
const CABLE: V3[] = [
  [SIGNAL_AT[0] + 0.55, PB.deck - 0.05, SIGNAL_AT[2] + 0.1],
  [SIGNAL_AT[0] + 1.1, PB.deck - 0.2, -2.75],
  [-43.2, PB.deck - 0.2, -2.75],
  [-41.9, PB.deck - 0.55, -3.9],
  [-41.15, PB.deck - 0.5, -4.6],
  [-41.15, PB.towerTop - 0.3, -4.6],
  [-39.9, PB.towerTop + 0.9, -4.15],
];

const Signal: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const t = seaT(p.beat.from, f, p.fps);
  const islie = m.at("इसलिए", 2);
  const judne = Math.max(m.at("जुड़ने", 18), islie + 8);
  const signal = Math.max(m.at("सिग्नल", 38), judne + 10);
  const laal = Math.max(m.at("लाल", 54), signal + 2);
  // "लाल" is heard until about 14 frames after its mark (the voice ends there): red holds through the whole word and
  // the green lamp lights only after it, with a few frames of green before the beat ends
  const green = Math.max(laal + 17, Math.min(judne + 33, end - 8));

  // the span's last few centimetres onto its seats on "जुड़ने"
  const lift = 0.03 * (1 - k01(f, judne, 12));
  // the train braking to a stop: from 12 m back, stopped by "जुड़ने" + a little
  const stopK = k01(f, islie - 10, Math.max(20, judne + 8 - islie));
  const nose = STOP - 12 * (1 - stopK) ** 2;
  const braking = f < judne + 14 ? 1 : 0.85;

  const pose = camPath(f, [
    KS(0, WIDE_V.pos, WIDE_V.look, WIDE_V.fov),
    KS(judne, [WIDE_V.pos[0] - 4, WIDE_V.pos[1] - 2, WIDE_V.pos[2] + 0.5], [WIDE_V.look[0] + 3, WIDE_V.look[1] + 0.5, WIDE_V.look[2]], WIDE_V.fov, 14),
    // a plain cut to the signal head on "सिग्नल" (a new place); it holds there, drifting in a little, through "लाल" and
    // the change to green, so the red lamp is the picture of the whole word
    KS(signal, [CLOSE_V.pos[0] + 0.6, CLOSE_V.pos[1] + 0.35, CLOSE_V.pos[2] + 1.6], CLOSE_V.look, CLOSE_V.fov, 1),
    KS(signal + 1, CLOSE_V.pos, CLOSE_V.look, CLOSE_V.fov, Math.max(12, end - signal - 1)),
  ], 22, 0.0, end);

  const near = f >= signal + 6;
  return (
    <PambanWorld f={f} look={pose.look} shadowBox={near ? 30 : 110}>
      <CamNow pose={pose} />
      <Bridge lift={lift} t={t} approach={8}>
        {/* the lamp flares as it lights: red on "सिग्नल", green once the span is joined */}
        <BridgeSignal aspect={f >= green ? "green" : "red"} hit={f >= green ? green : f >= laal ? laal : signal} f={f} />
        {/* the post's junction box */}
        <mesh material={paintedMetal("#5d6468")} position={[SIGNAL_AT[0] + 0.5, PB.deck + 0.2, SIGNAL_AT[2] + 0.1]} castShadow>
          <BevelGeometry args={[0.35, 0.5, 0.3]} radius={0.03} />
        </mesh>
        <TroughCable pts={CABLE} />
        <PambanTrain nose={nose} coaches={2} roll={nose} brake={braking} t={f} />
      </Bridge>
    </PambanWorld>
  );
};
export default Signal;
