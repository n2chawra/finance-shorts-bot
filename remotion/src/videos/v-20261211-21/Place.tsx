// Place: "So how does it hit the spot? It lowers the part onto the fixture, inside that thin margin."
// Back at the fixture (medium on the hands). "hit": the target outline lights under the hovering part; "lowers":
// the elbows bend and it comes down; "onto": it settles on the plate; "inside" (close): the outline turns green
// round it; "margin": the margin glows a thin green ring.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, Stage3D, TECH } from "../../three/index";
import { CARRY_Y, camKeys, Cell, k01, Loader, Punch, S, SEAT_Y, WeldFixture, RecTag } from "./props";

const Place: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const hit = m.at("hit", 10);
  const lowers = m.at("lowers", 30);
  const onto = m.at("onto", 46);
  const inside = m.at("inside", 62);
  const margin = m.at("margin", 76);
  const down = k01(f, lowers, Math.max(8, onto - lowers + 6));
  const y = CARRY_Y - (CARRY_Y - SEAT_Y) * down;
  const z = 0.42 + (S[2] - 0.42) * down;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop="void" floor={false} bloom={1} dof={1} blur={1} light={0.7} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1121-place" />
        <Focus at={[0.5, 0.95, 0]} range={1.2} />
        {down < 0.98 && <mesh position={[0.53, (y + SEAT_Y) / 2 - 0.004, 0.27]}><boxGeometry args={[0.012, Math.max(0.002, y - SEAT_Y), 0.012]} /><meshBasicMaterial color={TECH.cyan} toneMapped={false} /></mesh>}
        {down < 0.98 && [y - 0.008, SEAT_Y].map((yy, i) => <mesh key={i} position={[0.53, yy, 0.27]}><boxGeometry args={[0.06, 0.008, 0.012]} /><meshBasicMaterial color={TECH.cyan} toneMapped={false} /></mesh>)}
        <Cell f={f} cellLight={1} />
        <Punch f={f} hit={[hit, inside]} at={[0, 0.92, 0]}><WeldFixture showPins={false} showClamps={false} target={k01(f, hit, 10)} tighten={1} targetColor={f >= inside ? "#39e07a" : TECH.amber} /></Punch>
        {f >= margin && <mesh position={[0, SEAT_Y + 0.02, 0]} rotation-x={-Math.PI / 2}><ringGeometry args={[0.56, 0.6 - 0.02 * k01(f, margin, 12), 4, 1, Math.PI / 4]} /><meshBasicMaterial color="#39e07a" transparent opacity={0.5} toneMapped={false} /></mesh>}
        <Loader c={[0, y, z]} visor={0.8} look={0.45} crouch={down} grip={f >= onto + 10 ? 0.85 - 0.5 * k01(f, onto + 10, 10) : 0.85} />
      </Stage3D>
    </Freeze>
  );
};
export default Place;
