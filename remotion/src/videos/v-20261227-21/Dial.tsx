// Dial: "How hard it fights? A sailor dialled that in before it landed, from the jet's weight and speed."
// The control station beside the engine below deck, a rewind. "fights": the approach screen at the station lights:
// the jet still out over the sea, flying in. "sailor": a sailor in a green deck jersey turns from the screen to the
// engine's setting wheel. "dialled" (close on the wheel): his hands turn it and the dial's needle swings. "before": on
// the screen the jet is still far out, the carrier small ahead of it. "landed": the needle settles on the jet's mark and
// the mark lights. "weight" (close on the dial): WEIGHT and SPEED cards slide in beside it. "speed": the needle locks.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, mat, paintedMetal, PersonRig, TECH, type CamAnchor, type V3 } from "../../three/index";
import { Hornet } from "../../three/Carrier";
import { add, Box, camKeys, DIAL_FACE, DIAL_POST, Engine, ENG_A, EngineRoom, IllTag, k01, SET_MARK, SetDial } from "./props";

const A: Record<string, CamAnchor> = {
  ...ENG_A,
  sailor: { look: [-5.3, 1.3, 2.2], dir: [0.75, 0.32, 1], d: 7.6 },
  wheel: { look: [-5.1, 1.45, 1.9], dir: [0.6, 0.3, 1], d: 8 },
  dial: { look: add(DIAL_FACE, [0.25, 0.15, 0]), dir: [0.35, 0.28, 1], d: 5.2 },
};

/** The approach screen's console (engine frame), its screen facing the room. */
const CON: V3 = [-7.4, 0, 2.6];

const Dial: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fights = m.at("fights", 35);
  const sailor = m.at("sailor", 52);
  const dialled = m.at("dialled", 61);
  const before = m.at("before", 87);
  const landed = m.at("landed", 104);
  const weight = m.at("weight", 138);
  const speed = m.at("speed", 155);
  const screen = k01(f, fights, 8);
  const turnK = k01(f, sailor, 12);
  const wheel = 2.4 * k01(f, dialled, Math.max(10, landed - dialled));
  const needle = 0.15 + (SET_MARK - 0.15) * k01(f, dialled, Math.max(10, landed - dialled), (t) => 1 - Math.pow(1 - t, 2)) + 0.02 * Math.sin((f - landed) / 2) * (1 - k01(f, speed, 4)) * (f > landed ? 1 : 0);
  // the sailor: at the post's side, turning from the screen (facing +z, toward the room) to the wheel (facing -x)
  const yaw = -Math.PI / 2 * turnK + 0.5 * (1 - turnK);
  const hands: [V3, V3] = [0, Math.PI].map((o) => {
    const a = wheel + o + 0.6;
    const k = turnK;
    const rest: V3 = [o ? 0.26 : -0.26, 0.85, 0.12];
    const on: V3 = [Math.cos(a) * 0.24, 1.05 + Math.sin(a) * 0.24, 0.5];
    return [rest[0] + (on[0] - rest[0]) * k, rest[1] + (on[1] - rest[1]) * k, rest[2] + (on[2] - rest[2]) * k] as V3;
  }) as [V3, V3];
  // the jet on the screen: flying in toward the carrier, small, still far out
  const fly = (f - fights) / 120;
  return (
    <EngineRoom f={f} overlay={<IllTag text="BEFORE IT LANDED" />}>
      <Camera3D keys={camKeys(p, A)} seed="v2721-dial" />
      <Focus at={f < dialled ? A.sailor!.look : f < weight ? A.wheel!.look : A.dial!.look} range={3} />
      <Engine f={f} stroke={0} casing={0} cableLit={0} meterOn={false} />
      <SetDial needle={needle} lit={0.2 + 0.8 * k01(f, landed, 8)} wheel={wheel} f={f} hit={[dialled, landed, speed]} />
      <group position={[DIAL_POST[0] + 1.05, 0, DIAL_POST[2] + 0.1]} rotation-y={yaw}>
        <PersonRig hands={hands} shirt="#3f8a4a" trousers="#2b3140" turn={0.2 * (1 - turnK)} />
      </group>
      {/* the approach screen on its console */}
      <group position={CON} rotation-y={0.55}>
        <Box args={[1.3, 1.1, 0.6]} radius={0.04} position={[0, 0.55, 0]} material={paintedMetal("#56646b")} castShadow />
        <Box args={[1.5, 0.95, 0.12]} radius={0.03} position={[0, 1.65, -0.1]} material={mat("blackPlastic", "#121417")} castShadow />
        <mesh position={[0, 1.65, -0.035]} material={glow("#2a5d8a", 0.2 + 0.6 * screen)}><planeGeometry args={[1.36, 0.82]} /></mesh>
        {screen > 0.05 && (
          <group position={[0, 1.65, -0.02]}>
            {/* the sea's horizon, the carrier far ahead, the jet coming in from the left */}
            <mesh position={[0, -0.12, 0.002]} material={glow("#1b3f63", 0.5)}><planeGeometry args={[1.36, 0.58]} /></mesh>
            <mesh position={[0.4, -0.1, 0.004]} material={glow("#c9d3dc", 0.4)}><planeGeometry args={[0.2 - 0.04 * k01(f, before, 20), 0.035]} /></mesh>
            <group position={[-0.5 + 0.35 * Math.min(1, Math.max(0, fly)), 0.12 - 0.08 * Math.min(1, Math.max(0, fly)), 0.03]} rotation={[0, 0, -0.08]} scale={0.012}>
              <Hornet f={0} gear={1} hook={1} crew={false} />
            </group>
          </group>
        )}
      </group>
      <Label3D at={add(DIAL_FACE, [0.42, 0.3, 0])} offset={[0.8, 0.5, 0.4]} text="WEIGHT" sub="of this jet" start={weight} px={56} color={TECH.amber} dot={0.03} />
      <Label3D at={add(DIAL_FACE, [0.42, -0.3, 0])} offset={[0.8, -0.55, 0.4]} text="SPEED" sub="as it comes in" start={weight + 6} px={56} color={TECH.cyan} dot={0.03} />
    </EngineRoom>
  );
};
export default Dial;
