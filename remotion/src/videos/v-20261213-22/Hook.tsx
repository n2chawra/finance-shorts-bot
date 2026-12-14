// Hook: "IBM's first hard drive filled a whole cabinet."
// An old computer room (medium on "room"): IBM's disk cabinet beside the console desk. "IBM's": its name plate lights and
// the name writes on; "hard": the side panel fades to glass, the spinning stack inside; "drive": the arm slides up the
// stack; "filled": the camera moves round to the cabinet's full height; "cabinet": a height bracket draws floor to top.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, Focus, Label3D, RAMAC, Stage3D, TECH } from "../../three/index";
import { CabOutline, calmKeys, Drive, FLOOR, k01, pulse, RecTag, ROOM, SpinBlur } from "./props";

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const ibm = m.at("ibm", 2);
  const hard = m.at("hard", 14);
  const drive = m.at("drive", 22);
  const filled = m.at("filled", 34);
  const cabinet = m.at("cabinet", 50);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.7} dof={0.4} blur={1} light={1} threshold={0.92} overlay={<><RecTag /><SourceLine p={p} /></>}>
        <Camera3D keys={calmKeys(p, m.at, undefined, 40)} seed="v1322-hook" drift={0.015} />
        <Focus at={[0.2, 0.3, 0]} range={3} />
        <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff1dc" castShadow />
        <pointLight position={[1.2, 1.6, 1.5]} intensity={6} color="#cfe3ff" />
        {/* a warm key on the stack inside, so the drive reads through the glass from the first frame */}
        <pointLight position={[0.9, 0.5, 0.9]} intensity={2.5 + 2 * pulse(f, hard + 6, 14)} color="#ffd2a8" distance={3} />
        <SpinBlur spin={f * 0.5} k={0.4 + 0.6 * k01(f, hard, 12)} />
        <Drive f={f} spin={f * 0.5} see={0.55 + 0.45 * k01(f, hard, 12)} armY={0.05 + 0.45 * k01(f, drive, 20, Easing.inOut(Easing.back(1.2)))} armLit={k01(f, drive, 6)} cabHit={[ibm, cabinet]} hit={drive} />
        <Label3D at={[-0.35, FLOOR + RAMAC.H - 0.05, RAMAC.D / 2]} offset={[0.3, -0.2, 0.3]} text="IBM" start={ibm} px={84} color={TECH.white} />
        <CabOutline k={k01(f, filled + 6, 20, Easing.out(Easing.cubic))} />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
