// Poldhu: "In Cornwall, Marconi built a giant ring of {fact3} masts. A gale blew it down that September."
// The Poldhu clifftop at dusk (wide): "cornwall": the camera sweeps in over the sea; "marconi": the hut lights;
// "built": the masts rise round it; "giant": the fan of wires draws down; "ring": the ring completes; "masts" (medium):
// they light one after another; "gale": rain and wind streak across; "blew": the masts lean and topple outward;
// "down" (wide): the ring lies broken; "september": the camera rises over the wreck.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, FigLabel3D, glow, Hut, mat, MastRing, Ocean, Stage3D, TECH } from "../../three/index";
import { DUSK, k01 } from "./props";

type Params = { fig?: { masts?: string } };
const H = 4, RING = 3.2;

const Poldhu: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const N = Math.max(4, Math.min(40, Math.round(Number((fig.masts ?? "").replace(/[^0-9.]/g, "")) || 20)));
  const marconi = m.at("marconi", 8);
  const built = m.at("built", 14);
  const giant = m.at("giant", 20);
  const ring = m.at("ring", 26);
  const masts = m.at("masts", 32);
  const gale = m.at("gale", 50);
  const blew = m.at("blew", 58);
  const down = m.at("down", 66);
  const sept = m.at("september", 74);
  const end = Math.max(m.end, sept + 18);
  const rise = 0.35 + 0.65 * k01(f, built, Math.max(10, ring + 4 - built));
  const topple = k01(f, blew, Math.max(10, down + 4 - blew), (t) => t * t);
  const keys = direct({}, [
    { at: 0, move: "fly", path: [[8, 2.2, 10], [6.5, 2.8, 8.5], [5.2, 3.2, 7.2]], look: [0, 1.4, 0], dur: Math.max(10, masts), fov: 42 },
    { at: masts, move: "orbit", center: [0, 1.8, 0], radius: 8.5, height: 3, from: 0.6, to: 0.75, dur: Math.max(10, down - masts) },
    { at: down, move: "crane", look: [0, 0.5, 0], base: [5, 0, 7.5], from: 4.5, to: 8, dur: Math.max(10, end - down) },
  ]);
  const rain = k01(f, gale, 8);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={9} fog={{ color: "#120c16", near: 14, far: 40 }}>
        <Camera3D keys={keys} seed="v120322-poldhu" />
        <Ocean frame={f} size={80} segments={90} color="#2a3550" waves={{ amp: 0.08 + 0.15 * rain, length: 4, speed: 0.03 + 0.03 * rain }} y={-2.2} />
        <Block size={[11, 2.2, 10]} preset="clay" color="#3f5a34" position={[-1, -1.1, -1]} />
        <Hut light={0.2 + 0.7 * k01(f, marconi, 8)} w={1.2} d={1} h={0.8} />
        {topple <= 0 ? (
          <group scale={[1, Math.max(0.02, rise), 1]}>
            <MastRing n={N} h={H} R={RING} wires={Math.max(1, Math.round(60 * k01(f, giant, 14)))} lit={0.5 * k01(f, masts, 8)} />
          </group>
        ) : (
          Array.from({ length: N }, (_, i) => {
            const a = (i / N) * Math.PI * 2;
            const lean = topple * (1.45 + 0.1 * Math.sin(i * 2.1));
            return (
              <group key={i} position={[Math.cos(a) * RING, 0, Math.sin(a) * RING]} rotation-y={-a}>
                <group rotation-z={-lean}>
                  <mesh position={[0, H / 2, 0]} material={mat("clay", "#6b4526")}><cylinderGeometry args={[0.04, 0.07, H, 8]} /></mesh>
                </group>
              </group>
            );
          })
        )}
        {f >= masts && topple <= 0 && Array.from({ length: N }, (_, i) => {
          const a = (i / N) * Math.PI * 2;
          const on = k01(f, masts + i * 0.6, 4);
          return on > 0 ? <mesh key={i} position={[Math.cos(a) * RING, H * rise + 0.05, Math.sin(a) * RING]} material={glow(TECH.amber, on)}><sphereGeometry args={[0.08, 10, 8]} /></mesh> : null;
        })}
        {/* the gale: rain streaks driven sideways */}
        {rain > 0 && Array.from({ length: 70 }, (_, i) => {
          const x = ((i * 3.7 + f * 0.5) % 18) - 9, y = ((i * 2.3) % 7) - ((f * 0.15 + i) % 2), z = ((i * 5.3) % 12) - 6;
          return <mesh key={`r${i}`} position={[x, y + 1, z]} rotation-z={0.9} material={glow("#cfe0ff", 0.5 * rain)}><boxGeometry args={[0.02, 0.35, 0.02]} /></mesh>;
        })}
        <FigLabel3D fig={fig.masts ?? ""} caption="masts" at={[-3, H + 1.2, 0.5]} start={ring} count={14} px={100} end={blew + 6} color={TECH.amber} />
      </Stage3D>
    </Freeze>
  );
};
export default Poldhu;
