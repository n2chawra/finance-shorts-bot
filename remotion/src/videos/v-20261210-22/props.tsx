// Shared bits for v-20261210-22 (how an airliner's vacuum toilet flushes): camera anchors, the word camera, skies and
// the whole cut-open airliner set. Geometry only: no figures here.
import React from "react";
import { Easing } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { AirlinerBody, AirlinerCut, cue, FlushPanel, HoldingTank, LAV, VacuumPipe, VacuumToilet, VentLine, wordCamera, type CamAnchor, type V3, type WordCam } from "../../three/index";

export const k01 = (f: number, a: number, d: number, e = Easing.inOut(Easing.cubic)) => cue(f, a, Math.max(1, d), e);

export const SKY = { top: "#2f5fa8", bottom: "#a8c7ea", glow: "rgba(255,255,255,0.08)" };
export const T = LAV.toilet;
export const TK = LAV.tank;

export const ANCH: Record<string, CamAnchor> = {
  lavnear: { look: [T[0], 0.6, T[2]], dir: [0.3, 0.45, 1], d: 3.4 },
  lav: { look: [T[0] + 0.1, 0.8, T[2]], dir: [0.3, 0.3, 1], d: 4.4 },
  bowl: { look: [T[0], 0.4, T[2]], dir: [0.2, 0.75, 1], d: 3.4 },
  valve: { look: [T[0], 0.18, T[2]], dir: [0.15, 0.35, 1], d: 2.2 },
  plane: { look: [1.2, 0.4, 0], dir: [-0.5, 0.35, 0.8], d: 7.5 },
  tank: { look: [TK[0], TK[1] + 0.1, 0], dir: [0.25, 0.1, 1], d: 3.0 },
  pipe: { look: [1.0, 0.3, 0], dir: [0.1, 0.25, 1], d: 7.5 },
  sky: { look: [1.0, 0.3, 0], dir: [-0.8, 0.22, 0.6], d: 30 },
  rear: { look: [3.5, 0.4, 0], dir: [0.75, 0.12, 0.65], d: 20 },
  above: { look: [1.0, 0.3, 0], dir: [-0.5, 0.5, 0.7], d: 24 },
  tag: { look: [-2.6, 0.2, 2.2], dir: [0.2, 0.1, 1], d: 4.5 },
  tailout: { look: [5.6, -0.5, 0], dir: [0.55, -0.35, 0.8], d: 6 },
  apron: { look: [1.5, 1.6, 0], dir: [0.5, 0.25, 1], d: 10 },
  blower: { look: [TK[0] - 0.6, TK[1] + 1.8, 0.3], dir: [0.3, 0.25, 1], d: 3.4 },
};

/** params.camera → Camera3D keys, the word frames read from the beat's spoken words. */
export function camKeys(p: SceneProps, at: (w: string, fb: number) => number) {
  const cams = ((p.beat.params as { camera?: WordCam[] }).camera ?? []) as WordCam[];
  const ev: Record<string, number> = {};
  cams.forEach((c, i) => { if (c.at) ev[c.at] = at(c.at, 20 + i * 30); });
  return wordCamera(ev, cams, ANCH);
}

/** The whole cut-open airliner with its toilet, flush panel, pipe, tank and vent. */
export const PlaneSet: React.FC<{
  f: number; ghost?: number; lights?: number; valve?: number; rinse?: number; waste?: number; bowlGhost?: number; lid?: number;
  press?: number; panelLit?: number; slug?: number; pipeLit?: number; flow?: number; fill?: number; tankLit?: number; ventLit?: number; floorGhost?: number;
  hit?: number | number[]; valveLit?: number; position?: V3; rotation?: V3;
}> = ({ f, ghost = 1, lights = 0.6, valve = 0, rinse = 0, waste = 0, bowlGhost = 0, lid = 1, press = 0, panelLit = 0, slug = -1, pipeLit = 0, flow = 0, fill = 0.3, tankLit = 0, ventLit = 0, floorGhost = 0, hit, valveLit = 0, position = [0, 0, 0], rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <AirlinerCut ghost={ghost} lights={lights} floorGhost={floorGhost} />
    <VacuumToilet position={T} valve={valve} rinse={rinse} waste={waste} ghost={bowlGhost} lid={lid} f={f} hit={hit} valveLit={valveLit} />
    <FlushPanel position={[T[0] + 0.45, 1.05, -0.78]} press={press} lit={panelLit} />
    <VacuumPipe slug={slug} lit={pipeLit} flow={flow} t={f} />
    <HoldingTank position={TK} fill={fill} ghost={0.6} lit={tankLit} />
    <VentLine lit={ventLit} />
  </group>
);

/** The airliner from outside: the solid body (glass with `see`), with the tank, pipe and vent inside it. */
export const OutsidePlane: React.FC<{ f: number; see?: number; fill?: number; tankLit?: number; ventLit?: number; slug?: number; pipeLit?: number; hit?: number | number[] }> = ({ f, see = 0, fill = 0.4, tankLit = 0, ventLit = 0, slug = -1, pipeLit = 0 }) => (
  <group>
    <AirlinerBody see={see} />
    {see > 0.05 && <VacuumPipe slug={slug} lit={pipeLit} t={f} />}
    {see > 0.05 && <HoldingTank position={TK} fill={fill} ghost={0.6} lit={tankLit} />}
    <VentLine lit={ventLit} />
  </group>
);

export default ANCH;
