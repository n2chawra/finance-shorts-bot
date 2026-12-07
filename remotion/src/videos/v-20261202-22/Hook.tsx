// Hook: "Why does a QR code still read upside down?" A parcel on a kitchen counter at night with a QR label
// on top (medium). "why": a phone slides in over it; "QR": a red scan line sweeps; "still": the corner squares flash;
// "upside": the parcel spins round; "down" (close): the squares lock again with a green tick as the camera pushes in.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, Label3D, mat, QRCode3D, Stage3D, TECH } from "../../three/index";
import { HeldPhone, Tick, WARM, k01 } from "./props";

export const LABEL_Y = 1.62;

const Hook: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const phone = m.at("why", 2);
  const reads = m.at("qr", 10);
  const qr = m.at("still", 18);
  const upside = m.at("upside", 30);
  const torn = m.at("down", 44);
  const how = m.at("down", 44);
  const end = Math.max(m.end, how + 16);
  const spin = Math.PI * k01(f, upside, 14);
  const scan = f >= reads ? ((f - reads) % 30) / 30 : -1;
  const lock = Math.max(k01(f, qr, 6) * (1 - k01(f, upside, 6)), k01(f, upside + 14, 6));
  const curl = 0;
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, LABEL_Y, 0], dir: [0.3, 0.85, 0.45], from: 5.2, to: 4.6, dur: Math.max(10, how), fov: 40 },
    { at: how, move: "push", look: [-0.45, LABEL_Y, -0.45], dir: [0.2, 0.9, 0.38], to: 2.4, dur: Math.max(10, end - how) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={4} fog={{ color: "#07060a", near: 8, far: 22 }}>
        <Camera3D keys={keys} seed="v120222-hook" />
        {/* the kitchen counter and a tiled wall */}
        <Block size={[9, 0.3, 5]} preset="clay" color="#5b4636" position={[0, -0.15, 0]} />
        <Block size={[9, 4, 0.2]} preset="clay" color="#2f3a40" position={[0, 2, -2.5]} />
        <group rotation-y={spin}>
          <Block size={[2.8, 1.6, 2.4]} preset="clay" color="#b08452" position={[0, 0.8, 0]} />
          <Block size={[2.82, 0.04, 0.3]} preset="clay" color="#c9b28a" position={[0, 1.61, 0.9]} />
          <QRCode3D size={1.5} rotation-x={-Math.PI / 2} position={[0, LABEL_Y, 0]} finders={lock} scan={scan} seed="hook" />
          {/* the torn corner of the label, curling up */}
          {curl > 0 && (
            <mesh position={[0.68, LABEL_Y + 0.02 + 0.12 * curl, 0.68]} rotation={[-Math.PI / 2 + curl * 0.9, 0, 0.7]} material={mat("white", "#e8e4d8", { side: 2 })}>
              <planeGeometry args={[0.5, 0.35]} />
            </mesh>
          )}
        </group>
        <HeldPhone position={[0.6 + 2.5 * (1 - k01(f, phone, 12)), LABEL_Y + 1.6, 0.8]} beam={k01(f, reads, 6)} tilt={0.45} />
        <Tick k={k01(f, torn + 8, 8)} position={[1.2, LABEL_Y + 0.9, 0.2]} s={1.4} />
        <Label3D at={[-0.5, LABEL_Y, -0.5]} offset={[-0.4, 0.9, -0.2]} text="QR code" start={qr + 2} end={end + 10} px={64} color={TECH.amber} align="center" />
      </Stage3D>
    </Freeze>
  );
};
export default Hook;
