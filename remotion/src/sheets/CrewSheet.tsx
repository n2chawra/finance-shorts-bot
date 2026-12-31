/**
 * A test sheet for the crew (three/Crew.tsx, 2026-12-31, Why Planes Do That): 1080×1920, four rows on a sunny deck:
 * pilots standing (visor up, visor down with mask), walking and climbing; a pilot seated with stick and throttle, close
 * on the face; deck crew in four role colours signalling, crouched pointing, running and bracing; a close on two faces.
 * Not part of any video.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DayStage, ShotCamera, type V3 } from "../three/daylight/stage";
import { DeckCrew, FlightCrew } from "../three/Crew";

const cam = (pos: V3, look: V3, fov = 30) => [{ from: 0, to: 400, pos: [pos, pos] as [V3, V3], look: [look, look] as [V3, V3], fov: [fov, fov] as [number, number] }];
const Deck: React.FC = () => (
  <group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#5d6166" roughness={0.9} /></mesh>
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, -1.6]}><planeGeometry args={[40, 0.12]} /><meshStandardMaterial color="#e9e4c8" roughness={0.8} /></mesh>
  </group>
);

const ROWS: { pos: V3; look: V3; fov?: number; body: (f: number) => React.ReactNode }[] = [
  { pos: [6.5, 1.5, 3.2], look: [0, 1.0, 0], body: (f) => (
    <group>
      <group position={[0, 0, -1.6]} rotation-y={0.5}><FlightCrew /></group>
      <group position={[0, 0, -0.4]} rotation-y={0.5}><FlightCrew visor={1} mask /></group>
      <group position={[0, 0, 0.8]} rotation-y={0.7}><FlightCrew walk={f / 18 + 0.2} look={-0.4} /></group>
      <group position={[0, 0, 2.0]} rotation-y={0.4}><FlightCrew climb={0.35} suit="#c8903f" /></group>
    </group>
  ) },
  { pos: [1.4, 0.95, 0.9], look: [0.2, 0.55, 0], fov: 34, body: () => (
    <group>
      <FlightCrew seated stick={1} pull={0.6} throttle={0.9} controls look={0.35} />
    </group>
  ) },
  { pos: [7, 1.4, 3.4], look: [0, 0.9, 0], body: (f) => (
    <group>
      <group position={[0, 0, -1.8]} rotation-y={0.4}><DeckCrew role="yellow" signal={1} f={f} /></group>
      <group position={[0, 0, -0.5]} rotation-y={0.3}><DeckCrew role="green" crouch={1} point={1} goggles /></group>
      <group position={[0, 0, 0.8]} rotation-y={0.9}><DeckCrew role="purple" run={f / 12} /></group>
      <group position={[0, 0, 2.0]} rotation-y={0.2}><DeckCrew role="red" brace={1} goggles /></group>
    </group>
  ) },
  { pos: [1.5, 1.68, 0.1], look: [0, 1.62, 0.05], fov: 28, body: () => (
    <group>
      <group position={[0, 0, -0.32]} rotation-y={0.35}><FlightCrew look={0.2} /></group>
      <group position={[0, 0, 0.4]} rotation-y={0.5}><DeckCrew role="white" look={-0.1} /></group>
    </group>
  ) },
];

export const CrewSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#16202c" }}>
      {ROWS.map((r, i) => (
        <AbsoluteFill key={i} style={{ top: i * 480, height: 480 }}>
          <DayStage size={[1080, 480]} shadowBox={6} quality="fast" ao={0}>
            <ShotCamera frame={f} shots={cam(r.pos, r.look, r.fov)} />
            {i !== 1 && <Deck />}
            {r.body(f)}
          </DayStage>
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};
