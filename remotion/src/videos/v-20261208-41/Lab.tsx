// Lab (3D): the test hall of July 2003, the gas gun aimed down the hall at a real carbon wing panel on a steel frame.
//   gun     the long barrel and the panel at the far end; the foam block slides into the breech (FOAM BLOCK); the breech
//           closes (GAS GUN_RANGE); the camera slides to the panel; its number plate drops onto the frame;
//   hit     the gun fires (a puff at the muzzle), the block streaks down the hall while the speed counts up, then smashes
//           into the panel on the figure's word: white foam bursts, carbon fragments fly, the panel shakes;
//   payoff  the dust clears off the panel, the jagged hole shows, a tape measure stretches across it with the width;
//           cut to Columbia high over the EarthGlobe in re-entry glow: red glow pours into the left wing's edge, the
//           orbiter's glow trail splits into streaks that spread across the sky. No people.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, glow, DisasterStage, Focus, Starfield, type CamKey, type V3, CarbonPanel, EarthGlobe, FoamBlock, FoamBurst, GUN_PANEL_AT, GUN_RANGE, GunRange, ReentryPlasma, ShuttleOrbiter } from "../../three/index";
import { AMBER, Chip, figOf, INK, moments, Over, Readout, RED, orbit } from "./ui";

type Params = { mode?: string };
type Pose = { pos: V3; look: V3; fov: number };
const HALL: Pose = { pos: [-19, 4.8, 7.5], look: [3, 1.6, 0], fov: 44 };
const BREECH: Pose = { pos: [-9.2, 3.8, 6.8], look: [-13.4, 1.8, 0], fov: 46 };
const PANEL_MED: Pose = { pos: [2.2, 3.4, 6.8], look: [6.6, 1.7, 0], fov: 44 };
const SIDE: Pose = { pos: [-5.5, 3.4, 3.4], look: [6.4, 1.6, 0], fov: 44 };
const IMPACT: Pose = { pos: [3.6, 2.3, 4.2], look: [6.6, 1.6, 0], fov: 42 };
const HOLE_CLOSE: Pose = { pos: [3.4, 1.9, 1.5], look: [6.25, 1.65, 0], fov: 40 };
const HOLE_MED: Pose = { pos: [2.0, 2.6, 4.2], look: [6.3, 1.7, 0], fov: 44 };
const SKY: Pose = { pos: [7, 3, 30], look: [0, 0, 0], fov: 44 };
const SKY_MED: Pose = { pos: [4, 2, 22], look: [-0.8, 0, 0], fov: 44 };

const FACE_X = GUN_PANEL_AT[0] - 0.95;

const Lab: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const mode = (p.beat.params as Params).mode ?? "gun";
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const end = Math.max(m.end, 30);
  const k = (a: Pose, f: number, cut = false): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov, cut });
  const fig = (n: string) => figOf(p, n);

  let keys: CamKey[] = [];
  let block: V3 | null = null, burst = -1, puff = 0, hole = 0, shake = 0, flash = 0, breech = 1, plate = 0, dust = -1;
  let sky = false;
  if (mode === "gun") {
    const slide = cue(t, e("loaded"), 14);
    block = slide < 1 ? [-15.4 + 1.3 * slide, GUN_RANGE.y + 0.9 * (1 - slide), 0] : null;
    breech = 1 - 0.35 * cue(t, e("gun"), 6);
    plate = 0;
    keys = [k(HALL, 0), k(HALL, e("loaded") - 6), k(BREECH, e("loaded") + 10), k(BREECH, e("gun") + 2), k(HALL, e("gun") + 20), k(HALL, end + 10)];
  } else if (mode === "hit") {
    const t0 = e("fired") + 3, t1 = e("feet");
    puff = t >= e("fired") ? (t - e("fired")) / 12 : 0;
    const fly = cue(t, t0, Math.max(6, t1 - t0), (x) => x);
    block = t < t1 ? [GUN_RANGE.muzzle + (FACE_X - 0.3 - GUN_RANGE.muzzle) * fly, GUN_RANGE.y, 0] : null;
    burst = t >= t1 ? (t - t1) / 22 : -1;
    shake = t >= t1 ? Math.max(0, 1 - (t - t1) / 20) : 0;
    flash = t >= t1 && t < t1 + 6 ? 1 - (t - t1) / 6 : 0;
    hole = t >= t1 ? 0.6 : 0;
    dust = t >= t1 ? (t - t1) / 30 : -1;
    plate = 1;
    keys = [k(SIDE, 0), k(SIDE, t1 - 3), k(IMPACT, t1 + 6), k(IMPACT, end + 10)];
  } else {
    sky = t >= e("Columbia");
    hole = 0.6 + 0.4 * cue(t, e("hole") - 4, 12);
    dust = t < e("hole") ? 0.9 + (t / Math.max(1, e("hole"))) * 0.5 : -1;
    plate = 1;
    keys = sky
      ? [k(SKY, e("Columbia"), true), k(SKY, e("same") - 4), k(SKY_MED, e("same") + 14), k(SKY_MED, e("apart") - 6), k(SKY, e("apart") + 16), k(SKY, end + 10)]
      : [k(HOLE_CLOSE, 0), k(HOLE_CLOSE, e("inches") - 6), k(HOLE_MED, e("inches") + 12), k(HOLE_MED, end + 10)];
  }
  const tape = mode === "payoff" ? cue(t, e("inches") - 6, 12) : 0;
  const speedK = mode === "hit" ? cue(t, e("fired"), Math.max(6, e("feet") - e("fired") - 10), (x) => x) : 0;
  // re-entry: the glow trail, then the break-up into streaks
  const poured = cue(t, e("same") - 2, 14);
  const split = cue(t, e("apart") - 2, 40);

  return (
    <DisasterStage look="nightGrid" floor={false} dof={sky ? 0.4 : 1} shadowBox={sky ? 20 : 24} light={0.9}
      backdrop={sky ? { top: "#020614", bottom: "#123a70", glow: "rgba(255,140,80,0.08)" } : { top: "#14171c", bottom: "#07080a", glow: "rgba(255,220,170,0.06)" }}
      overlay={
        <Over t={t} flash={flash}>
          {mode === "gun" && <Chip t={t} at={e("investigators") - 4} text="JULY 2003 · TEST RANGE" top={310} size={44} />}
          {mode === "gun" && <Chip t={t} at={e("foam")} text="FOAM BLOCK" top={410} size={52} color={AMBER} border={AMBER} />}
          {mode === "gun" && <Chip t={t} at={e("gun")} text="GAS GUN_RANGE" top={510} size={52} />}
                    {mode === "hit" && <Chip t={t} at={e("panel")} text="REAL WING PANEL" top={570} size={48} />}
          {mode === "hit" && <Readout x={60} y={330} label="FEET A SECOND" value={countText(fig("speed"), speedK)} k={cue(t, e("fired") - 4, 6)} color={RED} size={110} t={t} hit={e("feet")} />}
          {mode === "payoff" && !sky && <Readout x={60} y={330} label="HOLE · INCHES WIDE" value={countText(fig("hole"), 1)} k={cue(t, e("inches") - 6, 6)} color={RED} size={120} t={t} hit={e("inches")} />}
                    {mode === "payoff" && sky && <Chip t={t} at={e("came")} text="1 FEB 2003 · COMING HOME" top={310} size={44} />}
          {mode === "payoff" && sky && <Chip t={t} at={e("same")} text="HOT GAS IN THE WING" top={410} size={50} color={RED} border={RED} />}
        </Over>
      }>
      <ambientLight intensity={sky ? 0.25 : 0.75} color="#b9c4d6" />
      {!sky ? <pointLight position={[4.5, 4.5, 3.5]} intensity={45} distance={14} color="#fff1dc" /> : null}
      {!sky ? <pointLight position={[-12, 4.5, 4]} intensity={35} distance={14} color="#fff1dc" /> : null}
      <directionalLight position={sky ? [30, 20, 30] : [-8, 14, 10]} intensity={sky ? 1.6 : 1.8} color="#fff1dc" castShadow />
      <Camera3D keys={orbit(keys, 0.0024, -1)} frame={t} drift={0.09} />
      {sky ? (
        <group>
          <Focus at={[0, 0, 0]} range={60} />
          <Starfield t={t} radius={300} n={2500} seed="cf-sky" />
          <EarthGlobe at={[0, -95, -60]} radius={85} spin={t * 0.002} />
          {split < 0.4 ? (
            <group position={[-0.6 * cue(t, e("Columbia"), end), 0, 0]} rotation-z={1.15} scale={0.9}>
              <group position={[0, -8, 0]}>
                <ShuttleOrbiter panelHot={(i) => (i >= 7 && i <= 9 ? poured : 0)} heat={0.8} />
                <ReentryPlasma k={1} f={t} leftHot={poured} />
              </group>
            </group>
          ) : null}
          {/* the glow trail behind the orbiter (opposite its travel), then the pieces it breaks into, each with its own trail */}
          <group rotation-z={1.15}>
            <mesh position={[0, -14, 0]}>
              <cylinderGeometry args={[0.1, 0.9 * (1 - split), 24, 12, 1, true]} />
              <meshBasicMaterial color="#ffd2a0" transparent opacity={0.7 * (1 - split)} depthWrite={false} />
            </mesh>
          </group>
          {split > 0.05 ? Array.from({ length: 9 }, (_, i) => {
            const a = (i / 9) * Math.PI * 2 + 0.4;
            const r = split * (2.2 + (i % 3) * 0.9);
            const px = Math.cos(a) * r * 1.2 + split * 2.5, py = Math.sin(a) * r * 0.7 - split * 1.5;
            return (
              <group key={i} position={[px, py, 0]}>
                <mesh material={glow(i % 2 ? "#ffb070" : "#ffe6c0", 1)}><sphereGeometry args={[0.28 + 0.12 * (i % 3), 12, 8]} /></mesh>
                <group rotation-z={1.15 + 0.12 * Math.sin(a)}>
                  <mesh position={[0, -3 - 2 * split, 0]}>
                    <cylinderGeometry args={[0.03, 0.22, 6 + 4 * split, 8, 1, true]} />
                    <meshBasicMaterial color="#ffb070" transparent opacity={0.6} depthWrite={false} />
                  </mesh>
                </group>
              </group>
            );
          }) : null}
        </group>
      ) : (
        <group>
          <Focus at={mode === "gun" && t < e("real") ? [-14, 1.6, 0] : [6.3, 1.6, 0]} range={10} />
          <GunRange f={t} breech={breech} puff={puff} />
          <group position={GUN_PANEL_AT}><CarbonPanel hole={hole} shake={shake} /></group>
          {plate > 0.01 ? (
            <mesh position={[GUN_PANEL_AT[0] + 0.6, GUN_PANEL_AT[1] + 1.8 + 1.2 * (1 - plate), 0]}>
              <boxGeometry args={[0.1, 0.55, 1.0]} />
              <meshStandardMaterial color="#f1ead9" roughness={0.7} />
            </mesh>
          ) : null}
          {block ? <FoamBlock at={block} rot={[0, mode === "hit" ? 0 : t * 0.02, 0]} s={1.3} /> : null}
          {mode === "hit" && block && t > e("fired") + 3 ? (
            <mesh position={[block[0] - 1.2, block[1], 0]} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.02, 0.12, 2.2, 8, 1, true]} />
              <meshBasicMaterial color="#ffe2b0" transparent opacity={0.5} depthWrite={false} />
            </mesh>
          ) : null}
          {burst >= 0 ? <FoamBurst at={[FACE_X - 0.1, GUN_RANGE.y, 0]} dir={[-1, 0.2, 0]} k={burst} seed="cf-hit" n={60} reach={3.2} /> : null}
          {dust >= 0 && dust < 1.4 ? <FoamBurst at={[FACE_X - 0.2, GUN_RANGE.y, 0]} dir={[-0.6, 0.4, 0]} k={dust} seed="cf-dust" n={30} reach={1.6} chips={false} /> : null}
          {tape > 0.01 ? (
            <group position={[FACE_X - 0.12, GUN_PANEL_AT[1] - 0.62, 0]}>
              <mesh position={[0, 0, 0]} scale={[1, 1, tape]}>
                <boxGeometry args={[0.03, 0.12, 1.05]} />
                <meshStandardMaterial color="#f2c230" roughness={0.5} />
              </mesh>
              {Array.from({ length: 9 }, (_, i) => (
                <mesh key={i} position={[-0.02, 0.03, (i / 8 - 0.5) * 1.05 * tape]}><boxGeometry args={[0.01, 0.06, 0.012]} /><meshBasicMaterial color="#1f1b16" /></mesh>
              ))}
            </group>
          ) : null}
        </group>
      )}
    </DisasterStage>
  );
};
export default Lab;
