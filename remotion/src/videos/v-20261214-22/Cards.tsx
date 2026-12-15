// Cards: "Before this, a company's records sat in trays of punched cards, searched one box at a time."
// An accounting office of the time, seen down the length of the card trays so they run away from the camera (medium).
// "Before": three trays of cards stand on the table and the room settles in; "records": the trays fill with cards,
// packed tight, front to back; "trays": a fourth tray slides in beside them; "cards": the cards lean and settle;
// "searched" (close at the front of the first tray): its cards flip forward one by one; "box": that tray stops and the
// next tray's cards flip; "time" (medium): the flipping stops, nothing found.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Camera3D, CardBoxes, Focus, glow, mat, OfficeRoom, Stage3D, TECH } from "../../three/index";
import { ANCH, camKeys, Hit, k01, RecTag, WARM } from "./props";

type V3 = [number, number, number];
const anchors = {
  ...ANCH,
  cards: { look: [-0.05, 0.08, 0.1] as V3, dir: [-1, 0.75, 0.45] as V3, d: 2.4 },
  cardsClose: { look: [-0.5, 0.1, -0.06] as V3, dir: [-1, 0.55, 0.55] as V3, d: 1.8 },
};
const GAP = 0.17;

const Cards: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const before = m.at("before", 10);
  const records = m.at("records", 53);
  const trays = m.at("trays", 86);
  const cards = m.at("cards", 119);
  const searched = m.at("searched", 130);
  const box = m.at("box", 152);
  const time = m.at("time", 185);
  const fill = 0.5 + 0.5 * k01(f, records, 24, Easing.out(Easing.cubic));
  const slideIn = k01(f, trays, 16, Easing.out(Easing.back(0.9)));
  const settle = k01(f, cards, 10);
  const riffle = (t: number) => (t === 0 ? k01(f, searched, Math.max(10, box - searched), Easing.linear) * (1 - k01(f, box, 4))
    : t === 1 ? k01(f, box, Math.max(10, time - box), Easing.linear) * (1 - k01(f, time, 6)) : 0);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={WARM} floor={false} bloom={0.4} dof={0.5} blur={0.5} light={0.65} overlay={<RecTag />}>
        <Camera3D keys={camKeys(p, m.at, anchors)} seed="v1422-cards" blur={0.4} />
        <Focus at={f >= searched && f < time ? [-0.5, 0.1, -0.06] : [0, 0.1, 0]} range={2} />
        <directionalLight position={[-2, 5, 3]} intensity={1.1} color="#fff1dc" castShadow />
        <pointLight position={[-0.7, 0.9, -0.1]} intensity={2.2} color="#ffd9a8" />
        <group position={[0, -0.78, 0]}><OfficeRoom /></group>
        {/* the place being searched: a warm band riding along the tray as its cards flip, one tray, then the next */}
        {[0, 1].map((t) => {
          const r = riffle(t);
          const on = t === 0 ? k01(f, searched, 4) * (1 - k01(f, box, 6)) : k01(f, box, 4) * (1 - k01(f, time, 8));
          return on > 0.02 ? <mesh key={`b${t}`} position={[-0.66 + 1.32 * r + 0.03, 0.065, -0.24 + t * GAP]} material={glow(TECH.amber, 0.55 * on)}><boxGeometry args={[0.05, 0.006, 0.13]} /></mesh> : null;
        })}
        <mesh position={[0, -0.025, 0.02]} material={mat("clay", "#2a3240")} castShadow receiveShadow><boxGeometry args={[1.6, 0.05, 0.84]} /></mesh>
        {[0, 1, 2, 3].map((t) => {
          const k = t < 3 ? 0.5 + 0.5 * k01(f, before - 8 + t * 3, 12, Easing.out(Easing.cubic)) : slideIn;
          if (k <= 0.01) return null;
          const z = -0.24 + t * GAP;
          const dy = t < 3 ? -0.05 * (1 - k) : 0.5 * (1 - slideIn);
          return (
            <group key={t} position={[0, dy, z + 0.24]}>
              <Hit f={f} hit={t === 3 ? [trays + 10] : t === 0 ? [searched] : t === 1 ? [box] : []} amount={0.02}>
                <CardBoxes k={fill} riffle={riffle(t)} trays={1} perTray={110} f={f + 7 * t + 9 * settle} table={false} />
              </Hit>
            </group>
          );
        })}
      </Stage3D>
    </Freeze>
  );
};
export default Cards;
