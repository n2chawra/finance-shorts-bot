// Bridge (3D, chalk-site look over an evening river): the I-35W deck truss over the Mississippi in Minneapolis.
//   hook    wide on the bridge, traffic moving, the city behind; WHAT'S WRONG?; push toward mid-span and the grey piles in
//           the two closed lanes; the joint under them glints amber on "falls";
//   lanes   on the deck at lane height: cones, the lanes-closed plate, the heaps growing as the loader tips, SAND AND GRAVEL;
//   fail    close on the joint: it cracks red and parts (sub-boom); cut wide from upstream: the main span drops between its
//           piers into the river while the drop readout counts; spray as it lands;
//   payoff  the fallen span in the river at dusk, rescue boats' lights sweeping; the vehicle plate, then the toll plate;
//   loop    close on the piles in the closed lanes, a ring round them; pull back to the hook's framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, DeckTrussBridge, Rescuers, DisasterStage, Focus, glow, RiverBanks, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, INK, moments, Over, Readout, RED } from "./ui";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const WIDE: Pose = { pos: [-7, 6.5, 17], look: [-0.5, 2.8, 0], fov: 48 };
const MID: Pose = { pos: [-6.5, 5.4, 8.5], look: [-2.8, 3.4, -0.3], fov: 46 };
const DECK: Pose = { pos: [-8.2, 4.25, -0.9], look: [-3.0, 3.7, -0.5], fov: 46 };
const PILES: Pose = { pos: [-5.6, 4.5, 0.9], look: [-3.0, 3.6, -0.55], fov: 44 };
const JOINT: Pose = { pos: [-2.2, 2.7, 4.2], look: [-3, 3.2, 1.1], fov: 44 };
const RIVER: Pose = { pos: [0.5, 2.2, 13.5], look: [-0.5, 2.0, 0], fov: 48 };
const AFTER: Pose = { pos: [3, 3.4, 13], look: [-0.5, 0.6, 0], fov: 46 };
const AFTER_MED: Pose = { pos: [1.5, 2.2, 8], look: [-1.5, 0.6, 0], fov: 46 };

const Bridge: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number, cut = false): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov, cut });
  const fig = (n: string) => figOf(p, n);

  let keys: CamKey[] = [];
  let hot = 0, bow = 0, tear = 0, drop = 0, splash = 0, piles = 1, flash = 0, carsStop = 0, dusk = 0;
  if (mode === "hook") {
    hot = 0.5 * cue(t, e("bridge") + 8, 8);
    keys = [k(WIDE, 0), k(WIDE, e("bridge") - 6), k(MID, e("bridge") + 18), k(MID, end + 10)];
  } else if (mode === "lanes") {
    piles = 0.6 + 0.4 * cue(t, e("piles"), 24);
    keys = [k(DECK, 0), k(DECK, e("piles") - 6), k(PILES, e("piles") + 12), k(PILES, e("two") - 4), k(DECK, e("two") + 14), k(DECK, end + 10)];
  } else if (mode === "fail") {
    hot = 0.8 + 0.2 * cue(t, 0, 8); bow = 0.6;
    tear = cue(t, e("joint"), 10);
    flash = t >= e("gave") && t < e("gave") + 6 ? 1 - (t - e("gave")) / 6 : 0;
    drop = cue(t, e("main"), Math.max(10, e("Mississippi") - e("main")), (x) => x * x);
    splash = t >= e("Mississippi") - 2 ? (t - e("Mississippi") + 2) / 30 : 0;
    carsStop = cue(t, e("gave"), 10);
    dusk = 0.3;
    keys = [k(JOINT, 0), k(JOINT, e("main") - 1), k(RIVER, e("main"), true), k(RIVER, end + 10)];
  } else if (mode === "payoff") {
    drop = 1; splash = 1.6; hot = 0; carsStop = 1; dusk = 0.8; tear = 1;
    keys = [k(AFTER, 0), k(AFTER, e("people") - 6), k(AFTER_MED, e("people") + 14), k(AFTER_MED, end + 10)];
  } else {
    keys = [k(PILES, 0), k(PILES, e("deck") - 4), k(WIDE, e("deck") + 22), k(WIDE, end + 10)];
  }
  const dropK = mode === "fail" ? cue(t, e("dropped") - 4, 26) : 0;
  const ringK = mode === "loop" ? cue(t, e("right"), 12) : 0;
  const sky = dusk > 0.5 ? { top: "#2a3a58", bottom: "#c9805a", glow: "rgba(255,150,90,0.10)" } : { top: "#4a6f9c", bottom: "#f2b98a", glow: "rgba(255,190,130,0.12)" };

  return (
    <DisasterStage look="chalk" floor={false} dof={0.8} shadowBox={26} light={0.9} backdrop={sky} fog={{ color: dusk > 0.5 ? "#4a4a58" : "#c9a98c", near: 30, far: 110 }}
      overlay={
        <Over t={t} flash={flash}>
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="AUG 2007 · MINNEAPOLIS" top={310} size={44} />}
          {mode === "hook" && <Chip t={t} at={e("wrong")} text="WHAT'S WRONG?" top={410} size={58} color={AMBER} border={AMBER} hit={e("bridge")} />}
          {mode === "lanes" && <Readout x={60} y={310} label="LANES CLOSED" value={countText(fig("lanes"), 1)} k={cue(t, e("closed") - 6, 6)} color={AMBER} size={100} t={t} hit={e("lanes")} />}
          {mode === "lanes" && <Chip t={t} at={e("gravel")} text="SAND AND GRAVEL" top={560} size={52} />}
          {mode === "fail" && <Chip t={t} at={e("joint")} text="JOINT GIVES WAY" top={310} size={52} color={RED} border={RED} />}
          {mode === "fail" && <Readout x={60} y={410} label="FALL · FEET" value={countText(fig("drop"), dropK)} k={cue(t, e("dropped") - 6, 6)} color={RED} size={110} t={t} hit={e("Mississippi")} />}
          {mode === "payoff" && <Readout x={60} y={310} label="VEHICLES ON IT" value={countText(fig("vehicles"), 1)} k={cue(t, -4, 4)} color={AMBER} size={100} t={t} hit={e("part")} />}
          {mode === "payoff" && <Readout x={60} y={560} label="PEOPLE DIED" value={countText(fig("died"), 1)} k={cue(t, e("people") - 8, 6)} color={RED} size={100} t={t} hit={e("died")} />}
          {mode === "loop" && <Chip t={t} at={e("gravel")} text="THE GRAVEL" top={410} size={58} color={AMBER} border={AMBER} />}
        </Over>
      }>
      <ambientLight intensity={0.55} color={dusk > 0.5 ? "#8a90a8" : "#c9c2b6"} />
      <directionalLight position={[-24, 10, 14]} intensity={dusk > 0.5 ? 1.2 : 2.2} color="#ffd2a0" castShadow />
      <hemisphereLight args={["#9cb6d6", "#3a3a30", 0.4]} />
      <Camera3D keys={keys} frame={t} drift={0.04} />
      <Focus at={mode === "lanes" || mode === "loop" ? [-3, 3.6, -0.5] : mode === "fail" && t < e("main") ? [-3, 3.3, 1.1] : [0, 2, 0]} range={16} />
      <RiverBanks f={t} />
      <DeckTrussBridge f={t + (mode === "payoff" ? 400 : 0)} hotNode={-3} hot={hot} bow={bow} tear={tear} drop={drop} splash={splash} piles={piles} pilesAt={-3} carsStop={carsStop} />
      {ringK > 0 ? (
        <mesh position={[-3, 3.75, -0.55]} rotation-x={-Math.PI / 2}>
          <torusGeometry args={[1.7, 0.05, 8, 48, Math.PI * 2 * ringK]} />
          <meshBasicMaterial color="#ffd400" />
        </mesh>
      ) : null}
      {mode === "payoff" ? <Rescuers position={[-2.5, 0.68, 0.4]} spots={[[-0.8, 0, 0.6], [0, 0, -0.4], [0.9, 0, 0.3], [1.8, 0, -0.6]]} height={0.32} enterAt={0} enterFrom={-1.2} /> : null}
      {mode === "payoff" ? [0, 1, 2].map((i) => {
        const x = -4 + i * 3.5 + Math.sin(t / 40 + i) * 0.6, z = 3 + i * 0.8;
        return (
          <group key={i} position={[x, 0.08, z]}>
            <mesh><boxGeometry args={[0.7, 0.16, 0.28]} /><meshStandardMaterial color="#d9d6cf" roughness={0.7} /></mesh>
            <mesh position={[0.1, 0.2, 0]} material={glow(Math.floor(t / 8 + i) % 2 ? "#ff3b30" : "#4aa8ff", 1)}><sphereGeometry args={[0.07, 8, 6]} /></mesh>
            <spotLight position={[0.3, 0.3, 0]} angle={0.3} penumbra={0.6} intensity={25} distance={10} color="#fff2d6" target-position={[x - 2 + Math.sin(t / 25 + i) * 2, 0, z - 2]} />
          </group>
        );
      }) : null}
    </DisasterStage>
  );
};
export default Bridge;
