// Studied3DDemo (2026-12-08): the study-rule pieces in Studied.tsx side by side, for stills. Left, an exploded stack
// (backplate, board, chip, cooler) dropping into place layer by layer; middle, a vapor chamber slicing open with
// liquid and vapour moving inside; right, a plank that bends and fails, then morphs into an I-beam.
import React from "react";
import { Camera3D, ExplodedStack3D, mat, moves, ProblemSolutionMorph, Stage3D, InternalFluidCutaway, type CamKey } from "../index";

export const STUDIED3D_DEMO = { fps: 30, durationInFrames: 180, width: 1920, height: 1080 } as const;

const Slab: React.FC<{ w: number; h: number; d: number; m: ReturnType<typeof mat> }> = ({ w, h, d, m }) => (
  <mesh material={m} castShadow position={[0, h / 2, 0]}><boxGeometry args={[w, h, d]} /></mesh>
);

export const Studied3DDemo: React.FC = () => {
  const cam: CamKey[] = [...moves.pushIn(0, 180, [0, 1.2, 0], [0, 0.35, 1], 14, 12.5, 34)];
  return (
    <Stage3D shadowBox={8} vignette={0.45}>
      <Camera3D keys={cam} />
      <group position={[-4.4, 0, 0]} scale={0.8}>
        <ExplodedStack3D pushFrom={0} pushTo={180} layers={[
          { key: "back", y: 0, at: 40, node: <Slab w={2.4} h={0.08} d={1.6} m={mat("aluminium", "#9aa3ad")} /> },
          { key: "board", y: 0.08, at: 60, node: <Slab w={2.3} h={0.1} d={1.5} m={mat("pcb")} /> },
          { key: "chip", y: 0.18, at: 80, node: <Slab w={0.7} h={0.1} d={0.7} m={mat("silicon")} /> },
          { key: "cooler", y: 0.28, at: 100, node: <Slab w={2.2} h={0.35} d={1.4} m={mat("fin", "#c9ced6")} /> },
        ]} />
      </group>
      <group position={[0, 0.6, 0]}>
        <InternalFluidCutaway openAt={20} size={[2.6, 0.5, 1.6]} hotX={0.5} />
      </group>
      <group position={[4.2, 0.4, 0]}>
        <ProblemSolutionMorph failAt={30} fixAt={90}
          simple={<mesh material={mat("clay", "#c79a62")} castShadow><boxGeometry args={[2.2, 0.08, 0.5]} /></mesh>}
          fixed={<group>
            <mesh material={mat("aluminium", "#b8c0ca", { metalness: 0.5, roughness: 0.5 })} position={[0, 0.22, 0]}><boxGeometry args={[2.2, 0.06, 0.5]} /></mesh>
            <mesh material={mat("aluminium", "#b8c0ca", { metalness: 0.5, roughness: 0.5 })}><boxGeometry args={[2.2, 0.4, 0.06]} /></mesh>
            <mesh material={mat("aluminium", "#b8c0ca", { metalness: 0.5, roughness: 0.5 })} position={[0, -0.22, 0]}><boxGeometry args={[2.2, 0.06, 0.5]} /></mesh>
          </group>} />
      </group>
    </Stage3D>
  );
};
