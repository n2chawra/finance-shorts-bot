// Wave: "and that magnetic wave drags the shuttle down the slot, on power the ship stored up before the launch."
// In the gallery under the deck, close along the open trough: the two rows of copper coils, the shuttle's aluminium
// plate hanging between them. "magnetic": blue field loops arc across the gap over the lit coils. "wave": a glowing
// band races up the rows from behind, faster and faster. "drags": it reaches the shuttle's plate and pulls it forward.
// "shuttle": close on the shuttle sliding down the slot with the band just ahead of it. "power": a cut to a passage
// below deck, the ship's thick power cables along its ceiling, a spark of current running along them. "stored": the
// spark dies at a junction box, and the camera pulls back down the passage: at its end a heavy machine-room door stays
// shut, a "?" on it (first_ten.on_screen; it stays shut until Light).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Freeze } from "remotion";
import { Camera3D, cameraPose, Focus, Label3D, Motes, paintedMetal, Stage3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { EmalsTrough, launchX } from "../../three/Emals";
import { Box, camKeys, DOOR_X, EMALS, Flash, IllTag, JBOX, k01, PassageStage, pulse } from "./props";

const SH = EMALS.x0;
const SA = 0.006;
const sAt = (f: number, drags: number) => SH + launchX(f - drags, SA);

/** The "?" on the shut machine-room door (the passage's far end). */
export const DoorAsk: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <Label3D at={[DOOR_X - 0.12, 1.25, 0]} offset={[-0.4, 0.55, 0.9]} text="?" sub="what's behind it?" start={start} end={end} px={110} color={TECH.amber} dot={0.05} />
);

const Wave: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const magnetic = m.at("magnetic", 6);
  const wave = m.at("wave", 16);
  const drags = m.at("drags", 26);
  const shuttle = m.at("shuttle", 40);
  const power = m.at("power", 70);
  const stored = m.at("stored", 92);
  const S = sAt(f, drags);
  if (f < power) {
    const free = SH - 9 + 0.035 * Math.max(0, f - wave) * Math.max(0, f - wave);
    const head = f < wave ? undefined : Math.min(free, S + 2.5);
    // the gallery beside the trough, the deck plates over it taken away: looking down into the open trough from behind
    // and above, the two coil rows run away toward the bow with the shuttle's plate hanging in the gap between them;
    // the camera rides along with the shuttle once the wave has it
    const A: Record<string, CamAnchor> = {
      coils: { look: [SH + 1.6, -1.35, 0], dir: [-0.45, 0.78, 0.45], d: 8.5 },
      shuttle: { look: [SH + 0.6, -1.25, 0], dir: [-0.45, 0.78, 0.45], d: 9.5 },
    };
    const track = S - SH;
    const pose = cameraPose(camKeys(p, A), f);
    const cam = [{ f: 0, pos: [pose.pos[0] + track, pose.pos[1], pose.pos[2]] as V3, look: [pose.look[0] + track, pose.look[1], pose.look[2]] as V3, fov: pose.fov }];
    const T = EMALS.deckT;
    return (
      <Freeze frame={f}>
        <Stage3D backdrop={{ top: "#0b0f16", bottom: "#030407", glow: "rgba(80,140,255,0.05)" }} floor={false} bloom={0.7} dof={0.2} blur={0.5}
          light={0.4} keyFrom={[-6, 10, 8]} shadowBox={14} threshold={0.9} fog={{ color: "#070a10", near: 10, far: 45 }} overlay={<IllTag />}>
          <hemisphereLight args={["#5a6a80", "#121418", 0.45]} />
          {[-62, -55, -48, -41, -34].map((x) => <pointLight key={x} position={[x, 0.8, 2.6]} intensity={9} distance={9} decay={1.6} color="#ffe2b8" />)}
          <Motes f={f} spec={{ c: [-50, -1, 1.5], r0: 1, r1: 7, size: 0.014, n: 800, color: "#cfe3ff" }} opacity={0.45} />
          <group position={[0, -T, 0]}>
            <EmalsTrough open head={head} band={8} lit={0.15 * k01(f, magnetic, 8)} field={0.4 + 0.6 * k01(f, magnetic, 8)} shuttle={S} f={f} hit={[drags]} />
          </group>
          {/* the deck slab beyond the trough's far side and the gallery floor on the near side */}
          <Box args={[120, T, 10]} position={[-40, -T / 2, -0.95 - 5]} material={paintedMetal("#3a3f45")} />
          <mesh position={[-40, -T - EMALS.troughD - 0.1, 3.5]} rotation-x={-Math.PI / 2} material={paintedMetal("#3c5246")} receiveShadow><planeGeometry args={[120, 5.5]} /></mesh>
          <Camera3D keys={cam} seed="v3122-wave" drift={0.003} blur={0} />
          <Focus at={[S, -1.4, 0]} range={5} />
          <Label3D at={[S + 0.3, -0.2, 0]} offset={[-1.3, 0.9, 0.6]} text="SHUTTLE" start={shuttle - 2} end={power} px={52} color={TECH.amber} dot={0.05} />
        </Stage3D>
      </Freeze>
    );
  }
  // the passage: the spark runs along the cables and dies at the junction box on "stored"
  const spark = k01(f, power + 3, Math.max(6, stored - power - 3), (t) => t);
  const A: Record<string, CamAnchor> = {
    cables: { look: [-5, 2.05, -0.9], dir: [-0.35, -0.3, 1], d: 5 },
    hull: { look: [4, 1.3, 0], dir: [-0.9, 0.25, 0.42], d: 7.4 },
  };
  return (
    <PassageStage f={f} lamps={0.55} hit={[stored]} box={k01(f, stored, 4)} cables={{ x0: -16, x1: JBOX[0] - 0.45, y: 2.25, z: -0.9, spark, stop: 1, lit: 0.75 * spark * (1 - 0.5 * k01(f, stored, 12)) }}
      overlay={<><IllTag /><Flash k={0.6 * pulse(f, power, 4)} /></>}>
      <Camera3D keys={camKeys(p, A)} seed="v3122-wave2" drift={0.003} />
      <Focus at={f < stored ? A.cables!.look : [DOOR_X, 1.3, 0]} range={f < stored ? 3 : 8} />
      <DoorAsk start={stored + 6} />
    </PassageStage>
  );
};
export default Wave;
