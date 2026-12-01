// Loop: "Camera or fingerprint reader next? Now look at your iPhone."
// The dark room, wide: "Camera": a camera lens glows on the left; "fingerprint": a fingerprint reader ring glows
// on the right; "reader": its ring pulses; "next": both fade; "now": the camera glides back to the iPhone and the
// face; "look": the notch glows; "iphone": the first dots spray out, as in the first frame (the loop).
import React, { useMemo } from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Photo } from "../../studio/photo";
import { Block, Camera3D, direct, glow, Label3D, mat, Stage3D, TECH } from "../../three/index";
import { BACK, DotCloud, faceDots, Head, IPhone, k01, q } from "./Parts";
import { OPEN_DIR, OPEN_LOOK } from "./Hook";

const Lens: React.FC<{ o: number }> = ({ o }) => (
  <group position={[0.9, 4.3, 2.4]} rotation-y={0.4} scale={0.7}>
    <Block size={[0.9, 0.9, 0.3]} radius={0.12} preset="brushed" color="#3b414c" />
    {[0.34, 0.24, 0.14].map((r, i) => (
      <mesh key={r} position={[0, 0, 0.16 + i * 0.02]} rotation-x={Math.PI / 2} material={i === 2 ? glow(TECH.cyan, q(0.3 + 0.6 * o)) : mat("glossy")}>
        <cylinderGeometry args={[r, r, 0.03, 32]} />
      </mesh>
    ))}
  </group>
);

const Ring: React.FC<{ o: number; pulse: number }> = ({ o, pulse }) => (
  <group position={[1.8, 1.2, 1.2]} rotation-z={0.5}>
    <mesh material={mat("glossy", "#1b1f27")}><cylinderGeometry args={[0.42, 0.42, 0.05, 40]} /></mesh>
    <mesh position={[0, 0.03, 0]} rotation-x={Math.PI / 2} material={glow(TECH.amber, q((0.3 + 0.5 * o) * pulse))}>
      <torusGeometry args={[0.42, 0.03, 8, 48]} />
    </mesh>
    {[0.08, 0.16, 0.24, 0.32].map((r) => (
      <mesh key={r} position={[0, 0.03, 0]} rotation-x={Math.PI / 2} material={glow(TECH.amber, q(0.25 * o))}>
        <torusGeometry args={[r, 0.008, 6, 32]} />
      </mesh>
    ))}
  </group>
);

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const camera = m.at("camera", 2);
  const fingerprint = m.at("fingerprint", 10);
  const reader = m.at("reader", 18);
  const next = m.at("next", 24);
  const now = m.at("now", 34);
  const look = m.at("look", 40);
  const iphone = m.at("iphone", 50);
  const end = Math.max(m.end, iphone + 14);
  const all = useMemo(() => faceDots(), []);
  const fade = 1 - k01(f, next, 12);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0.8, 2.6, 1.6], dir: [0.42, 0.22, -0.88], from: 7.0, to: 6.4, dur: Math.max(10, now), fov: 40 },
    { at: now, move: "push", look: [0, 2.6, 2.6], dir: OPEN_DIR, to: 4.4, dur: Math.max(10, end - now) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={BACK} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={6} fog={{ color: "#04060a", near: 9, far: 26 }}
        overlay={f >= now ? (
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0, opacity: k01(f, now, 10) }}>
            <g transform={`translate(540, ${360 + 5 * Math.sin(f * 0.08)})`}><Photo name="apple" s={170} t={f / 30} /></g>
          </svg>
        ) : null}>
        <Camera3D keys={keys} seed="v2922-loop" />
        <IPhone notch={0.4 + 0.6 * k01(f, look, 6)} lit={{ dot: 1, flood: 0.4, cam: 0.4 }} screen={0.25} />
        <Head />
        {f >= iphone && <DotCloud dots={all} k={0.6 + 0.1 * k01(f, iphone, 10)} show={0.6} size={0.05} bright={0.8} />}
        {fade > 0.02 && f >= camera && <Lens o={fade * k01(f, camera, 8)} />}
        {fade > 0.02 && f >= fingerprint && <Ring o={fade * k01(f, fingerprint, 8)} pulse={f >= reader ? 0.7 + 0.3 * Math.sin((f - reader) * 0.5) : 1} />}
        {f < next + 4 && <Label3D at={[0.9, 4.6, 2.4]} offset={[0, 0.35, 0.2]} text="camera" start={camera + 2} end={next + 4} px={56} color={TECH.cyan} align="center" />}
        {f < next + 4 && <Label3D at={[1.8, 1.3, 1.2]} offset={[0, 0.5, 0.2]} text="fingerprint reader" start={fingerprint + 2} end={next + 4} px={52} color={TECH.amber} align="center" />}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
