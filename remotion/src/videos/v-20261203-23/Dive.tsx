// Dive: "This is TAT-Eight. Cut it open, and right at the centre, that glass is flashing on and off."
// The cable's cut end on the seabed (medium, from the side). "TAT-Eight": its name plate; "Cut": a bright cut line
// sweeps round it and the end slides away; "open" (close): the cut face turns to us, stripped like a tree's rings
// (black jacket, steel armour wires, copper tube); "right": the camera dives toward the middle; "centre" (extreme):
// the glass core fills the frame, labelled; "flashing"/"on"/"off": the core blinks red, then dark for a beat.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, glow, Label3D, mat, SeaFloor, Stage3D, SubseaCable, SUBSEA, TECH } from "../../three/index";
import { Flecks, SEA_BACK, SEA_FOG, k01 } from "./props";

const S = 3; // the cable drawn three times its seabed size, so its rings can fill the frame
const R = SUBSEA.r;

/** The stripped end of the cable along +x from x = 0: jacket, steel wires, copper tube, glass core (local units). */
const CutEnd: React.FC<{ core: number; f: number }> = ({ core, f }) => (
  <group position={[0, R, 0]}>
    {/* steel armour wires, a ring of strands sticking out past the jacket */}
    {Array.from({ length: 22 }, (_, i) => {
      const a = (i / 22) * Math.PI * 2;
      return (
        <mesh key={i} position={[0.05, Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78]} rotation-z={Math.PI / 2} material={mat("brushed", "#aeb6c2")}>
          <cylinderGeometry args={[R * 0.1, R * 0.1, 0.1, 8]} />
        </mesh>
      );
    })}
    {/* copper tube */}
    <mesh position={[0.11, 0, 0]} rotation-z={Math.PI / 2} material={mat("copper", "#d9894f")}>
      <cylinderGeometry args={[R * 0.5, R * 0.5, 0.22, 32]} />
    </mesh>
    {/* plastic filler round the glass */}
    <mesh position={[0.15, 0, 0]} rotation-z={Math.PI / 2} material={mat("glossy", "#e9e3d2")}>
      <cylinderGeometry args={[R * 0.3, R * 0.3, 0.3, 28]} />
    </mesh>
    {/* the glass core: dark glass, glowing red while a flash is in it */}
    <mesh position={[0.18 + 0.002 * (f % 4), 0, 0]} rotation-z={Math.PI / 2} material={core > 0.05 ? glow(SUBSEA.light, Math.max(0.3, Math.round(core * 10) / 10)) : mat("glossy", "#3a1a22")}>
      <cylinderGeometry args={[R * 0.12, R * 0.12, 0.34, 20]} />
    </mesh>
    {/* a soft halo on the core when it is lit */}
  </group>
);

const Dive: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tat = m.at("tat-eight", 6);
  const cut = m.at("cut", 34);
  const open = m.at("open", 46);
  const right = m.at("right", 58);
  const centre = m.at("centre", 74);
  const flashing = m.at("flashing", 90);
  const on = m.at("on", 104);
  const off = m.at("off", 112);
  const end = Math.max(m.end, off + 24);
  const slide = k01(f, cut + 4, 16);
  const ring = k01(f, cut - 4, 8) * (1 - k01(f, cut + 6, 8));
  // the core: steady pulses until "flashing", then on, off on the words
  const core = f < flashing ? ((f % 16) < 8 ? 1 : 0.2) : f < off ? ((f - flashing) % 10 < 6 ? 1 : 0) : f < off + 14 ? 0 : 1;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, R * S, 0], dir: [0.55, 0.4, 0.73], from: 5.6, to: 5.0, dur: Math.max(10, open), fov: 40 },
    { at: open, move: "push", look: [0.3, R * S, 0], dir: [0.8, 0.3, 0.52], to: 3.8, dur: Math.max(10, centre - open) },
    { at: centre, move: "push", look: [0.6, R * S, 0], dir: [0.85, 0.25, 0.46], to: 2.7, dur: Math.max(14, end - centre) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={SEA_BACK} floor={false} bloom={1.2} dof={0} blur={1} shadowBox={8} fog={SEA_FOG}>
        <Camera3D keys={keys} seed="v120323-dive" />
        <SeaFloor seed="dive" />
        <group scale={S}>
          <SubseaCable x0={-12} x1={0} f={f} speed={0.05} pulse={0.6} />
          {f >= cut && <CutEnd core={core} f={f} />}
          {/* the piece cut away slides off along the seabed */}
          {slide < 1 && (
            <SubseaCable x0={0.002 + 3 * slide} x1={4 + 3 * slide} f={f} speed={0.05} pulse={0.6} />
          )}
          {/* the bright cut line round the cable */}
          {ring > 0.05 && (
            <mesh position={[0, R, 0]} rotation-z={Math.PI / 2} material={glow(TECH.white, Math.round(ring * 10) / 10)}>
              <torusGeometry args={[R * 1.05, R * 0.06, 8, 40]} />
            </mesh>
          )}
        </group>
        <Flecks f={f} seed="dive" />
        <Label3D at={[-1.5, R * S * 2, 0]} offset={[0, 0.7, 0]} text="TAT-Eight" sub="seabed cable" start={tat} end={open} px={64} color={TECH.white} align="center" />
        <Label3D at={[0.5, R * S, 0]} offset={[0.1, 0.45, 0]} text="glass fibres" start={centre} px={60} color={TECH.pink} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Dive;
