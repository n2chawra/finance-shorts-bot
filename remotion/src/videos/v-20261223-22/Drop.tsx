// Drop (payoff): "That shove snaps its arm out of a spring-held bracket, and the blade drops below the table."
// The same side-on cutaway, the arm a little down on its pivot, the hot dog on the table above the slot. "shove": the
// downward arrow at the axle hits the arm. "snaps": the spring-held bracket under the arm snaps away. "arm": the arm
// swings down on its pivot. "bracket": the bracket's spring flicks, empty. "drops" (close on the slot): the blade sinks
// through the slot. "below": its top passes under the glowing tabletop line, the hot dog above an empty slot. "table"
// (medium on the cabinet): spin arrows run down the arm: the blade's spin did the pulling.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { bladeCentre, Camera3D, Focus, glow, HotDog, LATCH, Label3D, SAW, TableSaw, TECH } from "../../three/index";
import { Arrow, camKeys, HOTDOG_Y, IllTag, keys, k01, q, SIDE, StudioStage, TableLine, TOUCH_X } from "./props";

const Drop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const shove = m.at("shove", 17);
  const snaps = m.at("snaps", 25);
  const arm = m.at("arm", 42);
  const bracket = m.at("bracket", 82);
  const drops = m.at("drops", 114);
  const below = m.at("below", 122);
  const table = m.at("table", 138);
  const drop = keys(f, [[0, 0.22], [arm, 0.26], [drops, 0.8], [below + 6, 1]]);
  const latch = k01(f, snaps, 5, (x) => 1 - (1 - x) * (1 - x));
  const c = bladeCentre(drop);
  const chev = k01(f, table, 8);
  return (
    <StudioStage f={f} motes={[0, 0.7, 0]} overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, SIDE)} seed="v2322-drop" drift={0.003} />
      <Focus at={f < drops ? SIDE.latchB!.look : f < table ? SIDE.slotB!.look : SIDE.cabinetB!.look} range={0.5} />
      <TableSaw see={1} fence={false} ext={false} drop={drop} blade={0.6 * drop} brake={1} marks={1} latch={latch} f={f} hit={[shove, snaps]} />
      <Arrow at={[c[0], c[1] + 0.09, -0.08]} dir={[0, -1]} len={0.08 * (1 - k01(f, snaps, 10))} k={1 - k01(f, snaps + 6, 8)} color={TECH.amber} r={0.006} />
      {/* the hit on the arm */}
      {f >= shove && f < shove + 12 && <mesh position={[c[0] + 0.05, c[1] - 0.01, -0.08]} material={glow(TECH.amber, q(1 - (f - shove) / 12))} userData={{ noClip: true }}><sphereGeometry args={[0.01, 14, 10]} /></mesh>}
      {/* the bracket's hook tearing free: a hot flash where it held the arm, on "snaps" */}
      {f >= snaps && f < snaps + 14 && <mesh position={[LATCH.tip[0], LATCH.tip[1], LATCH.z - 0.01]} material={glow(TECH.amber, q(1 - (f - snaps) / 14))} userData={{ noClip: true }}><sphereGeometry args={[0.008, 14, 10]} /></mesh>}
      {/* the bracket itself lit amber while the line names it: its hook from the pin up under the arm, turning away on "snaps" */}
      {(() => {
        const k = k01(f, 0, 8) * (1 - k01(f, drops, 10));
        if (k <= 0.02) return null;
        const a = 0.75 * q(latch, 20), dx = LATCH.tip[0] - LATCH.pin[0], dy = LATCH.tip[1] - LATCH.pin[1];
        const len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) + a;
        return (
          <group position={[LATCH.pin[0], LATCH.pin[1], LATCH.z - 0.012]} rotation-z={ang}>
            <mesh position={[len / 2, 0, 0]} material={glow(TECH.amber, q(0.25 + 0.3 * k))} userData={{ noClip: true }}><boxGeometry args={[len + 0.01, 0.01, 0.004]} /></mesh>
          </group>
        );
      })()}
      <TableLine k={k01(f, below, 6)} z={-0.03} />
      <HotDog position={[TOUCH_X, HOTDOG_Y, 0]} rotation-y={Math.PI / 2} nick={0.4} />
      {/* spin arrows running down the arm toward the pivot's far side: the spin pulling it */}
      {chev > 0.02 && [0, 1, 2].map((i) => {
        const t = ((f - table) / 20 + i / 3) % 1;
        const x = c[0] + (SAW.pivot[0] - c[0]) * 0.15 + 0.12 * t, y = c[1] - 0.02 - 0.04 * t;
        return <Arrow key={i} at={[x, y, -0.08]} dir={[0.4, -1]} len={0.04} k={chev * (1 - t)} color={TECH.cyan} r={0.004} />;
      })}
      <Label3D at={[LATCH.tip[0], LATCH.tip[1] - 0.01, LATCH.z - 0.005]} offset={[0.02, -0.06, -0.02]} text="SPRING-HELD BRACKET" start={snaps} end={drops} px={50} color={TECH.amber} />
      <Label3D at={[0, SAW.top, -0.02]} offset={[0.12, 0.08, -0.05]} text="TABLE" start={below + 2} px={56} color={TECH.cyan} />
    </StudioStage>
  );
};
export default Drop;
