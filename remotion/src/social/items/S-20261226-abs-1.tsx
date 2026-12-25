/**
 * S-20261226-abs-1 (post, cutaway): a gas pump nozzle cut open lengthwise in a car's cut-open filler neck, seen from the
 * side at the pump in low evening sun. Fuel has just covered the sensing hole in the spout's underside (glow + a round
 * close-up); the air tube runs from it to the diaphragm; the main valve is shut on its seat. Model: art-20261226-abs-1.tsx.
 */
import React from "react";
import * as THREE from "three";
import { PerspectiveCamera, RenderTexture } from "@react-three/drei";
import { DayStage, type V3 } from "../../three/daylight/stage";
import { BRANDS, Callout, Foot, Headline, SAFE, Scrim, SIZE, Slide, type SocialItem } from "../kit";
import { StillCam, toScreen, type Pose } from "./art-20261225-abs-1";
import { Car, Forecourt, HOLE, Nozzle, nz, PART, RO, spoutAt } from "./art-20261226-abs-1";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const { w: W, h: H } = SIZE.post;
const POSE: Pose = { pos: [5.6, 1.1, 10.2], look: [1.13, -0.2, 0], fov: 27.5 };
const at = (p: V3) => toScreen(p, POSE, W, H);
const hole = nz(HOLE);
const R = 172; // the close-up's radius
const LENS: [number, number] = [812, 1000];
const CLOSE: Pose = { pos: [hole[0] + 1.5, hole[1] - 0.1, 2.6], look: [hole[0] - 0.06, hole[1] + 0.02, 0], fov: 15 };

/** the round close-up, drawn in the same scene on a disc in front of the camera, so it has the same light and grade */
const CloseUp: React.FC = () => {
  const cam = new THREE.PerspectiveCamera(POSE.fov, W / H, 0.05, 900);
  cam.position.set(...POSE.pos); cam.lookAt(...POSE.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const dir = new THREE.Vector3((LENS[0] / W) * 2 - 1, 1 - (LENS[1] / H) * 2, 0.5).unproject(cam).sub(cam.position);
  const fwd = cam.getWorldDirection(new THREE.Vector3()), d = 2;
  const p = cam.position.clone().add(dir.multiplyScalar(d / dir.dot(fwd)));
  return (
    <mesh position={p} quaternion={cam.quaternion}>
      <circleGeometry args={[(R / H) * 2 * d * Math.tan((POSE.fov * Math.PI) / 360), 64]} />
      <meshBasicMaterial toneMapped={false} fog={false}>
        <RenderTexture attach="map" width={1024} height={1024} samples={4}>
          <PerspectiveCamera makeDefault manual aspect={1} position={CLOSE.pos} fov={CLOSE.fov} near={0.05} far={50} onUpdate={(c) => { c.lookAt(...CLOSE.look); c.updateProjectionMatrix(); }} />
          <color attach="background" args={["#20303c"]} />
          <hemisphereLight args={["#dfeaff", "#8a6f4e", 1.3]} />
          <directionalLight position={[8, 5, 12]} intensity={2.6} color="#fff1d8" />
          <Car />
          <Nozzle />
        </RenderTexture>
      </meshBasicMaterial>
    </mesh>
  );
};

const Scene: React.FC = () => (
  <DayStage sun={[15, 11, 19]} shadowAt={[0.6, -0.2, 0]} shadowBox={5.5} softShadows={8} fog={{ near: 60, far: 420 }} fogColor="#f0dcc0" toneMap="aces" exposure={0.82}
    grade={{ base: "day", warmth: 0.2, saturation: 1.08 }}>
    <StillCam pose={POSE} far={600} />
    <Forecourt />
    <Car />
    <Nozzle />
    <CloseUp />
  </DayStage>
);

const Picture: React.FC = () => {
  const h = at(hole);
  const c = toScreen(nz(spoutAt(0.898, RO + 0.02)), CLOSE, 2 * R, 2 * R);
  const spot: [number, number] = [LENS[0] - R + c[0] + 1, LENS[1] - R + c[1] + 25];
  const a = Math.atan2(LENS[1] - h[1], LENS[0] - h[0]);
  const e: [number, number] = [LENS[0] - Math.cos(a) * R, LENS[1] - Math.sin(a) * R], s: [number, number] = [h[0] + Math.cos(a) * 34, h[1] + Math.sin(a) * 34];
  return (
    <Slide kind="post" art={<Scene />}>
      <Scrim top={360} bottom={200} color="10,16,24" />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id="g"><stop offset="0" stopColor="#d8f5ff" stopOpacity=".95" /><stop offset=".35" stopColor={brand.accent} stopOpacity=".55" /><stop offset="1" stopColor={brand.accent} stopOpacity="0" /></radialGradient></defs>
        <circle cx={h[0]} cy={h[1]} r={62} fill="url(#g)" opacity={0.4} />
        {[[16, 0.55, brand.ink], [7, 1, brand.accent]].map(([w, o, c]) => (
          <g key={String(w)} stroke={String(c)} strokeWidth={Number(w)} opacity={Number(o)} fill="none" strokeLinecap="round">
            <circle cx={h[0]} cy={h[1]} r={34} /><line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} />
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", left: LENS[0] - R, top: LENS[1] - R, width: 2 * R, height: 2 * R, borderRadius: "50%", border: `9px solid ${brand.accent}`, boxSizing: "border-box", boxShadow: "0 10px 34px rgba(0,0,0,.55)" }} />
      <Headline kind="post" y={SAFE.post.top} size={84} accent={brand.accent}>This <b>tiny hole</b> knows your tank is full</Headline>
      <Callout kind="post" brand={brand} at={at(nz(PART.diaphragm))} x={410} y={291} text="Diaphragm" />
      <Callout kind="post" brand={brand} at={at(nz(PART.poppet))} x={815} y={300} text="Valve snaps shut" />
      <Callout kind="post" brand={brand} at={at(nz(PART.tube))} x={170} y={620} text="Air tube" />
      <Callout kind="post" brand={brand} at={spot} x={LENS[0]} y={LENS[1] + R + 14} text="Sensing hole" />
      <Foot kind="post" brand={brand} source="Source: HowStuffWorks, US Patent 4,130,148. Simplified." />
    </Slide>
  );
};

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "post", slides: [Picture] };
export default item;
