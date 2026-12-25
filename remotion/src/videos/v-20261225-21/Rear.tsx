// Rear: "Not the back one. The boiler, firebox and cab are all bolted to the rear frame,"
// The stall, low beside the rear engine. "back": the "?" on the rear frame gives way to NOT THIS HALF. "boiler": a
// glowing copy of the boiler lowers onto the rear frame and the boiler lights. "firebox" (close): the firebox glows
// orange at the back of it. "cab": the cab settles on behind. "bolted" (medium): a row of bolts drives in along the
// rear frame, one after another. "rear": the rear frame and everything on it light as one block.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, chrome, Focus, glow, Label3D } from "../../three/index";
import { BB, type BigBoyPart } from "../../three/BigBoy";
import { Ask, camKeys, IllTag, k01, pulse, stall, StallStage } from "./props";

const BOLTS = [-6.4, -5.2, -4.0, -2.8, -1.6, -0.4, 0.8, 2.0, 3.2, 4.4];

const Rear: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const back = m.at("back", 8);
  const boiler = m.at("boiler", 30);
  const firebox = m.at("firebox", 45);
  const cab = m.at("cab", 62);
  const bolted = m.at("bolted", 80);
  const rear = m.at("rear", 105);
  // the parts keep their real black: each one is named on its word by a tag on a leader, a ghost of it lowers on, the
  // firebox glows from inside; only on "rear" does the rear frame and its wheels light amber as the one block
  // (2026-12-25 animator: a highlighted firebox and cab read as a cream glare filling the frame)
  const lit: BigBoyPart[] = f >= bolted ? ["rearFrame"] : [];
  const lower = (at: number) => 1.6 * (1 - k01(f, at, 12, (x) => 1 - (1 - x) * (1 - x)));
  const { boiler: bo, cab: cb } = BB;
  const step = Math.max(2, Math.round(Math.max(10, rear - bolted - 4) / BOLTS.length));
  return (
    <StallStage hit={[bolted, rear]} f={f} overlay={<IllTag />} loco={{ xray: 0, split: 1, highlight: lit, hot: 0.05 + 0.15 * k01(f, rear, 8) }}>
      <Camera3D keys={camKeys(p, { ...stall(), rearBlock: { look: [-2.4, 2.4, 0], dir: [-0.35, 0.42, 1], d: 30 }, bolts: { look: [-1.6, 2.1, 0.6], dir: [-0.3, 0.32, 1], d: 42 } })} seed="v2521-rear" />
      <Focus at={f < bolted ? [-2.4, 2.4, 0] : [-1.6, 1.9, 1.3]} range={16} />
      {/* the firebox's glow from inside: a warm light under its door that stays */}
      <pointLight position={[-4, 2.2, 2.0]} intensity={22 * k01(f, firebox, 10)} distance={6} color="#ff7a2a" />
      <Label3D at={[0.8, BB.boiler.y + 1.2, 0]} offset={[0.4, 2.0, 1.4]} text="BOILER" start={boiler} end={bolted + 4} px={60} color="#ffffff" />
      <Label3D at={[-4, BB.firebox.y1, 1.2]} offset={[0.6, 2.4, 1.6]} text="FIREBOX" start={firebox} end={bolted + 4} px={60} color="#ffb070" />
      <Label3D at={[-6.7, BB.cab.roof, 0.8]} offset={[-0.6, 1.6, 1.6]} text="CAB" start={cab} end={bolted + 4} px={60} color="#ffffff" />
      <Ask at={[-1.5, 1.4, 0.3]} start={0} end={back + 6} offset={[-0.5, 3.0, 1.2]} color="#ffad75" />
      <Label3D at={[-1.5, 1.4, 0.5]} offset={[-0.5, 3.0, 1.6]} text="NOT THIS HALF" start={back + 4} end={boiler + 10} px={56} color="#ff6a5a" />
      {/* the boiler and the cab lowering onto the rear frame, as glowing copies over the real ones */}
      {f >= boiler && f < boiler + 26 && (
        <mesh position={[(bo.x0 + bo.x1) / 2, bo.y + lower(boiler), 0]} rotation-z={Math.PI / 2} material={glow("#ffb340", 0.22)}>
          <cylinderGeometry args={[bo.r0, bo.r1, bo.x1 - bo.x0, 32, 1, true]} />
        </mesh>
      )}
      {f >= cab && f < cab + 26 && (
        <mesh position={[(cb.x0 + cb.x1) / 2, (cb.y0 + cb.y1) / 2 + lower(cab), 0]} material={glow("#ffb340", 0.12)}>
          <boxGeometry args={[cb.x1 - cb.x0, cb.y1 - cb.y0, cb.w]} />
        </mesh>
      )}
      {/* the bolts driving in along the rear frame, one after another */}
      {BOLTS.map((x, i) => {
        const at = bolted + i * step;
        if (f < at) return null;
        const k = k01(f, at, 5);
        return (
          <group key={x} position={[x, 1.88, 1.32]}>
            <mesh position={[0, 0, 0.35 * (1 - k)]} rotation-x={Math.PI / 2} material={chrome("#e6e9ee")}><cylinderGeometry args={[0.09, 0.09, 0.14, 6]} /></mesh>
            <mesh position={[0, 0, 0.02]} material={glow("#ffd9a0", 1)} scale={pulse(f, at + 5, 5) * 0.3 + 0.001}><sphereGeometry args={[1, 10, 8]} /></mesh>
          </group>
        );
      })}
      <Label3D at={[-1, 1.9, 1.3]} offset={[0.4, -1.4, 2.0]} text="BOLTED" start={bolted + 8} px={58} color="#ffb340" />
    </StallStage>
  );
};
export default Rear;
