// Listen: "On December twelfth, {fact1}, Marconi and his assistant George Kemp pressed the earpiece to listen."
// The Signal Hill hut by lamplight (medium): "december": the wall calendar shows the day with the year; "marconi":
// his photo head appears at the desk, named; "assistant": a second chair turns; "george": the lamp brightens; "kemp":
// his name writes on; "pressed" (close): the earpiece lifts; "earpiece": its cup glows; "listen" (extreme): rings pulse.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { PhotoHead } from "../../studio/photo";
import { Block, Camera3D, direct, Earpiece, FigLabel3D, glow, Label3D, SagWire, Stage3D, TECH, type V3 } from "../../three/index";
import { LAMP, k01, Planks } from "./props";

type Params = { fig?: { year?: string } };

const Listen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const dec = m.at("december", 0);
  const marconi = m.at("marconi", 20);
  const assistant = m.at("assistant", 30);
  const george = m.at("george", 40);
  const kemp = m.at("kemp", 46);
  const listen = m.at("listened", 64);
  const pressed = listen;
  const ear = listen + 4;
  const end = Math.max(m.end, listen + 16);
  const lift = k01(f, pressed, 10);
  const ep: V3 = [0.3, 1.05 + 0.6 * lift, 0.2 + 0.2 * lift];
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.7, -0.8], dir: [0.3, 0.2, 0.93], from: 5.2, to: 4.9, dur: 30, fov: 40 },
    { at: 30, move: "orbit", center: [0, 1.7, -0.8], radius: 4.9, height: 1.0, from: 0.31, to: 0.24, dur: Math.max(10, kemp - 30) },
    { at: kemp, move: "push", look: [0.3, 1.3, 0.1], dir: [0.3, 0.25, 0.92], to: 3.2, dur: Math.max(10, pressed - kemp) },
    { at: pressed, move: "push", look: ep, dir: [0.35, 0.25, 0.9], to: 2.4, dur: Math.max(10, listen - pressed) },
    { at: listen, move: "push", look: ep, dir: [0.3, 0.2, 0.93], to: 1.5, dur: Math.max(10, end - listen) },
  ]);
  const head = k01(f, marconi, 8) * (1 - k01(f, pressed, 8));
  const lamp = 0.4 + 0.6 * k01(f, george, 8);
  const ring = f >= listen ? ((f - listen) / 14) % 1 : -1;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={LAMP} floor={{ color: "#2a1c12", grid: false }} bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#0a0705", near: 5, far: 16 }}
        overlay={head > 0 ? (
          <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, opacity: head }}>
            <g transform={`translate(790, ${620 - 20 * (1 - head)})`}><PhotoHead name="marconi" r={130} /></g>
            <text x={790} y={840} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={58} fill="#ffffff">Marconi</text>
            {f >= kemp && <text x={790} y={910} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={54} fill={TECH.cyan} opacity={k01(f, kemp, 8)}>George Kemp</text>}
          </svg>
        ) : null}>
        <Camera3D keys={keys} seed="v120322-listen" />
        <Block size={[6, 4, 0.1]} preset="clay" color="#5a4130" position={[0, 2, -2]} />
        <Planks w={6} h={4} position={[0, 2, -1.94]} n={14} />
        <Block size={[2.6, 0.08, 1.2]} preset="clay" color="#6b4a2e" position={[0.3, 0.95, 0]} />
        {[[-0.9, -0.5], [-0.9, 0.5], [1.5, -0.5], [1.5, 0.5]].map(([x, z], i) => <Block key={i} size={[0.08, 0.95, 0.08]} preset="clay" color="#4a3220" position={[x!, 0.47, z!]} />)}
        {/* two chairs; the second turns toward the desk on "assistant" */}
        <Block size={[0.6, 0.08, 0.6]} preset="clay" color="#3d2a1c" position={[-0.4, 0.55, 0.9]} />
        <group position={[1.2, 0, 0.9]} rotation-y={-0.9 * (1 - k01(f, assistant, 10))}>
          <Block size={[0.6, 0.08, 0.6]} preset="clay" color="#3d2a1c" position={[0, 0.55, 0]} />
          <Block size={[0.6, 0.7, 0.06]} preset="clay" color="#3d2a1c" position={[0, 0.9, 0.3]} />
        </group>
        {/* the oil lamp */}
        <mesh position={[-0.7, 1.25, -0.2]} material={glow("#ffcf7a", lamp)}><sphereGeometry args={[0.12, 14, 10]} /></mesh>
        <pointLight position={[-0.7, 1.4, -0.2]} intensity={4 + 6 * lamp} distance={6} color="#ffcf8a" />
        {/* the wall calendar with the year */}
        <Block size={[0.9, 1.1, 0.04]} preset="clay" color="#efe6d2" position={[-1.6, 2.4, -1.93]} />
        <mesh position={[-1.6, 2.85, -1.9]} material={glow("#c43a2f", 0.7 * k01(f, dec, 6))}><boxGeometry args={[0.9, 0.22, 0.01]} /></mesh>
        <FigLabel3D fig={fig.year ?? ""} caption="December" at={[-1.6, 2.3, -1.85]} start={dec + 2} count={12} px={92} end={pressed + 6} />
        <SagWire a={[-1.6, 4, -1.95]} b={[0.3, 1.0, 0.2]} sag={0.4} lit={k01(f, ear, 6) * 0.6} />
        <Earpiece lit={k01(f, ear, 6)} position={ep} rotation-z={-1.3 + 1.0 * lift} />
        {ring >= 0 && <mesh position={[ep[0] + 0.35, ep[1] + 0.1, ep[2]]} rotation-y={Math.PI / 2} material={glow(TECH.amber, 0.8 * (1 - ring))}><torusGeometry args={[0.1 + 0.4 * ring, 0.012, 6, 32]} /></mesh>}
        <Label3D at={ep} offset={[-0.6, 0.5, 0.2]} text="listening" start={listen} end={end + 10} px={56} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Listen;
