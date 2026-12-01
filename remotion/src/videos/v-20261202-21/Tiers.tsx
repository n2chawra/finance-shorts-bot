// Tiers: "On MSC Irina, one of the biggest container ships, that's how boxes stack up to {fact2} high."
// At a quay at dusk beside the hull (medium): "MSC": the name writes on the hull; "biggest": the camera slides along;
// "boxes": a quay crane lowers one more box on top; "stack" (wide): the camera cranes up the stack while a tier marker
// counts up; "that's": the stack sways and holds; "high" (medium): the count lands, looking down the stack.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Camera3D, ContainerShip, direct, FigLabel3D, glow, Label3D, mat, Ocean, QuayCrane, Stage3D, TECH, Block } from "../../three/index";
import { DUSK, SHIP, k01 } from "./props";

type Params = { fig?: { tiers?: string } };
/** the hull's bottom (the hold floor) and the deck line, ship units (L = 24); the scale has one tick per tier, from
 * params.fig.tiers */
const KEEL = -24 * 0.06 + 0.15, DECK_Y = 24 * 0.06;

const Tiers: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const TICKS = Math.max(1, Math.round(Number((fig.tiers ?? "").replace(/[^0-9.]/g, "")) || 1));
  const msc = m.at("msc", 4);
  const biggest = m.at("biggest", 24);
  const boxes = m.at("boxes", 46);
  const stack = m.at("stack", 56);
  const high = m.at("high", 76);
  const what = m.at("that's", 40);
  const keeps = high;
  const end = Math.max(m.end, keeps + 16);
  const top = Math.max(...SHIP.boxes.map((b) => b.p[1])) + SHIP.box[1];
  const keys = direct({}, [
    { at: 0, move: "push", look: [-8, 0.9, -1.7], dir: [0.15, 0.1, -1], from: 8, to: 7.4, dur: Math.max(10, biggest), fov: 40 },
    { at: biggest, move: "fly", path: [[-6, 1.2, -9.2], [-2, 1.6, -9.6], [1, 2.2, -10.5]], look: [0, 1.6, 0], dur: Math.max(10, stack - biggest) },
    { at: stack, move: "push", look: [-0.3, 0.6, -1.9], dir: [0.1, 0.12, -1], to: 14.5, dur: Math.max(10, keeps - stack) },
    { at: keeps, move: "push", look: [-0.3, 0.55, -1.9], dir: [0.18, 0.15, -1], to: 13.5, dur: Math.max(10, end - keeps) },
  ]);
  const drop = 1 - k01(f, boxes, 14);
  const sway = f >= what ? 0.03 * Math.sin((f - what) / 3) * (1 - k01(f, keeps, 14)) : 0;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={false} bloom={1} dof={0} blur={1} shadowBox={14} fog={{ color: "#0b0a14", near: 20, far: 60 }}
        overlay={<SourceLine p={p} />}>
        <Camera3D keys={keys} seed="v120221-tiers" />
        {/* the water, cut away along the near side of the hull once the scale starts (a section, so the hold shows) */}
        <group position={[0, 0, f >= stack ? 31.5 : 0]}>
          <Ocean frame={f} size={f >= stack ? 62 : 120} segments={120} color="#1a2a3c" waves={{ amp: 0.05, length: 5, speed: 0.03 }} />
        </group>
        {f >= stack && <mesh position={[0, -0.9, 0.48]} material={mat("clay", "#0d1a28")}><boxGeometry args={[60, 1.8, 0.02]} /></mesh>}
        {/* the quay behind the ship */}
        <Block size={[60, 1.2, 8]} preset="clay" color="#3a3a42" position={[0, 0.1, 6.5]} />
        <group rotation-x={sway}>
          <ContainerShip length={24} />
          {/* the box arriving on top of the stack */}
          {f >= boxes - 2 && (
            <mesh position={[0.6, top + 0.08 + drop * 2.2, -0.2]}>
              <boxGeometry args={[SHIP.box[0], SHIP.box[1], SHIP.box[2]]} />
              <meshPhysicalMaterial color="#d9a21b" roughness={0.6} metalness={0.2} />
            </mesh>
          )}
        </group>
        <QuayCrane position={[0.6, 0.7, 6]} rotation-y={Math.PI} height={top + 2.2} reach={8} trolley={0.78} drop={1.6 + drop * 2.2} />
        <Label3D at={[-9, 0.7, -1.7]} offset={[0.4, -0.9, -0.6]} text="MSC Irina" start={msc + 2} end={stack} px={72} color={TECH.white} align="center" />
        {/* the tier scale on the hull: from the bottom of the hold, past the deck line, to the top of the deck stack */}
        {f >= stack && (() => {
          const k = k01(f, stack, Math.max(10, high - stack));
          const y0 = KEEL, y1 = KEEL + (top - KEEL) * k;
          return (
            <group position={[0.6 - SHIP.box[0] * 0.7, 0, -1.95]}>
              <mesh position={[0, (y0 + y1) / 2, 0]} material={glow(TECH.amber, 0.95)}><boxGeometry args={[0.05, Math.max(0.01, y1 - y0), 0.05]} /></mesh>
              {Array.from({ length: TICKS }, (_, i) => {
                const y = KEEL + ((i + 1) / TICKS) * (top - KEEL);
                return y <= y1 ? <mesh key={i} position={[0.07, y, 0]} material={glow(TECH.amber, 0.8)}><boxGeometry args={[0.14, 0.02, 0.02]} /></mesh> : null;
              })}
              <mesh position={[0.25, DECK_Y, 0]} material={glow(TECH.cyan, 0.9 * k)}><boxGeometry args={[0.5, 0.03, 0.03]} /></mesh>
            </group>
          );
        })()}
        {f >= stack && <Label3D at={[0.6 - SHIP.box[0] * 0.7, KEEL + 0.6, -1.95]} offset={[1.3, 0.5, -0.3]} text="hold" start={stack + 4} end={end + 10} px={56} color={TECH.cyan} align="center" />}
        {f >= stack && <Label3D at={[0.6 - SHIP.box[0] * 0.7, DECK_Y, -1.95]} offset={[1.3, 0.3, -0.3]} text="deck" start={stack + 14} end={end + 10} px={56} color={TECH.cyan} align="center" />}
        {f >= stack && (
          <FigLabel3D fig={fig.tiers ?? ""} caption="boxes high" at={[0.6 - SHIP.box[0] * 0.7 - 2.4, top - 0.6, -1.95]} start={stack + 2} count={Math.max(10, high - stack)} px={110} end={end + 10} />
        )}
      </Stage3D>
    </Freeze>
  );
};
export default Tiers;
