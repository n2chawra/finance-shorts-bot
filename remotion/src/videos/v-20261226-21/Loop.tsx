// Loop: "The friend with the newest iPhone carries chips printed by that light, because"
// A friend's hand holding a new iPhone up in a dim room (medium), back toward us. "friend": the hand turns the phone
// toward the camera. "iPhone": its back goes see-through, showing the logic board inside. "chips" (close on the chip):
// the main chip lights violet, its fine lines glowing. "printed": a violet beam traces back from the chip into the dark.
// "light" (cut back inside the vessel, close on the crossing point): a falling tin drop, the red pre-pulse denting it
// and the thick main beam swinging onto it: the hook's first frame, so the video runs on into itself ("because ...").
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Board, Camera3D, Die, Dots3D, Focus, glow, IPhonePro, Label3D, Motes, PhoneHand, Stage3D, TECH, type CamAnchor, type V3 } from "../../three/index";
import { A, Beams, camKeys, CutFlash, flashForward, HeroDrop, IllTag, k01, MAIN_FF, PRE_FF, SourceStage } from "./props";

const CHIP: V3 = [0.15, 0.05, 0.066];
const P: Record<string, CamAnchor> = {
  ...A,
  phone: { look: [0.05, -0.15, 0], dir: [0.15, 0.08, 1], d: 5.6 },
  chip: { look: CHIP, dir: [0.1, 0.05, 1], d: 3.2 },
};
const ROOM = { top: "#1c1a2a", bottom: "#07070c", glow: "rgba(255,190,140,0.08)" };

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const friend = m.at("friend", 13);
  const iphone = m.at("iphone", 46);
  const chips = m.at("chips", 72);
  const printed = m.at("printed", 82);
  const light = m.at("light", 101);
  const end = m.end;
  const keys = camKeys(p, P);
  if (f >= light) {
    const F = Math.min(0, f - end + 1);
    const ff = flashForward(F);
    return (
      <SourceStage f={f} vessel={{ mirrorLit: 0.35 }} overlay={<><IllTag /><CutFlash f={f} at={light} /></>}>
        <Camera3D keys={keys} seed="v2621-loop" drift={0.004} />
        <Focus at={ff.at} range={0.6} />
        <HeroDrop at={ff.at} state={ff.state} face={ff.face} f={F} seed="v2621-ff" />
        <Beams at={ff.at} pre={ff.pre} main={ff.main} mainFrom={MAIN_FF} preFrom={PRE_FF} f={F} />
      </SourceStage>
    );
  }
  // the hand turns the phone toward us and on a little past square, so its fingers are seen wrapping the right edge
  const turn = 0.5 - 0.8 * k01(f, friend, 24);
  const see = k01(f, iphone, 14);
  const lit = k01(f, chips, 10);
  const beamK = k01(f, printed, 16);
  // the beam from the chip back into the dark, as a line of round violet dots
  const far: V3 = [-2.6, 3.6, -9];
  const n = Math.round(60 * beamK);
  const pts: V3[] = Array.from({ length: n }, (_, i) => {
    const t = i / 60;
    return [CHIP[0] + (far[0] - CHIP[0]) * t, CHIP[1] + (far[1] - CHIP[1]) * t, CHIP[2] + (far[2] - CHIP[2]) * t];
  });
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.7} dof={0.5} blur={0.6} light={0.9} overlay={<IllTag />}>
        <directionalLight position={[3, 5, 6]} intensity={1.6} color="#ffe6cc" castShadow />
        <pointLight position={[-2.5, 1.5, 3]} intensity={10} distance={9} color="#9fb6ff" />
        <pointLight position={[3.5, -1.5, 1.2]} intensity={2.5} distance={8} color="#ffc08a" />
        <hemisphereLight args={["#6d6a8a", "#141218", 0.5]} />
        <Motes f={f} spec={{ c: [0, 0, -3], r0: 3, r1: 9, size: 0.05, n: 60, color: "#c8b8ff" }} />
        <Camera3D keys={keys} seed="v2621-loop" drift={0.01} />
        <Focus at={f < chips ? [0, 0, 0] : CHIP} range={2} />
        <group position={[0, 0.05 * Math.sin(f * 0.05), 0]} rotation-y={turn}>
          <IPhonePro see={see} screen={0.5} f={f} hit={[iphone]}>
            {see > 0.05 && (
              <group>
                <Board size={[1.02, 1.5]} thick={0.004} seed="v2621-board" dark rotation-x={Math.PI / 2} position={[0.05, -0.05, 0.063]} />
                <Die size={0.34} thick={0.006} lit={0.2 + 0.6 * lit} seed="v2621-a18" rotation-x={Math.PI / 2} position={CHIP} />
                {/* a violet glow round the chip's edge (not a plane over it: that hid the die's lines under a white square) */}
                {lit > 0.02 && <mesh position={[CHIP[0], CHIP[1], CHIP[2] + 0.006]} rotation-z={Math.PI / 4} material={glow("#b48cff", Math.round((0.3 + 0.5 * lit) * 20) / 20)}><ringGeometry args={[0.245, 0.27, 4]} /></mesh>}
              </group>
            )}
          </IPhonePro>
          <PhoneHand />
        </group>
        {n > 1 && <Dots3D points={pts} color="#c9a8ff" size={0.05} bright={2.2} />}
        <Label3D at={[-0.4, -0.6, 0.1]} offset={[-0.2, -0.15, 0.2]} text="NEWEST IPHONE" start={iphone + 4} end={chips} px={54} color={TECH.white} />
        <Label3D at={[CHIP[0] + 0.17, CHIP[1], CHIP[2]]} offset={[0.18, 0.3, 0.1]} text="MAIN CHIP" sub="printed by EUV light" start={chips + 4} px={54} color="#d8c2ff" />
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
