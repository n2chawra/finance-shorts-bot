// EuvScanner (2026-12-26, for v-20261226-21): the cut-open EUV scanner of v-20261220-22 (`Scanner` in that video's
// props.tsx, copied here so the source Short can cut from the light source to where its light goes), with a `feed`
// beam coming in from the source side to the mask and the `beam` bouncing down the mirror column onto the wafer.
// `EUV_CLEAN` is that video's cleanroom backdrop. Built on Litho.tsx; scanner layout heights in `LITHO`.
// Pure functions of their props. No figures drawn here. An illustration, not to scale.
import React from "react";
import * as THREE from "three";
import { LITHO, MirrorColumn, ReticleStage, ScannerHousing, WaferStage } from "./Litho";
import { glow } from "./Proc";
import { type V3 } from "./core";

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const UP = new THREE.Vector3(0, 1, 0);

/** The cleanroom backdrop (a `Stage3D` `backdrop`). */
export const EUV_CLEAN = { top: "#1a1f33", bottom: "#05060c", glow: "rgba(180,140,255,0.10)" };

/** Where the source's light comes in (high on the -x side, through the back wall's opening) and where it lands on the
 * mask; the column's beam then runs from the mask down the mirrors to the wafer. */
export const EUV_SCANNER = {
  feedFrom: [-4.6, LITHO.maskY - 0.9, 0] as V3,
  feedTo: [0, LITHO.maskY + 0.05, 0] as V3,
  mask: [0, LITHO.maskY + 0.3, 0] as V3,
  wafer: [0, LITHO.waferY, 0] as V3,
  column: [0, 2.5, 0] as V3,
};

export type EuvScannerProps = {
  /** the mask (reticle) stage's and the wafer stage's x */
  mx?: number;
  wx?: number;
  /** 0..1 the slit of light across the mask */
  slit?: number;
  /** 0..1 the light from the source coming in to the mask (drawn on from the -x side) */
  feed?: number;
  /** 0..1 the violet beam bouncing down the mirror column onto the wafer (drawn on from the mask down) */
  beam?: number;
  /** each mirror's glow 0..1 (default: lit as the beam reaches it) */
  mirrors?: (i: number) => number;
  printed?: number;
  chips?: number;
  maskLit?: number;
  shake?: number;
  wshake?: number;
  stop?: number;
  blur?: number;
  f?: number;
  hit?: number | number[];
  whit?: number | number[];
  narrow?: number;
  /** the column beam's thickness scale (default 1) */
  beamR?: number;
  housing?: boolean;
  column?: boolean;
};

/** The scanner as one piece: housing, the mask stage at `mx`, the mirrors and their beam, the wafer stage at `wx`. */
export const EuvScanner: React.FC<EuvScannerProps> = ({
  mx = 0, wx = 0, slit = 0, feed = 0, beam = 0, mirrors, printed = 0, chips = 0, maskLit = 0.6, shake = 0, wshake = 0, stop = 0, blur = 0, f = 0,
  hit, whit, narrow = 1, beamR = 1, housing = true, column = true,
}) => {
  const segs = 5; // mask -> 4 mirrors -> wafer
  const lit = mirrors ?? ((i: number) => 0.3 + 0.7 * c01(beam * segs - i - 0.6));
  const fd = c01(feed);
  const A = new THREE.Vector3(...EUV_SCANNER.feedFrom), B = new THREE.Vector3(...EUV_SCANNER.feedTo);
  const tip = A.clone().lerp(B, fd);
  const d = tip.clone().sub(A);
  const L = d.length();
  const mid = A.clone().add(tip).multiplyScalar(0.5);
  const qn = new THREE.Quaternion().setFromUnitVectors(UP, L > 1e-4 ? d.clone().normalize() : UP);
  const landed = c01(beam * segs - (segs - 0.3));
  return (
    <group>
      {housing && <ScannerHousing open />}
      <ReticleStage x={mx} slit={slit} lit={maskLit} shake={shake} blur={blur} f={f} hit={hit} />
      {column && <MirrorColumn beam={beam} lit={lit} narrow={narrow} beamR={beamR} />}
      <WaferStage x={wx} printed={printed} chips={chips} shake={wshake} stop={stop} f={f} hit={whit} />
      {fd > 0.01 && L > 1e-3 && (
        <group>
          <mesh position={[mid.x, mid.y, mid.z]} quaternion={qn} material={glow(LITHO.euv, 0.6)}><cylinderGeometry args={[0.07, 0.07, L, 14]} /></mesh>
          <mesh position={[mid.x, mid.y, mid.z]} quaternion={qn} material={glow("#efe4ff", 0.85)}><cylinderGeometry args={[0.025, 0.025, L, 10]} /></mesh>
        </group>
      )}
      {landed > 0.02 && (
        <mesh position={[wx, LITHO.waferY + 0.07, 0]} rotation-x={-Math.PI / 2} material={glow(LITHO.euv, Math.round((0.3 + 0.6 * landed) * 10) / 10)}>
          <circleGeometry args={[0.16, 32]} />
        </mesh>
      )}
    </group>
  );
};

const EUV_SCANNER_KIT = { EUV_CLEAN, EUV_SCANNER };
export default EUV_SCANNER_KIT;
