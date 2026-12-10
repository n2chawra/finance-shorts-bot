// Lake (3D): Lake Peigneur, Louisiana, November 1980: the drilling rig on its barge in the middle of the shallow brown
// lake. Modes (params.mode):
//   hook  wide on the rig (under 1.5 s), medium on it with the drill turning; a ring of water already circling the barge,
//         the lake dipping into a spiral on "vanish";
//   spin  medium beside the rig: the lake turns into a whirlpool from the first word, the derrick leans on "tilted",
//         the crew boat pulls away on "abandoned";
//   fail  from high over the lake: the whirlpool takes the rig, the barges circle in one after another, the lake drops;
//   loop  the calm lake before it all, pulling back to the hook's first framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Barge, Camera3D, CrewBoat, cue, DisasterStage, DrillRig, Focus, LAKE, LakeBed, lakeSurface, Shore, Whirlpool, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, GREEN, moments, Over, Readout, RED } from "./ui";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const WIDE: Pose = { pos: [10, 7.5, 15], look: [0, 0.8, 0], fov: 44 };
const MED: Pose = { pos: [4.2, 3.0, 7.2], look: [0, 1.4, 0], fov: 44 };
const CLOSE: Pose = { pos: [2.6, 2.2, 4.6], look: [0, 1.6, 0], fov: 44 };
const TOPW: Pose = { pos: [0, 15, 12], look: [0, -2.5, 0], fov: 46 };
const TOPM: Pose = { pos: [5, 11, 10], look: [0, -2, 0], fov: 46 };
const k = (a: Pose, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });
const BARGES = 10;

const Lake: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "hook";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);

  let keys: CamKey[];
  let funnel = 0, swirl = 0, tilt = 0, sink = 0, drain = 0, crater = 0, boat = -1, flash = 0, dark = 0, bargeK = -1;
  if (mode === "hook") {
    funnel = 0.06 + 0.16 * cue(t, e("vanish"), 24);
    swirl = 0.35 + 0.4 * cue(t, e("vanish"), 24);
    const md = Math.min(e("drill"), 40);
    keys = [k(WIDE, 0), k(WIDE, md - 3), k(MED, md + 14), k(MED, end + 10)];
  } else if (mode === "spin") {
    funnel = 0.22 + 0.5 * cue(t, e("water") - 4, Math.max(20, e("tilted") - e("water")), (x) => x);
    swirl = 0.6 + 0.4 * cue(t, e("circle"), 14);
    tilt = 0.28 * cue(t, e("tilted"), 18);
    boat = t >= e("workers") - 6 ? cue(t, e("abandoned"), 50, (x) => x) : -1;
    keys = [k(MED, 0), k(MED, e("tilted") - 3), k(CLOSE, e("tilted") + 12), k(CLOSE, e("abandoned") - 3), k(MED, e("abandoned") + 14), k(MED, end + 10)];
  } else if (mode === "fail") {
    funnel = 1; swirl = 1;
    tilt = 0.3 + 0.6 * cue(t, e("swallowed"), 20);
    sink = cue(t, e("swallowed"), 34, (x) => x * x);
    bargeK = cue(t, m.at("then", e("barges") - 12), Math.max(20, e("whole") - e("barges") + 12), (x) => x);
    drain = cue(t, e("barges"), Math.max(20, e("lake") - e("barges") + 4));
    crater = 0.4 + 0.6 * drain;
    flash = t >= e("swallowed") ? Math.max(0, 1 - (t - e("swallowed")) / 8) : 0;
    dark = 0.3 * (1 - cue(t, e("whirlpool") + 6, 8));
    keys = [k(TOPW, 0), k(TOPW, Math.min(e("swallowed"), 40) - 3), k(TOPM, Math.min(e("swallowed"), 40) + 12), k(TOPM, e("whole") - 3), k(TOPW, e("whole") + 16), k(TOPW, end + 10)];
  } else {
    funnel = 0; swirl = 0.2;
    keys = [k(MED, 0), k(MED, e("lake") - 3), k(WIDE, end), k(WIDE, end + 10)];
  }
  const level = -2.6 * drain;
  const rigY = level + lakeSurface(1.4, funnel) * (1 - drain) - 1.6 * sink;
  const showRig = true;
  // the barges: moored in a line toward the shore, then pulled round and into the funnel one after another
  const barges = Array.from({ length: BARGES }, (_, i) => {
    const kk = Math.max(0, Math.min(1, bargeK * 1.6 - i * 0.07));
    const r0 = 3.4 + i * 0.36, a0 = Math.PI * 0.75 + i * 0.42;
    const r = r0 * (1 - 0.35 * kk);
    const a = a0 + kk * (2.2 + i * 0.1);
    const rr = r;
    const y = level + lakeSurface(rr, funnel) * (1 - drain) - (kk > 0.9 ? (kk - 0.9) * 8 : 0);
    return { x: Math.cos(a) * rr, z: Math.sin(a) * rr, y, yaw: -a, gone: false };
  });
  return (
    <DisasterStage look="crossSection" floor={false} dof={0.4} shadowBox={18} light={1}
      backdrop={{ top: "#5d7894", bottom: "#d9c9a3" }} fog={{ color: "#c9c2a8", near: 26, far: 80 }} vignette={0.35} bloom={0.4}
      overlay={
        <Over t={t} flash={flash} dark={dark}>
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="NOV 1980 · LOUISIANA" top={300} size={44} />}
          {mode === "hook" && <Chip t={t} at={Math.min(e("Lake"), 30) - 4} text="LAKE PEIGNEUR" top={395} size={58} color={AMBER} border={AMBER} />}
          {mode === "hook" && <Readout x={70} y={500} label="LAKE · SQ MI" k={cue(t, Math.min(e("Lake"), 30), 8)} value={countText(fig("lake"), 1)} color={AMBER} size={84} t={t} hit={e("vanish")} />}
          {mode === "spin" && <Readout x={70} y={300} label="RIG CREW · LEFT" k={cue(t, e("rig"), 8)} value={countText(fig("crew"), cue(t, e("rig") + 6, Math.max(8, m.at("its", e("workers") - 14) + 8 - e("rig") - 6), (x) => x))} color={AMBER} t={t} hit={e("abandoned")} />}
          {mode === "fail" && <Readout x={70} y={300} label="BARGES · PULLED IN" k={cue(t, e("rig"), 8)} value={countText(fig("barges"), cue(t, e("rig") + 4, Math.max(8, m.at("then", e("barges") - 14) + 8 - e("rig") - 4), (x) => x))} color={RED} t={t} hit={e("barges")} />}
          {mode === "loop" && <Chip t={t} at={e("quiet")} text="BEFORE · A QUIET LAKE" top={395} size={46} color={GREEN} border={GREEN} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.02} />
      <Focus at={mode === "fail" ? [0, -2, 0] : [0, 1.2, 0]} range={mode === "fail" ? 30 : 12} />
      <directionalLight position={[-8, 14, 9]} intensity={1.25} color="#fff1d6" castShadow />
      <ambientLight intensity={0.65} color="#c8cdd2" />
      <hemisphereLight args={["#bcd2e6", "#5a4a36", 0.35]} />
      <Shore seed="peigneur" />
      <LakeBed crater={crater} y={-5 + 3.6 * drain} />
      <Whirlpool frame={t} funnel={funnel * (1 - drain)} swirl={swirl * (1 - drain * 0.8)} y={level} color="#4f553c" radius={LAKE.R * (1 - 0.55 * drain)} />
      {showRig && (
        <group position={[0, rigY, 0]} rotation-z={mode === "fail" ? 0.4 * sink : 0}>
          <DrillRig frame={t} tilt={tilt} spin={mode === "fail" ? 0.2 : 1} lights={mode === "fail" ? 0.4 : 1} />
        </group>
      )}
      {mode === "spin" && boat >= 0 && (
        <group position={[0.3 + boat * 3.5, lakeSurface(1.6 + boat * 3, funnel) + 0.02, 1.4 + boat * 3]} rotation-y={-0.6}>
          <CrewBoat crew={7} frame={t} />
        </group>
      )}
      {mode === "fail" && barges.map((b, i) => (b.gone ? null : (
        <group key={i} position={[b.x, b.y, b.z]} rotation-y={b.yaw} scale={1.3}>
          <Barge color={i % 3 === 0 ? "#5c4430" : i % 3 === 1 ? "#6b4a32" : "#4d4f52"} load={i % 2 === 0} />
        </group>
      )))}
      {mode !== "fail" && [[-7, 5], [-8.2, 5.8]].map((q, i) => (
        <group key={`mb${i}`} position={[q[0]!, 0, q[1]!]} rotation-y={0.4}><Barge load={i === 0} /></group>
      ))}
      {/* a heron's ripple on the calm loop */}
      {mode === "loop" && (
        <mesh rotation-x={-Math.PI / 2} position={[3, 0.04, 4]} scale={1 + ((t * 0.04) % 1) * 2}>
          <ringGeometry args={[0.3, 0.36, 32]} />
          <meshBasicMaterial color="#efe8d0" transparent opacity={0.6 * (1 - ((t * 0.04) % 1))} />
        </mesh>
      )}
      <mesh position={[0, -8, 0]}><cylinderGeometry args={[LAKE.R + 1, LAKE.R + 1, 1, 8]} /><meshBasicMaterial color="#2d241a" /></mesh>
    </DisasterStage>
  );
};
export default Lake;
