// Gaps: "But with only those, each shift is a big jump in engine speed. So where do the rest hide?"
// A big tachometer above a staircase of five tall gear steps with wide gaps (medium). "only": the five steps stand;
// "shift": a marker climbs to the next step; "jump" (close on the dial): the needle drops a long way and bounces;
// "engine": it climbs back; "where" (wide): the empty gaps light as outlines; "rest": the outlines blink.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, glow, Label3D, Stage3D, Tacho3D, TECH, TruckGearbox } from "../../three/index";
import { BACK, camKeys, FOG, k01, SHAFT, Stairs } from "./props";

const Gaps: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const only = m.at("only", 4);
  const shift = m.at("shift", 20);
  const jump = m.at("jump", 40);
  const engine = m.at("engine", 52);
  const where = m.at("where", 80);
  const rest = m.at("rest", 96);
  // the needle: high before the shift, falls a long way on "jump", climbs on "engine"
  const needle = 0.85 - 0.55 * k01(f, jump, 6) + 0.05 * Math.sin(Math.max(0, f - jump) * 0.6) * (1 - k01(f, jump + 6, 14)) + 0.5 * k01(f, engine, 26);
  const marker = f < shift ? 0 : f < shift + 12 ? k01(f, shift, 12) : 1;
  const markerX = 1.2 - 2.45 + (2 + 2 * marker) * 0.288;
  const blink = f >= rest ? (Math.floor((f - rest) / 6) % 2 ? 0.9 : 0.4) : 0.6;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor={false} bloom={1} dof={0} blur={1} shadowBox={8} fog={FOG}>
        <Camera3D keys={camKeys(p, m.at)} seed="v0822-gaps" />
        <TruckGearbox position={[0.4, -1.9, -1.2]} shaft={f * SHAFT * (1 - 0.4 * k01(f, jump, 6) + 0.4 * k01(f, engine, 26))} engaged={f >= shift ? 1 : 0} frontLit={0.5} rearShow={0} />
        <Tacho3D f={f} hit={[jump, engine]} position={[0, 2.9, 0.2]} needle={needle} color={TECH.amber} lit={k01(f, only, 8)} r={1.15} />
        <Label3D at={[1.1, 2.9, 0.2]} offset={[0.6, 0.3, 0.2]} text="engine speed" start={engine} px={56} color={TECH.amber} />
        <Stairs at={[1.2, 0.2, 0]} show={(j) => (j % 2 === 0 && j < 10 ? k01(f, only + j * 1.5, 8) : f >= where && j < 10 ? 0.6 : 0)} ghost={(j) => j % 2 === 1}
          lit={(j) => (j % 2 === 1 ? blink : 0.55)} />
        <mesh position={[markerX, 0.2 + 0.35 + (2 + 2 * marker) * 0.13 + 0.25 + 0.3 * Math.sin(marker * Math.PI), 0]} material={glow(TECH.white, 1)}>
          <sphereGeometry args={[0.1, 18, 12]} />
        </mesh>
        <Label3D at={[1.2 - 2.45 + 3 * 0.288, 0.8, 0.3]} offset={[0.4, -0.9, 0.3]} text="missing steps" start={where} px={56} color={TECH.lime} />
      </Stage3D>
    </Freeze>
  );
};
export default Gaps;
