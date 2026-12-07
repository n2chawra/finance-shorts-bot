// Store: "By {fact4}, a {fact5}-storey New York store let its shoppers ride one."
// A New York street at dusk (wide): "by": gas lamps light along it; "new": the year plate lights; "york": the camera glides up the store's
// cast-iron front; "store" (medium): the front opens to show its floors inside; "let": the car's gate slides open; "shoppers": small shoppers step into
// the car; "ride" (close): the car rises floor to floor while the dial counts the floors. The year is on the sign.
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, Crowd3D, direct, ElevatorCar, FigLabel3D, glow, mat, Stage3D, TECH } from "../../three/index";
import { DUSK, k01 } from "./props";

type Params = { fig?: { year?: string; floors?: string } };
const STOREY = 3;

const Store: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const N = Math.max(2, Math.min(12, Math.round(Number((fig.floors ?? "").replace(/[^0-9.]/g, "")) || 5)));
  const H = N * STOREY;
  const lamps = m.at("by", 0);
  const sign = 60; // two seconds in: the shop sign lights while the year is said
  const plate = m.at("new", 8);
  const gate = m.at("let", 34);
  const york = m.at("york", 10);
  const store = m.at("store", 24);
  const shoppers = m.at("shoppers", 40);
  const ride = m.at("ride", 56);
  const end = Math.max(m.end, ride + 20);
  const open = k01(f, store, 12);
  const carY = 0.05 + (H - STOREY) * k01(f, ride, Math.max(20, end - ride), (t) => t);
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, H * 0.4, 0], dir: [0.35, 0.05, 0.94], from: H * 1.9, to: H * 1.82, dur: 30, fov: 42 },
    { at: 30, move: "orbit", center: [0, H * 0.4, 0], radius: H * 1.8, height: H * 0.5, from: 0.05, to: 0.035, dur: 30 },
    { at: 60, move: "orbit", center: [0, H * 0.4, 0], radius: H * 1.75, height: H * 0.45, from: 0.035, to: 0.02, dur: Math.max(10, york - 60) },
    { at: york, move: "crane", look: [0, H * 0.55, 0], base: [6, 0, 20], from: 3, to: H * 0.6, dur: Math.max(10, store - york) },
    { at: store, move: "push", look: [0, H * 0.45, 0], dir: [0.3, 0.1, 0.95], to: H * 1.15, dur: Math.max(10, ride - store) },
    { at: ride, move: "push", look: [0, carY + 1.4, 0], dir: [0.35, 0.1, 0.93], to: 8, dur: Math.max(10, end - ride) },
  ]);
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={DUSK} floor={{ color: "#1c1a20", grid: false }} bloom={1} dof={0} blur={1} shadowBox={18} fog={{ color: "#0b0a12", near: 22, far: 70 }}>
        <Camera3D keys={keys} seed="v120321-store" />
        {/* the floors inside, seen as the front opens */}
        {Array.from({ length: N }, (_, i) => (
          <group key={i} position={[0, i * STOREY, 0]}>
            <Block size={[9, 0.25, 6]} preset="clay" color="#3a3236" position={[0, 0, 0]} />
            <mesh position={[0, 1.6, -2.9]} material={glow("#ffd9a0", 0.25 + 0.2 * open)}><boxGeometry args={[8, 2.6, 0.05]} /></mesh>
            {/* counters and shelves */}
            <Block size={[2.2, 0.9, 0.6]} preset="clay" color="#6b4a2e" position={[-2.8, 0.55, -1.6]} />
            <Block size={[2.2, 0.9, 0.6]} preset="clay" color="#6b4a2e" position={[2.8, 0.55, -1.6]} />
          </group>
        ))}
        <Block size={[9.2, 0.4, 6.2]} preset="clay" color="#2e2a30" position={[0, H, 0]} />
        {/* the cast-iron front: columns and arched windows; it slides away on "store" */}
        <group position={[0, 0, 3.1 + 7 * open]}>
          {Array.from({ length: N }, (_, i) => Array.from({ length: 5 }, (_, j) => (
            <group key={`${i}-${j}`} position={[-3.6 + j * 1.8, i * STOREY + 1.5, 0]}>
              <mesh position={[0.9, 0, 0]} material={mat("clay", "#9a8f7c")}><boxGeometry args={[0.22, STOREY, 0.3]} /></mesh>
              <mesh material={glow("#ffd59a", 0.22)}><boxGeometry args={[1.2, 2, 0.05]} /></mesh>
            </group>
          )))}
          <mesh position={[0, H / 2, -0.05]} material={mat("clay", "#7d705e")}><boxGeometry args={[9.4, H, 0.1]} /></mesh>
        </group>
        {/* the shaft and the car rising inside */}
        <mesh position={[0, H / 2, -1.2]} material={mat("brushed", "#4a5262")}><boxGeometry args={[2.4, H, 0.08]} /></mesh>
        <ElevatorCar squeeze={1} crate={false} position={[0, carY, -0.6]} scale={0.9} />
        {/* the car's gate: slides aside on "let" */}
        <mesh position={[-0.55 * k01(f, gate, 10), carY + 1.05, 0]} material={mat("brushed", "#8d7a52")}><boxGeometry args={[1.3, 1.9, 0.04]} /></mesh>
        <Crowd3D count={9} area={[1.2, 0.8]} height={1.6} seed="shoppers" mood="stand" position={[0, carY + 0.08, -0.6]} visible={f >= shoppers} />
        <Crowd3D count={22} area={[14, 4]} height={1.7} seed="street" mood="stand" position={[0, 0, 7 + 7 * open]} />
        {/* the shop's sign over the door, lit two seconds in */}
        <mesh position={[0, 2.6, 3.4 + 7 * open]} material={glow("#ffcf86", 0.2 + 0.8 * k01(f, sign, 8))}><boxGeometry args={[4.2, 0.5, 0.06]} /></mesh>
        {/* gas lamps along the kerb */}
        {Array.from({ length: 6 }, (_, i) => (
          <group key={`l${i}`} position={[-12 + i * 4.8, 0, 10]}>
            <mesh position={[0, 1.8, 0]} material={mat("brushed", "#2b2b30")}><cylinderGeometry args={[0.06, 0.08, 3.6, 8]} /></mesh>
            <mesh position={[0, 3.7, 0]} material={glow("#ffd27a", k01(f, lamps + i * 3, 6))}><sphereGeometry args={[0.2, 12, 10]} /></mesh>
          </group>
        ))}
        <FigLabel3D fig={fig.year ?? ""} caption="New York" at={[-5.8, H * 0.75, 3.5]} start={plate} count={14} px={100} end={store + 30} />
        {f >= ride - 6 && <FigLabel3D fig={fig.floors ?? ""} caption="floors" at={[3.2, carY + 2.4, 1]} start={ride} count={Math.max(10, end - ride - 6)} px={110} end={end + 10} color={TECH.cyan} />}
      </Stage3D>
    </Freeze>
  );
};
export default Store;
