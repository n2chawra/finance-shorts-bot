// Pad: the Starbase launch pad at dusk: Super Heavy and Starship stacked on the launch mount beside the steel tower
// and its two catch arms, sand flats and the Gulf behind. Actions: steam, lights, frost, ringC/ringM/ringO (the three
// rings of engines light), dim, ghost/ghostpulse (one giant bell in outline), cloud, shake, flare, lift, climb, arrow,
// drift, shine, height, mount, ship, shiplift, thrustlab-style label landings (from params.labels). Catch mode
// (params.mode "catch"): descend, armsready, landInner, brake, landCentre, hover, armsclose, armslit, catch, off, hang,
// scan, lower. Figures only from params.fig.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { glow, mat, TECH, type V3 } from "../../three/index";
import { PadCloud } from "../../three/daylight/rocket";
import { Beam, FigPanels, DUSK, Hit, hitFrames, q, Shot, SignBoard, Stars, useBeat, Words, type Anchor } from "./kit";
import { B, Booster, Coast, GhostBell, Mount, Ship, TOWER, Tower } from "./rocket";

const MOUNT_H = 1.9;
const BASE = MOUNT_H + 0.15;

const Pad: React.FC<SceneProps> = (p) => {
  const b = useBeat(p);
  const { f, k, at, has, swell, prm } = b;
  const catchMode = (prm as { mode?: string }).mode === "catch";
  // ---- the stack's height off the mount
  const climbAt = at("climb", Infinity), liftAt = at("lift", Infinity);
  const airborne = has("climb") && climbAt <= 2 && !has("lift");
  const t0 = Math.min(liftAt, climbAt);
  const yOff = Math.min(40, airborne ? 3 + 0.03 * f + 0.00012 * f * f : f > t0 ? 0.0016 * (f - t0) ** 2 : 0);
  // ---- catch: the booster alone falls toward the arms and is held
  const armY = 9.6 - 0.6 * k("lower", 30);
  const held = armY - (B.h - 0.25) - BASE;
  const fallK = has("descend") ? Math.min(1, Math.max(k("catch", 24), has("brake") ? 0.75 * k("brake", 50) + 0.25 * k("landCentre", 60) : (f - at("descend", 0)) / 300)) : 1;
  const catchY = catchMode ? held + (1 - fallK) * 6 + (has("hover") && !has("catch") ? 0.05 * Math.sin(f * 0.15) : 0) + (has("lower") ? -held * k("lower", 30) : 0) : 0;
  // ---- the rings
  const glowOn = (n: string) => (has(n) ? k(n, 10) : 0);
  const allLit = Math.max(glowOn("ringO"), has("lift") || has("climb") ? 1 : 0);
  let rings: [number, number, number] = [Math.max(glowOn("ringC"), glowOn("ringM"), allLit), Math.max(glowOn("ringM"), allLit), allLit];
  if (has("dim")) rings = rings.map((x) => x * (1 - 0.75 * k("dim", 10) + 0.75 * k("ghostpulse", 10) * 0)) as [number, number, number];
  if (catchMode) {
    const inner = has("landInner") ? k("landInner", 8) * (1 - k("off", 8)) : 0;
    const centre = Math.max(inner, has("hover") || has("landCentre") ? 1 - k("off", 8) : 0);
    rings = [centre, inner * (1 - k("landCentre", 10)), 0];
    if (has("ringO")) rings = [glowOn("ringO") * 0.5, glowOn("ringO") * 0.5, glowOn("ringO") * 0.5];
  }
  const lifting = has("lift") || has("climb");
  const flameLen = (lifting ? 2.4 : catchMode ? 1.3 : 0.06 + 0.08 * rings[2]) * (1 + 0.35 * swell("flare", 24)) + (has("brake") ? 0.8 * (1 - k("landCentre", 20)) : 0);
  const frost = Math.max(has("frost") ? 0.35 + 0.55 * k("frost", 30) : 0.25, has("steam") ? 0.5 : 0);
  const shake = has("shake") ? Math.sin(f * 2.3) * 0.04 * Math.min(1, (f - at("shake", 0)) / 6) * (f >= at("shake") ? 1 : 0) : 0;
  const cloudT = has("cloud") ? f - at("cloud", 0) : has("climb") && climbAt <= 2 ? 120 + f : -1;
  const armsOpen = catchMode ? (has("armsclose") ? 1 - k("armsclose", 30) : 1) * (has("hang") || has("lower") ? 0 : 1) : 1;
  const shipOn = !catchMode || (has("ship") && f >= at("ship"));
  const shipLift = 0.35 * swell("shiplift", 40) + (catchMode && has("ship") ? 1.5 * (1 - k("ship", 30)) : 0);
  const anchors: Record<string, Anchor> = {
    all: { look: [-0.4, 6.5, 0], dir: [0.85, 0.22, 1], d: 12 },
    sky: { look: [0, BASE + yOff + 4, 0], dir: [1, 0.05, 1], d: 13 },
    flames: { look: [0, BASE + yOff - 0.6, 0], dir: [0.8, 0.12, 1], d: 3.2 },
    base: { look: [0, BASE + yOff + 0.6, 0], dir: [0.75, 0.12, 1], d: 4.6 },
    under: { look: [0, BASE + yOff - 0.15, 0], dir: [0.75, -0.55, 0.9], d: 2.4 },
    body: { look: [0, BASE + 3.8, 0], dir: [0.85, 0.15, 1], d: 7.5 },
    top: { look: [0, BASE + B.h + 1.6, 0], dir: [0.85, 0.15, 1], d: 5.5 },
    tower: { look: [-0.7, 8.6, 0], dir: [0.7, 0.08, 1], d: 9.5 },
    catch: { look: [-0.3, armY - 1.4, 0], dir: [0.9, 0.05, 1], d: 6.2 },
    low: { look: [0, BASE + catchY - 0.3, 0], dir: [0.8, 0.1, 1], d: 3.2 },
    catchB: { look: [-0.3, armY - 1.4, 0], dir: [0.9, 0.05, 1], d: 6.2 },
  };
  const pos = (on: string): V3 => on === "under" ? [0.5, BASE + yOff - 0.55, 0.5] : on === "body" ? [1.0, BASE + 4.2, 0.95] : on === "base" ? [1.25, 1.3, 0.6]
    : on === "catch" ? [1.2, armY - 1.4, 0.4] : on === "low" ? [0.85, BASE + catchY - 0.45, 0.5] : on === "catchB" ? [1.3, armY + 0.5, 0.5] : on === "tower" ? [TOWER.x + 0.3, 11.2, 0.8] : [1.0, 5.5, 0.4];
  const ghost = Math.max(k("ghost", 16) * (1 - (has("dim") && !has("ghost") ? 1 : 0)), 0) * (1 - (has("ghostpulse") ? 0 : 0)) + 0.25 * swell("ghostpulse", 30);
  const scanY = has("scan") ? BASE + catchY + B.h * (1 - k("scan", 40)) : -1;
  const heightK = k("height", 30);
  return (
    <Shot p={p} b={b} extra={<FigPanels b={b} />} anchors={anchors} seed="pad" backdrop={DUSK} floor={false} bloom={1.25} light={0.9} fov={40}
      fog={{ color: "#3a2a3a", near: 30, far: 130 }}>
      <Stars n={120} r={70} bright={0.5} seed="padstars" />
      <hemisphereLight args={["#ffb489", "#1b1d33", 0.9]} />
      <directionalLight position={[-30, 12, 18]} intensity={1.6} color="#ffb070" />
      <Coast />
      <Mount h={MOUNT_H} />
      <Tower shake={shake} open={armsOpen} armY={armY} lit={Math.max(k("armslit", 12), swell("lights", 30))} />
      {/* the pad's own lights */}
      {[[-3, 0.2, 2], [3, 0.2, 2.5], [2.5, 0.2, -3], [-2.5, 0.2, -2.8]].map((l, i) => (
        <mesh key={i} position={l as V3} material={glow("#ffd9a0", q(0.4 + 0.6 * Math.max(k("lights", 12), swell("lights", 30))))}><sphereGeometry args={[0.12, 8, 6]} /></mesh>
      ))}
      {k("mount", 12) > 0.02 && <mesh position={[0, MOUNT_H + 0.12, 0]} rotation-x={Math.PI / 2} material={glow(TECH.amber, q(0.8 * k("mount", 12)))}><torusGeometry args={[0.96, 0.02, 6, 6]} /></mesh>}
      <group position={[shake * 0.3, BASE + yOff + catchY, 0]}>
        <Hit f={f} hit={hitFrames(b)} amp={0.012}>
          <Booster f={f} rings={rings} flame={flameLen} frost={frost} cut={0} fins={1} vent={0} />
          <GhostBell k={q(ghost)} y={-0.05} />
          {shipOn && <group position={[0, B.h + 0.3 + shipLift, 0]}><Ship frost={frost * 0.6} /></group>}
          {k("ship", 12) > 0.02 && !catchMode && <mesh position={[0, B.h + 0.3 + B.ship / 2, 0]} material={glow(TECH.cyan, q(0.25 * k("ship", 12)))}><cylinderGeometry args={[B.r * 1.08, B.r * 1.08, B.ship, 32, 1, true]} /></mesh>}
          {/* a band of light running up the steel */}
          {has("shine") && f >= at("shine") && <mesh position={[0, Math.min(B.h, (f - at("shine")) * 0.12), 0]} material={glow("#fff3df", q(0.5 * (1 - Math.min(1, (f - at("shine")) / 60))))}><cylinderGeometry args={[B.r * 1.01, B.r * 1.01, 0.25, 48, 1, true]} /></mesh>}
          {scanY > 0 && <mesh position={[0, scanY - BASE - catchY, 0]} material={glow(TECH.cyan, 0.6)}><cylinderGeometry args={[B.r * 1.03, B.r * 1.03, 0.06, 48, 1, true]} /></mesh>}
          {/* steam off the frosted tanks */}
          {has("steam") && Array.from({ length: 14 }, (_, i) => {
            const u = ((f * 0.008 + i / 14) % 1), a = i * 2.4;
            return <mesh key={i} position={[Math.cos(a) * (B.r + 0.1 + u * 0.5), 4.5 - u * 4.2 + (i % 3), Math.sin(a) * (B.r + 0.1 + u * 0.5)]} material={mat("clay", "#eef2f6", { transparent: true, opacity: q(0.35 * (1 - u)), depthWrite: false })}><sphereGeometry args={[0.18 + u * 0.4, 10, 8]} /></mesh>;
          })}
        </Hit>
      </group>
      {/* the push arrow rising up beside the stack */}
      {has("arrow") && k("arrow", 20) > 0.02 && (
        <group position={[1.2, BASE + yOff, 0.6]}>
          <Beam a={[0, 0, 0]} b={[0, 6 * k("arrow", 20), 0]} r={0.09} color={TECH.white} o={0.9} />
          <mesh position={[0, 6 * k("arrow", 20) + 0.3, 0]} material={glow(TECH.white, 0.95)}><coneGeometry args={[0.3, 0.6, 16]} /></mesh>
        </group>
      )}
      {/* the height bar */}
      {heightK > 0.02 && (
        <group position={[0.85, BASE, 0.4]}>
          <Beam a={[0, 0, 0]} b={[0, B.h * heightK, 0]} r={0.03} color={TECH.amber} o={0.95} />
          <Beam a={[-0.15, 0, 0]} b={[0.15, 0, 0]} r={0.025} color={TECH.amber} o={0.95} />
          {heightK > 0.98 && <Beam a={[-0.15, B.h, 0]} b={[0.15, B.h, 0]} r={0.025} color={TECH.amber} o={0.95} />}
        </group>
      )}
      {cloudT >= 0 && <group scale={0.085} position={[0, 0, 0]}><PadCloud t={cloudT} /></group>}
      <SignBoard b={b} at={[2.6, 3.2, 1.2]} />
      <Words b={b} figs2d pos={pos} px={44} figH={b.prm.camera?.some((c) => c.on === "under") ? 0.16 : 0.55} face={b.prm.camera?.some((c) => c.on === "under") ? "camera" : "front"}
        signAt={() => [2.6, 3.2, 1.25]} signH={0.45} />
    </Shot>
  );
};
export default Pad;
