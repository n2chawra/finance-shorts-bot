// Loop: "So your menu's code began on a car-parts box, and your phone reads it the same way." A café table with a QR
// menu stand and a coffee cup (medium). "code": the code catches the light; "menu's": steam rises; "began": the code
// peels off the stand; "car-parts": it flies onto a car-parts box behind the table; "box" (wide): the box's rows of
// barcodes fade to one QR code; "phone" (medium): a phone slides in over the stand; "reads": the scan line sweeps;
// "same": the corner squares flash; "way" (close): the camera pushes in on the squares, as the opening.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Barcode3D, Block, Camera3D, direct, glow, mat, QRCode3D, Stage3D } from "../../three/index";
import { HeldPhone, WARM, k01 } from "./props";

const STAND: [number, number, number] = [0, 1.25, 0.3];

const Loop: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const code = m.at("code", 4);
  const menu = m.at("menu's", 10);
  const began = m.at("began", 18);
  const parts = m.at("car-parts", 28);
  const box = m.at("box", 38);
  const phone = m.at("phone", 52);
  const reads = m.at("reads", 60);
  const same = m.at("same", 70);
  const way = m.at("way", 80);
  const end = Math.max(m.end, way + 14);
  const fly = k01(f, began, Math.max(10, box - began));
  const back = k01(f, phone - 6, 10);
  const away = fly * (1 - back);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, 1.2, 0], dir: [0.3, 0.3, 0.9], from: 5.2, to: 4.8, dur: Math.max(10, box), fov: 40 },
    { at: box, move: "pullback", look: [0, 1.5, -1.5], dir: [0.3, 0.3, 0.9], to: 7.5, dur: Math.max(10, phone - box) },
    { at: phone, move: "push", look: [STAND[0], STAND[1], STAND[2]], dir: [0.25, 0.35, 0.9], to: 3.6, dur: Math.max(10, way - phone) },
    { at: way, move: "push", look: [STAND[0] - 0.25, STAND[1] + 0.25, STAND[2]], dir: [0.2, 0.3, 0.93], to: 2.0, dur: Math.max(10, end - way) },
  ]);
  const qrPos: [number, number, number] = [STAND[0] + (0 - STAND[0]) * away, STAND[1] + (1.9 - STAND[1]) * away, STAND[2] + (-2.38 - STAND[2]) * away];
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#07060a", near: 9, far: 22 }}>
        <Camera3D keys={keys} seed="v120222-loop" />
        {/* the café table and its menu stand */}
        <Block size={[5, 0.2, 3]} preset="clay" color="#6b4a33" position={[0, 0.6, 0.3]} />
        <Block size={[1.3, 1.3, 0.08]} preset="clay" color="#1d1f24" position={[STAND[0], STAND[1], STAND[2] - 0.06]} rotation-x={-0.15} />
        <QRCode3D size={1.05} position={qrPos} rotation-x={-0.15 * (1 - away)} finders={k01(f, same, 6)} scan={f >= reads && f < same + 10 ? ((f - reads) % 20) / 20 : -1} seed="menu" />
        {/* the coffee cup and its steam */}
        <group position={[1.5, 0.7, 0.6]}>
          <mesh position={[0, 0.3, 0]} material={mat("white", "#f2efe6", { roughness: 0.3, clearcoat: 0.6 })}><cylinderGeometry args={[0.3, 0.24, 0.6, 24]} /></mesh>
          {f >= menu && Array.from({ length: 4 }, (_, i) => (
            <mesh key={i} position={[0.05 * Math.sin((f + i * 12) / 9), 0.75 + (((f - menu) / 40 + i / 4) % 1) * 0.9, 0]} material={glow("#ffffff", 0.12)}>
              <sphereGeometry args={[0.12, 10, 8]} />
            </mesh>
          ))}
        </group>
        {/* the car-parts box behind the table: rows of barcodes fading to one QR code */}
        <group position={[0, 0, -3]}>
          <Block size={[2.4, 2.6, 1.2]} preset="clay" color="#b08452" position={[0, 1.3, 0]} />
          {[0, 1, 2].map((r) => (
            <group key={r} visible={k01(f, box, 10) < 0.95}>
              <Barcode3D w={1.6} h={0.4} position={[0, 2.3 - r * 0.48, 0.62]} seed={`lp${r}`} reveal={1 - k01(f, box, 10)} />
            </group>
          ))}
          {f >= parts && <mesh position={[0, 1.9, 0.61]} material={glow("#ffb340", 0.25 * k01(f, parts, 6) * (1 - back))}><planeGeometry args={[1.3, 1.3]} /></mesh>}
        </group>
        {f >= phone - 4 && <HeldPhone position={[STAND[0] + 1.3 + 2.2 * (1 - k01(f, phone, 12)), STAND[1] + 0.6, STAND[2] + 0.7]} beam={k01(f, reads, 6)} tilt={1.2} />}
      </Stage3D>
    </Freeze>
  );
};
export default Loop;
