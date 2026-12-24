// A boatman on the Bay of Bengal gapes as Bangladesh outgrows Russia on "bigger".
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { SizedScene } from "./Sized";

const Who: React.FC<{ p: SceneProps }> = ({ p }) => {
  const m = motion(p);
  const xy: [number, number] = [190, 1190];   // the viewer, standing at the bottom-left of the frame, above the captions
  const w = m.at("bigger", 20);
  const raise = m.lerp([w - 2, w + 10], [0, 1]);
  return (
    <Alive x={xy[0]} y={xy[1]} k={m.pop(0, 6)} hit={w} seed="bangladesh" shadow={60}>
      <Char x={xy[0]} y={xy[1] + m.wave(64, 3)} s={115} outfit="shirt" face={m.t >= w ? "shock" : "neutral"} armR={[150 * raise, 100]} armL={[-150 * raise, -100]} />
    </Alive>
  );
};

const Bangladesh: React.FC<SceneProps> = (p) => <SizedScene p={p} extra={<Who p={p} />} />;
export default Bangladesh;
