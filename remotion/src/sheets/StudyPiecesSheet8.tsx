/**
 * A test sheet for the 2026-12-21 pieces (three/Studied5.tsx), 1080×1920 over 90 frames. Top: `ExplodedAssembly`,
 * a three-layer card sliding apart upwards on frames 10, 18 and 26. Middle: `MechanicalFailureImpact`, a weight
 * dropping on a beam that breaks in two at frame 30. Bottom: `CutawayLidReveal`, a box whose lid hinges open at
 * frame 20 over circling particles. For checking the pieces in stills; not part of any video. The words here are
 * sheet samples, not a video's.
 */
import React from "react";
import { AbsoluteFill } from "remotion";
import { Camera3D, CutawayLidReveal, ExplodedAssembly, MechanicalFailureImpact, mat, moves, Stage3D } from "../three";

const Panel: React.FC<{ top: number; children: React.ReactNode; eye?: [number, number, number] }> = ({ top, children, eye = [0, 2.2, 8] }) => (
  <AbsoluteFill style={{ top, height: 640 }}>
    <Stage3D shadowBox={6} vignette={0.3} width={1080} height={640}>
      <Camera3D keys={moves.hold(0, eye, [0, 0.6, 0], 90)} />
      {children}
    </Stage3D>
  </AbsoluteFill>
);

const slab = (c: string, h = 0.18) => <mesh material={mat("clay", c)}><boxGeometry args={[2.4, h, 1.4]} /></mesh>;

export const StudyPiecesSheet8: React.FC = () => (
  <AbsoluteFill style={{ background: "#16202c" }}>
    <Panel top={0} eye={[3, 2.5, 7]}>
      <group position={[0, 1, 0]}>
        <ExplodedAssembly gap={1} parts={[
          { key: "board", node: slab("#2f7a4a"), at: 10, label: "BOARD" },
          { key: "chip", node: slab("#8a8f99", 0.12), at: 18, label: "CHIP" },
          { key: "cooler", node: slab("#c9ccd2", 0.3), at: 26, label: "COOLER" },
        ]} />
      </group>
    </Panel>
    <Panel top={640}>
      <MechanicalFailureImpact at={30} from={[0, 4, 0]} hit={[0, 0.9, 0]} floorY={-0.6} label="SNAP"
        whole={<mesh material={mat("clay", "#b9b2a6")} position={[0, 0.6, 0]}><boxGeometry args={[3, 0.3, 0.5]} /></mesh>}
        striker={<mesh material={mat("aluminium", "#555c66")}><boxGeometry args={[0.8, 0.6, 0.6]} /></mesh>}
        fragments={[
          { at: [-0.75, 0.6, 0], vel: [-0.05, 0.06, 0.01], spin: 0.1, node: <mesh material={mat("clay", "#b9b2a6")}><boxGeometry args={[1.5, 0.3, 0.5]} /></mesh> },
          { at: [0.75, 0.6, 0], vel: [0.05, 0.05, -0.01], spin: -0.12, node: <mesh material={mat("clay", "#b9b2a6")}><boxGeometry args={[1.5, 0.3, 0.5]} /></mesh> },
        ]} />
    </Panel>
    <Panel top={1280} eye={[2.5, 3.5, 6]}>
      <group position={[0, 0.6, 0]}>
        <CutawayLidReveal at={20} size={[2, 1, 1.4]} hinge={[0, 0.5, -0.7]} label="COOLANT" color="#4ad8ff"
          lid={<mesh material={mat("clay", "#d0d4da")} position={[0, 0.53, 0]}><boxGeometry args={[2, 0.06, 1.4]} /></mesh>}>
          <mesh material={mat("clay", "#5a6270")} position={[0, -0.5, 0]}><boxGeometry args={[2, 0.06, 1.4]} /></mesh>
          <mesh material={mat("clay", "#5a6270")} position={[0, 0, -0.7]}><boxGeometry args={[2, 1, 0.06]} /></mesh>
          <mesh material={mat("clay", "#5a6270")} position={[-1, 0, 0]}><boxGeometry args={[0.06, 1, 1.4]} /></mesh>
          <mesh material={mat("clay", "#5a6270")} position={[1, 0, 0]}><boxGeometry args={[0.06, 1, 1.4]} /></mesh>
        </CutawayLidReveal>
      </group>
    </Panel>
  </AbsoluteFill>
);
