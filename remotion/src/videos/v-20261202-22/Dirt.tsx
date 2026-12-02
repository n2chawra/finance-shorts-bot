// Dirt: "And factories are dirty, so extra blocks rebuild what's lost: up to {fact4} can be soiled or torn." A QR code on
// a steel crate on a factory floor (medium). "factories": a forklift rolls past; "dirty": an oily smear spreads on the
// code; "extra" (wide): the code lifts apart into three labelled layers; "blocks": the data and repair blocks glow;
// "rebuild": cyan blocks flow into the smeared patch; "lost": the smear grows; "soiled" (close): the share counter on
// the crate counts up; "torn": the layers fold back together and the scanner still reads it (a green tick).
import React from "react";
import { Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Block, Camera3D, direct, FigLabel3D, glow, Label3D, QRCode3D, Stage3D, TECH } from "../../three/index";
import { COOL, Tick, k01 } from "./props";

type Params = { fig?: { share?: string } };
const Y = 1.9, Z = 1.02, S = 1.6;

const Dirt: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const factories = m.at("factories", 2);
  const dirty = m.at("dirty", 16);
  const extra = m.at("extra", 26);
  const blocks = m.at("blocks", 36);
  const rebuild = m.at("rebuild", 44);
  const lost = m.at("lost", 54);
  const soiled = m.at("soiled", 80);
  const torn = m.at("torn", 96);
  const end = Math.max(m.end, torn + 18);
  const explode = k01(f, extra, 12) * (1 - k01(f, torn, 10));
  const damage = 0.35 * k01(f, dirty, 12) + 0.65 * k01(f, lost, Math.max(10, soiled + 12 - lost));
  const keys = direct({}, [
    { at: 0, move: "push", look: [0, Y, Z], dir: [0.35, 0.15, 1], from: 5.6, to: 5.0, dur: Math.max(10, extra), fov: 40 },
    { at: extra, move: "orbit", center: [0, Y, Z + 0.3], radius: 6.2, height: 0.6, from: 0.18, to: 0.32, dur: Math.max(10, soiled - extra) },
    { at: soiled, move: "push", look: [0.2, Y, Z], dir: [0.2, 0.1, 1], to: 3.6, dur: Math.max(10, end - soiled) },
  ]);
  const flow = f >= rebuild && f < soiled + 20;
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={COOL} floor="reflect" bloom={1} dof={0} blur={1} shadowBox={5} fog={{ color: "#03050b", near: 9, far: 24 }}>
        <Camera3D keys={keys} seed="v120222-dirt" />
        {/* the factory floor: an oily concrete slab with yellow lane lines */}
        <Block size={[14, 0.2, 10]} preset="clay" color="#3d3f44" position={[0, -0.1, 0]} />
        <Block size={[14, 0.02, 0.12]} preset="clay" color="#d9b21b" position={[0, 0.01, 3]} />
        {/* the steel crate */}
        <Block size={[3, 3, 2]} preset="brushed" color="#6b737d" position={[0, 1.5, 0]} />
        <QRCode3D size={S} position={[0, Y, Z]} explode={explode} damage={damage} data={k01(f, blocks, 8) * (1 - k01(f, torn, 10))} finders={0.3 * explode} seed="dirt" />
        {/* repair blocks flowing into the smear */}
        {flow && Array.from({ length: 10 }, (_, i) => {
          const t = ((f - rebuild) / 26 + i / 10) % 1;
          return (
            <mesh key={i} position={[-0.6 + t * 1.0, Y + 0.5 - t * 0.9, Z + 0.25 + explode * 0.3]} material={glow(TECH.cyan, 0.9)}>
              <boxGeometry args={[0.05, 0.05, 0.05]} />
            </mesh>
          );
        })}
        {/* the forklift rolling past */}
        <group position={[-6 + 10 * k01(f, factories, 60, (t) => t), 0, 3.6]}>
          <Block size={[1.4, 0.9, 0.9]} preset="white" color="#e0a41b" position={[0, 0.6, 0]} />
          <Block size={[0.08, 1.8, 0.7]} preset="brushed" color="#4a5059" position={[0.8, 0.9, 0]} />
        </group>
        {explode > 0.3 && <>
          <Label3D at={[-0.6, Y + 0.6, Z + 3 * S * 0.18 * explode]} offset={[-0.6, 0.7, 0.2]} text="corner squares" start={extra + 8} end={torn} px={56} color={TECH.amber} align="center" />
          <Label3D at={[0.6, Y - 0.2, Z + S * 0.18 * explode]} offset={[0.7, -0.7, 0.2]} text="data + repair" start={blocks + 4} end={torn} px={56} color={TECH.cyan} align="center" />
        </>}
        {f >= soiled - 2 && <FigLabel3D fig={fig.share ?? ""} caption="soiled or torn" at={[0.9, Y + 1.3, Z + 0.3]} start={soiled} count={Math.max(10, torn - soiled)} px={110} end={end + 10} />}
        <Tick k={k01(f, torn + 6, 8)} position={[-1.0, Y + 1.1, Z + 0.4]} s={1.6} />
      </Stage3D>
    </Freeze>
  );
};
export default Dirt;
