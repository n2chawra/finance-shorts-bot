// Wood: "Dry wood barely takes any. Skin is full of water, so the signal drops, and a box below notices."
// The saw in the woodshop, the blade spinning with its blue signal ring. "Dry": a pine board slides through the blade,
// sawdust flying. "wood": the ring stays bright as the board passes, the gauge high. "Skin": the hot dog slides in
// instead. "water": droplets glint all over the hot dog. "drops" (close on the gauge): its needle falls and the ring
// dims. "box" (medium on the brake box): the cabinet and top go see-through, the yellow brake cartridge behind the blade
// under the table. "notices": its light flips from green to red.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { cartridgeCentre, Camera3D, Focus, glow, HotDog, Label3D, PineBoard, rnd, SAW, TableSaw, TECH } from "../../three/index";
import { camKeys, HOTDOG_Y, keys, k01, pulse, q, RecTag, Sawdust, SHOP, ShopStage, START_X, TOUCH_X } from "./props";

const Wood: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const dry = m.at("dry", 10);
  const wood = m.at("wood", 19);
  const skin = m.at("skin", 61);
  const water = m.at("water", 85);
  const drops = m.at("drops", 120);
  const box = m.at("box", 140);
  const notices = m.at("notices", 159);
  // the board: in from the operator's side, through the blade, out the back
  const boardX = keys(f, [[0, 0.62], [dry, 0.5], [skin - 4, -0.36]], (x) => x);
  const cutting = boardX < 0.36 && boardX > -0.26 ? 1 : 0;
  const dogX = keys(f, [[skin, START_X + 0.08], [water, TOUCH_X]], (x) => 1 - (1 - x) * (1 - x));
  const fall = k01(f, drops, 8, (x) => 1 - (1 - x) * (1 - x));
  const needle = k01(f, drops + 8, 16, (x) => 1 - (1 - x) * (1 - x));
  const meter = 0.8 + 0.02 * Math.sin(f * 0.6) - 0.65 * needle;
  const see = k01(f, box, 15);
  const cc = cartridgeCentre(0);
  return (
    <ShopStage f={f} overlay={<RecTag />}>
      <Camera3D keys={camKeys(p, SHOP)} seed="v2322-wood" drift={0.004} />
      <Focus at={f < drops ? [0.07, 0.88, 0] : f < box ? SHOP.front!.look : cc} range={0.45} />
      <TableSaw drop={0} blade={f * 0.9} blur={1} bladeGlow={0.75 * (1 - 0.8 * fall)} meter={meter} see={see} f={f}
        cartLed={f < box ? "off" : f < notices ? "green" : "red"} hit={[dry, drops]} />
      {f < skin && <PineBoard seed="wood-beat" size={[0.45, 0.019, 0.14]} position={[boardX, HOTDOG_Y, 0.0]} />}
      {/* the signal: bright while the dry board passes, it drains on "drops" once the wet hot dog touches */}
      {/* the box below, lit so it reads through the see-through cabinet: amber on "box", red on "notices" */}
      {see > 0.05 && (
        <mesh position={cc} rotation-z={SAW.cart.angle - Math.PI} material={glow(f < notices ? TECH.amber : "#ff3b30", q(0.45 + 0.4 * see + (f >= notices ? 0.15 * pulse(f, notices, 8) : 0)))} userData={{ noClip: true }}>
          <boxGeometry args={[0.104, 0.084, 0.04]} />
        </mesh>
      )}
      <Sawdust at={[0.115, 0.9, 0]} f={f} k={cutting * k01(f, dry, 4)} seed="wood-dust" />
      {f >= skin && <HotDog position={[dogX, HOTDOG_Y, 0]} rotation-y={Math.PI / 2} f={f} hit={[skin + 14]} />}
      {/* water: glints over the hot dog's skin */}
      {f >= water && Array.from({ length: 12 }, (_, i) => {
        const z = (rnd("drop", i) - 0.5) * 0.12, a = rnd("dropa", i) * Math.PI;
        const tw = 0.5 + 0.5 * Math.sin(f * 0.4 + i * 1.7);
        return (
          <mesh key={i} position={[dogX + 0.0125 * Math.cos(a), HOTDOG_Y + 0.011 + 0.0125 * Math.sin(a), z]} material={glow("#9fdcff", q(k01(f, water + i, 6) * (0.4 + 0.6 * tw)))} userData={{ noClip: true }}>
            <sphereGeometry args={[0.0038, 10, 8]} />
          </mesh>
        );
      })}
      <Label3D at={[boardX, HOTDOG_Y + 0.02, 0.05]} offset={[0.06, 0.08, -0.04]} text="DRY WOOD" start={wood} end={skin} px={56} color={TECH.amber} />
      <Label3D at={[dogX, HOTDOG_Y + 0.02, 0]} offset={[0.06, 0.08, -0.04]} text="SKIN: FULL OF WATER" start={water + 2} end={drops} px={52} color="#9fdcff" />
      <Label3D at={cc} offset={[-0.06, -0.08, -0.05]} text="BRAKE CARTRIDGE" start={box + 8} px={54} color={TECH.amber} />
    </ShopStage>
  );
};
export default Wood;
