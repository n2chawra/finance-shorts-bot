// Sky (3D, portrait, instrument-panel recipe's 3D in afternoon sun): the Alaska Airlines MD-83 (rear engines, T-tail)
// over the Pacific. Modes (params.mode):
//   hook  wide behind the climbing jet (under 1.5 s), medium on the T-tail, close on the fin top where the jackscrew
//         shows amber through the fin; the altitude readout climbing;
//   jam   beside the tail: the stabiliser twitches, locks amber on "jammed", the trim arrows flash and nothing moves;
//   dive  (drawn by Tail's fail beat after its cut) wide side-on as the stabiliser snaps leading-edge up and the nose
//         pitches down, then medium on the diving jet with the altitude plate;
//   loop  the jet whole, the jackscrew lit amber, pulling back to the hook's first framing.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, CloudDeck, cue, DisasterStage, Failure3D, Focus, glow, Jet, jetTailplaneAt, type CamKey, type V3 } from "../../three/index";
import { AMBER, Chip, figOf, INK, moments, Over, Readout, RED, StampHtml } from "./ui";

type Params = { mode?: string };
export const JET = { length: 6, sweep: 24, engines: "rear" as const, tail: "T" as const, girth: 0.085, windows: 34 };
const S = jetTailplaneAt(JET);
const LIVERY = { body: "#f4f5f2", belly: "#c8ccd2", tail: "#0b2c55", stripe: "#1b6f8a", engine: "#e6e8eb" };

/** The jackscrew seen glowing through the fin, from the stabiliser's front spar down into the fin. */
const ScrewGlow: React.FC<{ k: number; t: number; hot?: boolean }> = ({ k, t, hot }) => {
  if (k <= 0.01) return null;
  const pulse = 0.8 + 0.2 * Math.sin(t / 5);
  const col = hot ? RED : AMBER;
  return (
    <group position={[S[0] + 0.04, S[1], 0]}>
      <mesh position={[0, -0.2, 0]} renderOrder={10}>
        <cylinderGeometry args={[0.012, 0.012, 0.4, 10]} />
        <meshBasicMaterial color={col} transparent opacity={0.9 * k * pulse} depthTest={false} />
      </mesh>
      <mesh position={[0, -0.22, 0]} renderOrder={11}>
        <cylinderGeometry args={[0.03, 0.03, 0.06, 14]} />
        <meshBasicMaterial color={col} transparent opacity={k * pulse} depthTest={false} />
      </mesh>
    </group>
  );
};

/** Trim arrows: the motor trying to move the stabiliser (up/down chevrons by the tail). */
const TrimArrows: React.FC<{ k: number; t: number }> = ({ k, t }) => {
  if (k <= 0.01) return null;
  const blink = Math.floor(t / 6) % 2 === 0 ? 1 : 0.35;
  return (
    <group position={[S[0] - 0.15, S[1] + 0.02, 0.55]}>
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, s * 0.13, 0]} rotation-z={s > 0 ? 0 : Math.PI} material={glow(AMBER, 1.2 * k * blink)}><coneGeometry args={[0.05, 0.09, 3]} /></mesh>
      ))}
    </group>
  );
};

export const SkyScene: React.FC<{ p: SceneProps; mode: string; from?: number }> = ({ p, mode, from = 0 }) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => (ev[n] !== undefined ? ev[n]! : 1e9);
  const end = Math.max(m.end, 30);
  const fig = (n: string) => figOf(p, n);
  const [sx, sy] = [S[0], S[1]];
  const WIDE = { pos: [sx - 5.4, sy + 1.9, 5.2] as V3, look: [-0.4, 0.2, 0] as V3, fov: 46 };
  const MED = { pos: [sx - 2.6, sy + 0.9, 2.5] as V3, look: [sx + 0.6, sy - 0.15, 0] as V3, fov: 44 };
  const CLOSE = { pos: [sx - 1.25, sy + 0.45, 1.15] as V3, look: [sx + 0.05, sy - 0.12, 0] as V3, fov: 42 };
  const SIDE = { pos: [-0.8, 0.9, 9.5] as V3, look: [-0.6, 0.0, 0] as V3, fov: 46 };
  const SIDEMED = { pos: [-1.6, 0.5, 5.4] as V3, look: [-1.2, -0.2, 0] as V3, fov: 46 };
  const k = (a: { pos: V3; look: V3; fov: number }, f: number): CamKey => ({ f, pos: a.pos, look: a.look, fov: a.fov });

  let keys: CamKey[];
  let pitch = 0.07, stab = 0, stress = 0, screw = 0, screwHot = false, arrows = 0, dark = 0;
  if (mode === "hook") {
    const h = e("held"), tl = e("tail");
    screw = cue(t, tl, 10);
    stress = 0.35 * cue(t, tl, 10);
    keys = [k(WIDE, 0), k(WIDE, Math.max(1, Math.min(h, 40) - 3)), k(MED, Math.min(h, 40) + 10), k(MED, tl - 3), k(CLOSE, tl + 12), k(CLOSE, end + 10)];
  } else if (mode === "jam") {
    const ta = e("tail"), j = e("jammed"), pl = e("pilots");
    stab = t < j ? 0.035 * Math.sin((t - ta) / 2.2) * cue(t, ta, 4) : 0.02;
    stress = 0.2 + 0.6 * cue(t, j, 8);
    screw = 0.6 + 0.4 * cue(t, j, 8);
    arrows = cue(t, e("stopped"), 4);
    keys = [k(MED, 0), k(MED, j - 3), k(CLOSE, j + 10), k(CLOSE, pl - 3), k(MED, pl + 14), k(MED, end + 10)];
  } else if (mode === "dive") {
    const sh = e("shoved"), dn = e("down");
    stab = 0.32 * cue(t, from, 6);
    stress = 1;
    screw = 1;
    screwHot = true;
    pitch = 0.02 - 0.5 * cue(t, sh, 22);
    keys = [k(SIDE, from), k(SIDE, Math.min(dn, from + 40) - 3), k(SIDEMED, Math.min(dn, from + 40) + 12), k(SIDEMED, end + 10)];
  } else {
    const sc = e("screw"), ho = e("holding"), tl = e("tail");
    screw = cue(t, sc, 8) * (1 - cue(t, tl, 12));
    stress = 0.3 * screw;
    keys = [k(MED, 0), k(MED, ho - 3), k({ ...MED, pos: [sx - 2.4, sy + 1.4, 2.8] }, ho + 14), k({ ...MED, pos: [sx - 2.4, sy + 1.4, 2.8] }, tl - 3), k(WIDE, end), k(WIDE, end + 10)];
  }
  const altK = mode === "hook" ? 0.55 + 0.45 * cue(t, 0, Math.max(20, e("held") + 10), (x) => x) : 1;
  const silent = mode === "dive" ? 0 : dark;
  return (
    <DisasterStage look="nightGrid" floor={false} dof={0.5} shadowBox={8} light={1.0}
      backdrop={{ top: "#2a5d97", bottom: "#a8cdee" }} fog={{ color: "#a6cbeb", near: 14, far: 60 }} vignette={0.4} bloom={0.6}
      overlay={
        <Over t={t} dark={silent}>
          {(mode === "hook" || mode === "loop") && <Chip t={t} at={-60} text="JANUARY · CLIMBING OUT OF MEXICO" top={300} size={44} />}
          {mode === "hook" && <Chip t={t} at={e("Alaska")} text="ALASKA AIRLINES" top={385} size={54} color={AMBER} border={AMBER} />}
          {mode === "hook" && <Readout x={70} y={485} label="ALTITUDE · FT" k={1} value={countText(fig("alt"), altK)} color={AMBER} t={t} hit={e("tail")} />}
          {mode === "hook" && <Chip t={t} at={e("tail")} text="TAIL TRIM" top={720} size={50} color={AMBER} border={AMBER} />}
          {mode === "jam" && <Readout x={70} y={300} label="JAMMED AT · FT" k={cue(t, e("tail"), 6)} value={countText(fig("alt"), 1)} color={AMBER} t={t} hit={e("jammed")} />}
          {mode === "jam" && t >= e("jammed") && <StampHtml t={t} at={e("jammed")} text="TRIM JAMMED" x={90} y={560} size={74} />}
          {mode === "jam" && <Chip t={t} at={e("stopped")} text="NO RESPONSE" top={720} size={50} color={INK} border={RED} />}
          {mode === "dive" && <Readout x={70} y={300} label="DIVE FROM · FT" k={cue(t, from, 6)} value={countText(fig("alt"), 1)} color={RED} t={t} hit={e("down")} />}
          {mode === "dive" && <Chip t={t} at={e("tail")} text="STABILISER · NOSE DOWN" top={540} size={44} color={RED} border={RED} />}
          {mode === "loop" && <Chip t={t} at={e("screw")} text="ONE SCREW · ONE NUT" top={385} size={50} color={AMBER} border={AMBER} />}
        </Over>
      }>
      <Camera3D keys={keys} frame={t} drift={0.015} />
      <Focus at={mode === "dive" ? [-0.6, 0, 0] : [sx, sy, 0]} range={8} />
      <directionalLight position={[6, 12, 5]} intensity={1.15} color="#fff3e0" castShadow />
      <ambientLight intensity={0.65} color="#c4d6ea" />
      <group rotation-z={pitch}>
        <Jet {...JET} livery={LIVERY}
          wrap={{
            tailplane: (el) => (
              <group rotation-z={stab}>
                <Failure3D stress={stress} frame={t} glowAt={0.8}>{el}</Failure3D>
              </group>
            ),
          }} />
        <ScrewGlow k={screw} t={t} hot={screwHot} />
        <TrimArrows k={arrows} t={t} />
      </group>
      <group position={[(-t * 0.06) % 40, 0, 0]}>
        <CloudDeck frame={t} y={-2.8} size={120} cover={0.5} puffs={50} wind={[-0.6, 0.02]} seed="alaska" color="#f7fbff" shade="#a9bfd6" />
      </group>
      <mesh position={[0, -8, 0]} rotation-x={-Math.PI / 2} material={glow("#1c5d8c", 0.15)}><planeGeometry args={[300, 300]} /></mesh>
    </DisasterStage>
  );
};

const Sky: React.FC<SceneProps> = (p) => <SkyScene p={p} mode={(p.beat.params as Params).mode ?? "hook"} />;
export default Sky;
