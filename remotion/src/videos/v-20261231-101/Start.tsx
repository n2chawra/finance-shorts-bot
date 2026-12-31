// Start: "So at low speed, a seat like his starts the parachute while still leaving the cockpit,"
// Back at the cockpit through the glass skin, slowed: on "low" the picture runs back and the seat slides up its rails
// again; on "starts" (close on the pack) a small charge flashes at the head box; on "parachute" the small pilot chute
// and the lines pull out, orange; on "still" the seat is only half out of the cockpit as the lines run out; on
// "leaving" (medium) the seat clears the cockpit rim with the parachute already streaming above it.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus } from "../../three/index";
import { Chute, Glow } from "../../three/daylight/ejection";
import { F16 } from "../../three/daylight/f16";
import { add3, EJECT_ALT, FieldStage, IllTag, Jet, jetPoint, k01, lerp, pulse, SEAT, shot } from "./props";

const Start: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const starts = m.at("starts", 30);
  const chute = m.at("parachute", 44);
  const leaving = m.at("leaving", 72);
  const low = m.at("low", 11);
  // the picture runs back on "low": the seat, high on its rails, slides back down into the cockpit, then creeps up
  // again in slow motion for the rest of the line
  const back = k01(f, low, 12);
  const creep = lerp(0.15, 2.4, k01(f, low + 12, m.end - low - 12, (x) => x));
  const rise = f < low + 12 ? lerp(2.6, 0.15, back) : creep;
  const lines = k01(f, chute, 30);
  const head = jetPoint([SEAT[0] - Math.sin(0.3) * (rise + 1.3), SEAT[1] + Math.cos(0.3) * (rise + 1.3), 0]);
  // medium on the glass cockpit; close on the head box as the charge fires; back to medium as the seat clears the rim
  // with the lines streaming above it (every key follows the seat, so it never leaves the frame)
  const side: [number, number, number] = [0.34, 0.3, 0.89];
  const keys = [
    shot(0, add3(jetPoint([F16.cockpit - 0.2, F16.hip + 0.9, 0]), [0, 0.15 * rise, 0]), side, 13),
    shot(starts, add3(jetPoint([F16.cockpit - 0.2, F16.hip + 0.9, 0]), [0, 0.15 * rise, 0]), side, 13),
    shot(starts + 18, add3(head, [0.2, 0.3, 0]), side, 6.2),
    shot(leaving, add3(head, [0.2, 0.3, 0]), side, 6.2),
    shot(leaving + 24, add3(head, [-0.5, 0.9, 0]), [0.34, 0.24, 0.91], 12),
  ];
  return (
    <FieldStage f={f} alt={EJECT_ALT + 1} slide={f * 0.2} overlay={<IllTag />}>
      <Camera3D keys={keys} seed="v101-start" />
      <Focus at={head} range={8} />
      <Jet f={300 + Math.round(f * 0.25)} hit={starts} canopy={2.6} see={0.85} rails={0.6} pull={1} rocket={0.9} rise={rise} />
      {pulse(f, starts, 8) > 0 && <Glow at={head} s={2 * pulse(f, starts, 8)} color="#ffe2a8" o={0.9} />}
      {/* the small pilot chute, already round, pulling the main canopy out of the head box as an orange-and-white
          streamer on its lines: the one cause, lit orange */}
      {lines > 0.02 && (
        <group position={head}>
          <group position={[-1.3 * lines, 4.6 * lines + 0.4, 0]} rotation-z={0.27}>
            <Chute open={0.75 + 0.2 * Math.sin(f * 0.6)} r={0.6} to={[1.3 * lines * 0.96 - 0.12, -4.6 * lines * 0.96, 0]} a="#ffffff" b="#ff7a1a" f={f} />
          </group>
          {Array.from({ length: 8 }, (_, i) => {
            const k = (i + 0.5) / 8;
            const wave = 0.08 * Math.sin(f * 0.8 - i);
            return (
              <mesh key={i} position={[-1.3 * lines * k * 0.85 + wave, 4.6 * lines * k * 0.85, 0]} rotation-z={0.27}>
                <boxGeometry args={[0.16 + 0.1 * (1 - k), 0.62 * lines, 0.12]} />
                <meshStandardMaterial color={i % 2 ? "#ff7a1a" : "#f4f4ee"} emissive="#ff7a1a" emissiveIntensity={i % 2 ? 0.35 : 0} roughness={0.8} />
              </mesh>
            );
          })}
        </group>
      )}
      {f >= leaving && <Glow at={jetPoint([SEAT[0], SEAT[1] + 1.0, 0.9])} s={0.6} color="#ffffff" o={0.3} />}
    </FieldStage>
  );
};
export default Start;
