// Flash: "and the stronger pulse hits all of it and blows it into a glowing cloud."
// The same view up the laser's path (medium): the flat tin disc inside its locked cyan ring, the main beam under it.
// "stronger": the thick main beam swings onto the falling disc. "pulse": it brightens and fattens as it climbs.
// "hits" (close): the beam slams into the whole disc, a flare across it. "blows": the disc bursts into a ball of
// violet-white plasma throwing sparks. "cloud" (medium on the vessel): the glowing cloud swells and lights the whole
// gold collector mirror below it.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, Focus, glow, Label3D, TECH, type WordCam } from "../../three/index";
import { LASER_PATH, LaserPulse, TinDrop } from "../../three/EuvSource";
import { A, camKeys, DROP_UP, IllTag, k01, lerpV, MAIN_FROM, pulse, SourceStage } from "./props";

const Flash: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const stronger = m.at("stronger", 9);
  const pulseW = m.at("pulse", 21);
  const hits = m.at("hits", 30);
  const blows = m.at("blows", 56);
  const cloud = m.at("cloud", 87);
  const swing = 0.55 + 0.45 * k01(f, Math.max(0, stronger - 6), 14);
  const power = 0.55 + 0.45 * k01(f, pulseW, 8);
  const main = 0.86 + 0.14 * k01(f, hits - 3, 4) + k01(f, blows + 6, 24);
  const state = 1 + 0.22 * k01(f, hits + 1, 10) + 0.78 * k01(f, blows, 16, Easing.out(Easing.cubic));
  // the burst stays a ball you can see round, never a white frame: the disc shrinks into a small core as it bursts
  // (the glow and sparks spread from it) and the camera stands back far enough to keep its halo inside the frame
  const size = DROP_UP * (1 - 0.4 * k01(f, blows, 12));
  const swell = 1 + 0.25 * k01(f, cloud, 18, Easing.out(Easing.cubic));
  const ring = 1 - k01(f, hits, 6);
  // the view up the laser's path as the aim beat left it; on "hits" a short push to 0.7 (not the anchor's close 0.45,
  // which put the lens inside the flare's glow), on "cloud" back to the whole vessel
  const anchors = { ...A, near: { ...A.target!, d: 0.7 } };
  const cams: WordCam[] = [{ sec: 0, size: "medium", on: "target" }, { at: "hits", size: "medium", on: "near" }, { at: "cloud", size: "medium", on: "vessel" }];
  return (
    <SourceStage f={f} stream={{ clear: 0.3 }} bloom={0.6}
      hit={[hits, blows, cloud]} vessel={{ mirrorLit: 0.15 + 0.35 * k01(f, blows, 10) + 0.5 * k01(f, cloud, 14) }}
      overlay={<IllTag />}>
      <Camera3D keys={camKeys(p, anchors, cams)} seed="v2621-flash" drift={0.002} />
      <Focus at={[0, 0, 0]} range={f < cloud ? 0.8 : 3} />
      <group scale={swell}>
        <TinDrop state={state} size={size} face={0} f={f} seed="v2621-aim" light={f >= blows + 4} />
      </group>
      <LaserPulse from={lerpV(MAIN_FROM, LASER_PATH.from, swing)} to={[0, -0.04, 0]} k={main} power={power} flare={false} f={f} />
      {/* the slam: the beam's hot spot spreads across the whole underside of the disc on "hits" (the kit's flare, with
          its point light, blacked the frame out in this look-up view) */}
      {f >= hits - 2 && f < blows + 8 && (
        <mesh position={[0, -0.012, 0]} rotation-x={Math.PI / 2} scale={0.3 + 0.7 * k01(f, hits - 2, 6, Easing.out(Easing.cubic))}
          material={glow("#ffb070", Math.round((0.35 + 0.6 * pulse(f, hits + 2, 12)) * (1 - k01(f, blows, 8)) * 20) / 20)}>
          <circleGeometry args={[0.105, 48]} />
        </mesh>
      )}
      {ring > 0.01 && (
        <mesh rotation-x={Math.PI / 2} material={glow(TECH.cyan, Math.round(0.9 * ring * 20) / 20)}><torusGeometry args={[0.11, 0.0045, 10, 72]} /></mesh>
      )}
      <Label3D at={[0, -0.25, 0]} offset={[0.16, -0.06, 0.1]} text="MAIN PULSE" sub="far stronger" start={stronger + 2} end={blows} px={56} color="#ff8a4a" />
      <Label3D at={[0, 0.05, 0]} offset={[0.35, 0.5, 0.3]} text="TIN PLASMA" sub="it shines the light" start={cloud + 4} px={56} color="#d8c2ff" />
    </SourceStage>
  );
};
export default Flash;
