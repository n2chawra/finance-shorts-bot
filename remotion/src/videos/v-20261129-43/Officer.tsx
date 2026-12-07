// Officer: "The officer meant to check left, sure someone would shut them."
// Inside the car deck at the bow: the officer walks away up the deck from the doors, toward us ("officer"); the plate on
// the post by the doors reads CHECK and blinks ("check"); he walks on and it turns to SHUT, his assumption ("left");
// the camera turns: the doors stand open on the sea, DOORS OPEN there ("shut").
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, direct, FigLabel3D, Focus, glow } from "../../three/index";
import { AMBER, CarDeck, CREAM, DECK_L, Person, RED, Shot3D } from "./World";

const Officer: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const officer = m.at("officer", 2), check = m.at("check", 15), thought = m.at("left", 28), shut = m.at("shut", 40);
  const px = DECK_L / 2 - 1.4 - Math.max(0, f - officer) * 0.02;
  const post: [number, number, number] = [DECK_L / 2 - 0.5, 0, -1.25];
  const keys = direct({}, [
    { at: 0, move: "push", look: [DECK_L / 2 - 1.7, 0.6, 0.35], dir: [-0.97, 0.06, 0.2], from: 2.6, to: 2.2, dur: Math.max(10, check), fov: 46 },
    { at: check, move: "push", look: [post[0], 0.5, post[2]], dir: [-0.85, 0.02, 0.52], from: 2.6, to: 2.2, dur: Math.max(8, shut - check) },
    { at: shut, move: "push", look: [DECK_L / 2 + 0.8, 0.4, 0], dir: [-0.99, 0.06, 0], from: 5.4, to: 4.6, dur: Math.max(8, m.end - shut) },
  ]);
  const blink = f >= check && f < thought ? (Math.floor((f - check) / 5) % 2 ? 1 : 0.3) : 0;
  return (
    <Shot3D f={f}>
      <Camera3D keys={keys} seed="hfe-officer" drift={0.01} />
      <Focus at={f < shut ? [post[0], 0.5, post[2]] : [DECK_L / 2, 0.4, 0]} range={3} />
      <CarDeck f={f} water={0} />
      <Person at={[px, 0, 0.35]} yaw={Math.PI} walk={f - officer} uniform="#1f2a3a" />
      <group position={post}>
        <mesh position={[0, 0.5, 0]}><boxGeometry args={[0.08, 1, 0.08]} /><meshStandardMaterial color="#5d6670" /></mesh>
        <mesh position={[0, 0.55, 0.06]} material={glow(f >= thought ? "#3a3f47" : "#6a4a1a", Math.max(0.5, blink))}><boxGeometry args={[0.56, 0.3, 0.02]} /></mesh>
        <FigLabel3D fig={f >= thought ? "SHUT" : "CHECK"} at={[0, 0.55, 0.075]} face="front" height={0.17} start={0} count={0} color={f >= thought ? CREAM : AMBER} plate={false} />
      </group>
      {f >= shut ? <FigLabel3D fig="DOORS OPEN" at={[DECK_L / 2 + 0.3, 0.75, 0]} face="camera" px={56} start={shut} count={0} color={RED} /> : null}
    </Shot3D>
  );
};
export default Officer;
