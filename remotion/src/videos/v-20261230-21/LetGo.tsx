// LetGo: "Then it lets go: the big chute opens, the empty seat tumbles away."
// The same sky, lower, the sea's swell close below. "lets": the harness clips spring open and the pilot slides out of
// the seat. "big": the drogue drags a big orange-and-white main chute out of the head box and it blooms open over him,
// the camera pulling back to hold it all. "empty": the pilot swings under the open chute, the empty seat dropping away
// beside him. "tumbles": the empty seat tumbles away toward the sea, getting small.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Chute, EjectSeat, Glow, Pilot } from "../../three/daylight/ejection";
import { Sea, add, camFlow, k01, mix } from "./props";
import type { V3 } from "./props";

const LetGo: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const lets = m.at("lets", 18);
  const big = m.at("big", 41);
  const empty = m.at("empty", 72);
  const tumbles = m.at("tumbles", 88);
  const P: V3 = [0.02 * f, 34 - 0.12 * f, 0]; // the pilot's hips
  const k = k01(f, lets, 12);
  // the empty seat drops away under the slowing pilot: slowly at first, so the eye can follow it tumble
  const fall = (f > lets ? 0.0005 * (f - lets) ** 2 : 0) + (f > tumbles ? 0.001 * (f - tumbles) ** 2 : 0);
  const seat: V3 = add(P, [-0.35 * k, -0.18 - 0.25 * k - fall, -0.2 * k + (f > empty ? 0.02 * (f - empty) : 0)]);
  const roll = f > lets ? 0.03 * (f - lets) + (f > tumbles ? 0.0012 * (f - tumbles) ** 2 : 0) : 0;
  const mk = k01(f, big, 18);
  const hang = k01(f, big + 4, 20);
  const M = add(P, [-0.2, 1.3 + 4.2 * mk, 0]);
  const drogue = mix(add(P, [-0.6, 4.4, 0]), add(M, [0, 2.9, 0]), mk);
  const sway = Math.sin(f * 0.09) * 0.1 * k01(f, empty, 16);
  // medium on the pilot as the clips open; back on "big" to hold the chute blooming over him and the seat under him;
  // on "tumbles" the camera tilts down after the empty seat as it tumbles away below his boots
  const pose = camFlow(f, [
    { at: 0, pos: add(P, [4.0, 1.2, 6.5]), look: add(P, [0, 1.2, 0]), fov: 44 },
    { at: big, pos: add(P, [4.8, 0.8, 9.8]), look: add(P, [-0.1, 1.7, 0]), fov: 46, glide: 26 },
    { at: empty, pos: add(P, [5.8, -0.6, 11.6]), look: mix(add(P, [0, 1.2, 0]), seat, 0.4), fov: 46, glide: 26 },
    { at: tumbles, pos: add(P, [6.6, -1.6, 13.0]), look: mix(add(P, [0, 0.4, 0]), seat, 0.45), fov: 48, glide: 26 },
  ], 22, 0.1);
  return (
    <Sea f={f} pose={pose} spray={0} speed={0.2} focus={f < big ? add(P, [0, 0.5, 0]) : f > tumbles ? seat : null}>
      <group position={seat} rotation-z={roll} rotation-x={roll * 0.4}><EjectSeat detail f={f} pull={1} pilot={false} /></group>
      <group position={P} rotation-z={sway}>
        <Punch f={f} hit={big + 14} at={[0, 0.6, 0]} amt={0.08}><Pilot detail pull={1 - hang} hang={hang} /></Punch>
      </group>
      {f > lets && f < lets + 12 && [0.14, -0.14].map((z) => <Glow key={z} at={add(P, [0.2, 0.12, z])} s={0.4 * (1 - (f - lets) / 12)} color="#ffffff" o={0.9} />)}
      {/* the drogue, then the main chute it drags out of the head box */}
      <group position={drogue}><Chute open={1} r={0.75} to={mk > 0.05 ? [0, -1.9, 0] : [seat[0] - drogue[0] - 0.26, seat[1] - drogue[1] + 1.44, 0]} a="#f2f2ee" b="#ff7a1a" f={f} /></group>
      {mk > 0.02 && (
        <group position={M} rotation-z={sway * 0.5}>
          <Chute open={k01(f, big + 3, 18)} r={3.4} to={[0.15, -0.25 - 4.2 * mk, 0]} f={f} />
        </group>
      )}
    </Sea>
  );
};
export default LetGo;
