// Giant: "So how did that become a power station? Today the idea is the same, only huge: a giant magnet spins inside
// coils of copper, turned by steam or water."
// "become": Faraday's little disc on a stand at the front of the hall, the camera drawing back; "power": it rises over the huge hall;
// "Today": its lights come on; "idea": the generator's casing in the middle; "same": the top half lifts away;
// "huge": a steel stair and railing on the plinth give the scale; "giant": the rotor's poles light (medium); "magnet": it starts to spin;
// "coils" (close): the copper coils light one by one as a pole passes; "steam" (wide): the turbine beside it turns,
// steam puffing; "water": current runs out along thick cables.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FaradayDisc, GeneratorCut, glow, Label3D, mat, Stage3D, TECH } from "../../three/index";
import { camAt, k01, q } from "./Parts";

const HALL = { top: "#121a2b", bottom: "#05070c", glow: "rgba(120,170,255,0.12)" };
const GR = 2; // generator radius

const Giant: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const become = m.at("become", 4);
  const power = m.at("power", 16);
  const today = m.at("today", 40);
  const same = m.at("same", 56);
  const huge = m.at("huge", 64);
  const giant = m.at("giant", 74);
  const magnet = m.at("magnet", 82);
  const coils = m.at("coils", 100);
  const steam = m.at("steam", 112);
  const water = m.at("water", 124);
  const inHall = true;
  const spin = Math.max(0, f - magnet);
  const angle = -(spin * 0.002 * Math.min(spin, 60));
  const poles = 2;
  const coil = (i: number) => {
    if (f < coils - 6) return 0.08;
    const t = (i / 18) * Math.PI * 2;
    let best = 0;
    for (let k = 0; k < poles; k++) {
      const pa = angle + (k / poles) * Math.PI * 2;
      const d = Math.abs(Math.atan2(Math.sin(t - pa), Math.cos(t - pa)));
      best = Math.max(best, 1 - d / 0.6);
    }
    return Math.max(0.08, best);
  };
  const c = inHall
    ? camAt(f, [
      { at: 0, pos: [5.2, 1.8, 9.6], look: [3.6, 1.0, 6.4], fov: 40 },
      { at: become, pos: [5.6, 2.4, 11], look: [3.4, 1.2, 5.8], fov: 40, blend: 12 },
      { at: power, pos: [3, 8, 12], look: [0, 1.5, 0], fov: 42, blend: 24 },
      { at: today, pos: [4.5, 4.5, 9.5], look: [0, GR, 0], fov: 42, blend: 24 },
      { at: giant, pos: [1.4, GR + 0.4, 6.5], look: [0, GR, 0], fov: 40 },
      { at: coils, pos: [0.9, GR + 1.3, 3.6], look: [0.6, GR + 0.9, 0], fov: 40 },
      { at: steam, pos: [7, 5, 10], look: [0, GR, -2], fov: 42, blend: 18 },
    ])
    : camAt(f, [{ at: 0, pos: [0, 2, 8], look: [0, 1, 0] }]);
  const keys = direct({}, [{ at: 0, move: "hold", pos: c.pos, look: c.look, fov: c.fov }]);
  const lights = k01(f, today, 12);
  const open = k01(f, same, 18);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={inHall ? HALL : { top: "#1d140e", bottom: "#050302", glow: "rgba(255,170,90,0.14)" }} floor={false} bloom={1.15} dof={0} blur={0.8} shadowBox={9}>
        <Camera3D keys={keys} seed="v3022-giant" />
        {inHall && (
          <group>
            <mesh position={[0, -0.01, 0]} rotation-x={-Math.PI / 2} material={mat("clay", "#3c434e")} receiveShadow><planeGeometry args={[60, 40]} /></mesh>
            {/* floor stripes and the hall's columns and roof lights */}
            {Array.from({ length: 8 }, (_, i) => (
              <mesh key={i} position={[-14 + i * 4, 0.002, 4]} rotation-x={-Math.PI / 2} material={mat("clay", "#c9a33a")}><planeGeometry args={[1.6, 0.12]} /></mesh>
            ))}
            {Array.from({ length: 7 }, (_, i) => (
              <group key={i} position={[-12 + i * 4, 0, -7]}>
                <mesh position={[0, 5, 0]} material={mat("clay", "#59616d")}><boxGeometry args={[0.6, 10, 0.6]} /></mesh>
                <mesh position={[0, 9.5, 5]} material={glow("#dfe9ff", q(0.2 + 0.8 * lights))}><boxGeometry args={[1.6, 0.1, 0.5]} /></mesh>
              </group>
            ))}
            <mesh position={[0, 5, -7.5]} material={mat("clay", "#2a303a")}><boxGeometry args={[40, 10, 0.2]} /></mesh>
            {/* the generator on its plinth, shaft along z, and the turbine behind it on the same shaft */}
            <mesh position={[0, 0.3, -1]} material={mat("clay", "#6c7480")}><boxGeometry args={[5.2, 0.6, 7]} /></mesh>
            <GeneratorCut position={[0, GR + 0.6, 0]} r={GR} length={3} angle={angle} open={open} coil={coil} poleGlow={0.3 + 0.7 * k01(f, giant, 8)} />
            <group position={[0, GR + 0.6, -4.2]}>
              <mesh rotation-x={Math.PI / 2} material={mat("brushed", "#9aa3ae")}><cylinderGeometry args={[1.5, 2.2, 3.2, 40]} /></mesh>
              {f >= steam && Array.from({ length: 8 }, (_, i) => {
                const life = ((f - steam) * 0.02 + i / 8) % 1;
                return (
                  <mesh key={i} position={[2.2 + life * 1.5, 1.2 + life * 2.5, -0.5 + (i % 3) * 0.5]} material={glow("#e8eef5", q(0.6 * (1 - life)))}>
                    <sphereGeometry args={[0.25 + life * 0.5, 10, 10]} />
                  </mesh>
                );
              })}
            </group>
            {/* a steel stair and railing up the plinth: human scale */}
            {Array.from({ length: 6 }, (_, i) => (
              <mesh key={i} position={[3.1 + i * 0.25, 0.05 + i * 0.1, 2.6]} material={mat("brushed", "#9aa3ae")}><boxGeometry args={[0.25, 0.04, 0.9]} /></mesh>
            ))}
            {[2.15, 3.05].map((z) => (
              <group key={z}>
                {[0, 1, 2, 3].map((i) => <mesh key={i} position={[-2.4 + i * 1.6, 1.12, z]} material={mat("clay", "#f2c230")}><boxGeometry args={[0.06, 1.0, 0.06]} /></mesh>)}
                <mesh position={[0, 1.62, z]} material={mat("clay", "#f2c230")}><boxGeometry args={[5.0, 0.06, 0.06]} /></mesh>
              </group>
            ))}
            {/* Faraday's disc on a stand at the front of the hall, small beside it all */}
            <group position={[3.6, 0, 6.4]} scale={0.5}>
              <mesh position={[0, 0.9, 0]} material={mat("clay", "#5b3c24")}><boxGeometry args={[2.6, 1.8, 1.2]} /></mesh>
              <group position={[0, 1.8, 0]}><FaradayDisc angle={-f * 0.2} rim={0.5} /></group>
            </group>
            <pointLight position={[4.2, 2.4, 7.6]} intensity={5} color="#ffc47a" distance={6} />
            {/* thick cables out of the generator, current running on "water" */}
            {[-0.5, 0, 0.5].map((z, i) => (
              <mesh key={i} position={[GR + 2.2, 0.15, z]} material={f >= water ? glow(TECH.amber, q(0.5 + 0.5 * Math.sin(f * 0.4 + i) ** 2)) : mat("blackPlastic")}>
                <boxGeometry args={[3, 0.14, 0.14]} />
              </mesh>
            ))}
            {f >= giant && f < steam && <Label3D at={[0, GR * 1.4, 0]} offset={[0.6, 1.0, 1]} text="spinning magnet" start={giant + 2} px={52} color="#ff9a8a" align="center" />}
            {f >= coils && f < steam && <Label3D at={[GR * 0.6, GR * 1.9, 0]} offset={[0.8, 0.8, 0.6]} text="copper coils" start={coils + 2} px={52} color="#ffc28a" align="center" />}
            {f >= steam && <Label3D at={[0, GR + 2.2, -4.2]} offset={[-0.5, 1.4, 0]} text="steam turbine" start={steam + 2} px={52} color="#e8eef5" align="center" />}
            <ambientLight intensity={0.3 + 0.4 * lights} color="#cfdcff" />
            <directionalLight position={[6, 12, 8]} intensity={0.6 + 0.8 * lights} castShadow />
            <pointLight position={[3, 6, 5]} intensity={6} color="#ffd9a8" distance={20} />
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Giant;
