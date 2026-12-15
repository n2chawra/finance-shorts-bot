// Screen: "So what is flat worth? Against the cars before, the rules cut {fact5} of the downforce, but {fact6}
// of the drag." The wind tunnel's control room (medium on "room"): a model of the car on its balance behind the glass,
// the results screen in front. "flat": the model folds its flaps flat; "worth": the smoke behind it straightens; "Against": the screen lights; "before": dashed marks for the old cars light at the top; "rules": two full bars rise on it; "cut": both start to drop;
// "of": the downforce bar slides down; "downforce" (close on the screen, as its figure is said): the downforce bar drops and its
// figure lands; "but": the drag bar flashes; "of" (second): it starts sliding down; "drag" (medium): it drops much further, its figure lands, and the smoke slips past the model.
// Reworked by the animator: the results screen sits centre front with the model above it behind the glass, the
// camera eases in on the screen on "rules" and holds; each bar drops by its own figure's share as the figure is said.
import React from "react";
import { Easing, Freeze } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { BevelGeometry, Camera3D, FigLabel3D, Focus, GlowLine, glass, glow, mat, Stage3D, TECH, type V3 } from "../../three/index";
import { camKeys, Car, k01, RecTag, ROOM, word } from "./props";

const SCREEN: V3 = [0, 1.45, 0.95];

const Screen: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as { fig?: { down?: string; drag?: string } }).fig ?? {};
  const flatW = m.at("flat", 44);
  const worth = m.at("worth", 55);
  const against = m.at("against", 66);
  const before = m.at("before", 98);
  const rules = m.at("rules", 120);
  const down = word(p, "thirty", 142);
  const but = m.at("but", 196);
  const drag = word(p, "fifty", 207);
  const share = (s?: string) => Math.min(1, Math.max(0, parseFloat(s ?? "0") / 100 || 0));
  const flat = k01(f, flatW, 10);
  const calm = k01(f, worth, 12);
  const on = k01(f, against, 8);
  const rise = k01(f, before, 14, Easing.out(Easing.back(1.2)));
  const dH = 0.9 * rise * (1 - share(fig.down) * k01(f, down, 16, Easing.out(Easing.back(1.1))));
  const gH = 0.9 * rise * (1 - share(fig.drag) * k01(f, drag, 18, Easing.out(Easing.back(1.1))));
  const smoke: V3[][] = [0.05, 0.2, 0.35, 0.5].map((y, i) => Array.from({ length: 30 }, (_, j) => {
    const x = 2.6 - j * 0.18;
    const behind = Math.max(0, 0.2 - x);
    return [x, 0.75 + y + behind * (0.5 - 0.42 * calm) * (1 - i * 0.2), -2.4] as V3;
  }));
  return (
    <Freeze frame={f}>
      <Stage3D backdrop={ROOM} floor={false} bloom={0.75} dof={0.6} blur={1} light={0.9} overlay={<RecTag text="ILLUSTRATION" top={300} />}>
        <Camera3D keys={camKeys(p, m.at)} seed="v1421-screen" />
        <Focus at={f >= rules ? SCREEN : [0, 1.0, -1.5]} range={5} />
        <directionalLight position={[2, 8, 6]} intensity={1.3} color="#eef4ff" />
        <pointLight position={[0.5, 2.5, -2.0]} intensity={6} color="#cfe6ff" />
        {/* floor, desk and the glass to the test section */}
        <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]} material={mat("clay", "#1b1f27")} receiveShadow>
          <planeGeometry args={[14, 10]} />
        </mesh>
        <mesh position={[0, 0.45, 0.7]} material={mat("clay", "#343943")} castShadow>
          <BevelGeometry args={[4.2, 0.9, 0.9]} />
        </mesh>
        <mesh position={[0, 1.6, -1.2]} material={glass("#bfe3ff", { opacity: 0.12 })}>
          <planeGeometry args={[7, 3.2]} />
        </mesh>
        <mesh position={[0, 0.25, -2.4]} material={mat("brushed", "#454b55")}>
          <BevelGeometry args={[6, 0.5, 2.0]} />
        </mesh>
        {/* the model on its balance strut */}
        <mesh position={[0, 0.62, -2.4]} material={mat("brushed", "#8a919c")}>
          <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
        </mesh>
        <group position={[0, 0.75, -2.4]} scale={[0.62, 0.62, 0.62]}>
          <Car f={f} hit={[flatW]} bob={0} front={flat} rear={flat} frontLit={k01(f, flatW, 4)} rearLit={k01(f, flatW, 4)} />
        </group>
        {smoke.map((l, i) => <GlowLine key={i} points={l} color="#dfeeff" width={2.5} dashed dash={0.2} gap={0.1} flow={f * 0.05} opacity={0.7} />)}
        {/* the results screen on the desk */}
        <group position={SCREEN} scale={[0.78, 0.78, 0.78]}>
          <mesh material={mat("blackPlastic", "#0c0f14")}>
            <BevelGeometry args={[2.0, 1.25, 0.06]} />
          </mesh>
          <mesh position={[0, 0, 0.035]} material={glow("#0d2a3f", 0.35 + 0.5 * on)}>
            <planeGeometry args={[1.88, 1.13]} />
          </mesh>
          {[{ x: -0.45, h: dH, c: "#4aa8ff" }, { x: 0.45, h: gH, c: f >= but && f < but + 8 ? "#ffd0c8" : "#ff4a3d" }].map((b, i) => (
            <mesh key={i} position={[b.x, -0.48 + b.h / 2, 0.05]} material={glow(b.c, 0.9)}>
              <boxGeometry args={[0.36, Math.max(0.001, b.h), 0.01]} />
            </mesh>
          ))}
          {[-0.45, 0.45].map((x) => (
            <mesh key={`b${x}`} position={[x, 0.42, 0.05]} material={glow("#ffffff", 0.6)} scale={[Math.max(0.001, k01(f, before, 8)), 1, 1]}>
              <boxGeometry args={[0.44, 0.012, 0.01]} />
            </mesh>
          ))}
          {fig.down && <FigLabel3D fig={`-${fig.down}`} caption="downforce" at={[-0.45, 0.42, 0.06]} start={down} count={16} face="front" height={0.17} color="#9fd2ff" plate={false} />}
          {fig.drag && <FigLabel3D fig={`-${fig.drag}`} caption="drag" at={[0.45, 0.42, 0.06]} start={drag} count={18} face="front" height={0.17} color="#ff8a7a" plate={false} />}
        </group>
        <mesh position={[SCREEN[0], 0.93, SCREEN[2] - 0.05]} material={mat("brushed", "#2a2e36")}>
          <BevelGeometry args={[0.2, 0.15, 0.2]} />
        </mesh>
        <mesh position={[1.45, 0.93, 0.9]} material={glow(TECH.cyan, 0.4 + 0.4 * on)}>
          <BevelGeometry args={[0.8, 0.04, 0.4]} />
        </mesh>
      </Stage3D>
    </Freeze>
  );
};
export default Screen;
