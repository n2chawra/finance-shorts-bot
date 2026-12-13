// Loop: "Ropes or legs: which would you trust to set NASA's Perseverance rover down on Mars?"
// Back at the landing site (medium from the side). "Ropes": the stage comes back down and its three ropes swing down;
// "legs": beside it a ghost lander flashes in on four legs; "trust" (medium, low): the ghost fades; "set": the rover
// rises back up on the ropes; "NASA's": the thrusters flare; "rover": it sways on its ropes; "Mars" (medium on "hero"):
// the frame settles on the whole crane as in the first frame.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, CraneRod, DescentStage, DustBlast, Focus, mat, MARS_SKY, MarsGround, Stage3D } from "../../three/index";
import { camKeys, Crane, HANG_Y, k01, RecTag, STAGE_Y } from "./props";

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ropes = m.at("ropes", 2);
  const legs = m.at("legs", 14);
  const trust = m.at("trust", 28);
  const set = m.at("set", 40);
  const rover = m.at("rover", 50);
  const nasas = m.at("down", 58);
  const back = k01(f, ropes - 4, 18);
  const stageY = STAGE_Y + 10 * (1 - back);
  const up = k01(f, set, 22);
  const roverY = HANG_Y * up;
  const ghostK = k01(f, legs - 2, 6) * (1 - k01(f, trust, 14));
  const legMat = mat("clay", "#ff9b7a", { transparent: true, opacity: 0.75 * ghostK, depthWrite: false });
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={MARS_SKY} floor={false} bloom={0.55} dof={0.3} blur={1} light={1} threshold={0.95} fog={{ color: "#c99272", near: 30, far: 160 }} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1321-loop" />
        <Focus at={[0, 3.6, 0]} range={6} />
        <directionalLight position={[8, 12, 5]} intensity={1.6} color="#ffe6c8" castShadow />
        <MarsGround seed="jezero" />
        <DustBlast k={0.4 + 0.5 * k01(f, nasas, 10)} t={f} reach={6 + 3 * k01(f, nasas, 14)} seed="lp" />
        <Crane f={f} hit={[ropes, nasas]} roverHit={[set, rover]} stageAt={[0, stageY, 0]} roverAt={f < set ? [0, 0, 0] : undefined} rope={roverY < HANG_Y ? stageY - 0.45 - 1.3 - roverY : stageY - 0.45 - 1.3 - HANG_Y}
          sway={0.35 * k01(f, rover, 14) + 0.1 * up} plume={1.8 + 0.8 * k01(f, nasas, 8) - 0.4 * k01(f, rover, 16)} slack={0.6 * (1 - up)} settle={0.6 * (1 - up)} />
        {ghostK > 0.02 && (
          <group position={[-3, 0, -5]}>
            <group position={[0, 2.4, 0]}><DescentStage f={f} fire={0} ghost={ghostK} /></group>
            {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z], i) => <CraneRod key={i} a={[x! * 1.2, 2.2, z! * 1.0]} b={[x! * 2.0, 0.05, z! * 1.7]} r={0.12} material={legMat} />)}
          </group>
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
