// Hook: "This Thunderbirds F-sixteen is far too low for a parachute."
// Frame 0 flashes forward (first_ten.flash_from = throw) for about half a second: the seat already riding its rocket
// flame up above the nose-high jet. Then beside the jet low over the high-desert airfield: on "Thunderbirds" the name tag
// writes on by the nose; on "low" the camera falls back so the grass and the jet's huge shadow show just below it; on
// "parachute" the camera goes close on the cockpit: his helmet turns in the gold canopy, the pack still packed behind his
// head, and his gloved hands close on the yellow handle.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Label3D } from "../../three/index";
import { F16 } from "../../three/daylight/f16";
import { add3, CutFlash, EJECT_ALT, FieldStage, FreeSeat, IllTag, Jet, jetPoint, k01, seatAt, shot } from "./props";

const FLASH = 16;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const name = m.at("thunderbirds", 4);
  const low = m.at("low", 20);
  const out = m.at("parachute", m.end - 20);
  if (f < FLASH) {
    const up = 8 + f * 0.5;
    const s0 = seatAt(8);
    // close beside the seat as it rides its flame up off the jet's back, the jet's spine and tail just below
    return (
      <FieldStage f={f} alt={EJECT_ALT - 4 - f * 0.2} slide={f * 1.1} overlay={<IllTag />}>
        <Camera3D keys={[shot(0, add3(s0, [-0.6, -3.2, 0]), [0.45, 0.05, 0.89], 15, 40), shot(FLASH, add3(seatAt(up), [-0.6, -3.6, 0]), [0.45, 0.05, 0.89], 14, 40)]} seed="v101-flash" />
        <Jet f={f + 400} at={[0, -f * 0.15, 0]} canopy={2} seat={false} />
        <FreeSeat f={f + 400} at={seatAt(up)} rocket={1} smoke={0.8} />
      </FieldStage>
    );
  }
  // mushing down: the ground rises toward the jet the whole line
  const alt = EJECT_ALT + 9 - (f - FLASH) * 0.05;
  // medium beside the jet; on "low" fall back and down so the grass fills the frame just under it; on "parachute" cut
  // close on the cockpit from above, his helmet and hands in the canopy
  const keys = [
    shot(FLASH, [0.3, 1.4, 0], [0.42, 0.12, 0.9], 32),
    shot(low, [0.3, 1.4, 0], [0.42, 0.12, 0.9], 32),
    // far off to the side on a long lens: the jet just above the grass and the runway, the ground filling the frame under it
    shot(low + 24, [0, -alt * 0.3, 0], [0.3, 0.03, 0.95], 190, 22, { ease: (x) => 1 - Math.pow(1 - x, 3) }),
    shot(out, jetPoint([F16.cockpit + 0.2, F16.hip + 0.7, 0]), [0.32, 0.5, 0.8], 8.5, 38, { cut: true }),
  ];
  return (
    <FieldStage f={f} alt={alt} slide={-150 + f * 1.1} overlay={<><IllTag /><CutFlash f={f} at={[out]} /></>} dof={f >= out ? 0.08 : 0.02}>
      <Camera3D keys={keys} seed="v101-hook" />
      <Focus at={f >= out ? jetPoint([F16.cockpit, F16.hip + 0.7, 0]) : [1.5, 1.6, 0]} range={f >= out ? 6 : 40} />
      <Jet f={f} hit={[low, out]} nose={0.3 + 0.03 * Math.sin(f / 9)} roll={0.04 * Math.sin(f / 13)} pull={0.5 * k01(f, out + 2, 10)} />
      <Label3D at={jetPoint([6.2, 1.6, 0.6])} offset={[1.5, -3.4, 1]} text="THUNDERBIRDS" sub="the Air Force's air show team" start={name} end={low + 4} px={58} dot={0.1} />
      {/* the jet's shadow on the grass grows as the ground comes up (a dark blot, softer when high) */}
      <mesh position={[f * 0 + 1, -alt + 0.05, 2]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[7 + 2 * k01(f, low, 30), 32]} />
        <meshBasicMaterial color="#2a2418" transparent opacity={0.28 + 0.12 * k01(f, low, 30)} depthWrite={false} />
      </mesh>
    </FieldStage>
  );
};
export default Hook;
