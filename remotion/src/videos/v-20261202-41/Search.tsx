// Search (3D, then the doc kit): the grey dawn after the storm. A Coast Guard helicopter passes low with its
// crew at the open door scanning the water; an empty, swamped open lifeboat drifts below; the ALL ABOARD
// plate lands and counts the toll ("aboard", "died"). On "NTSB" cut to the final report on the desk, the
// highlighter across its recommendations ("safety") and the RECOMMENDATIONS plate counting up beside it.
import React from "react";
import { AbsoluteFill } from "remotion";
import type { SceneProps } from "../../scenes/kit";
import { countText, motion } from "../../flat/kit";
import { Camera3D, cue, Focus, Helicopter, Rescuers, useDLook, type CamKey, type V3 } from "../../three/index";
import { DisasterLookProvider, HonestyTag, ReportPage, Texture } from "../../disaster/index";
import { figOf, INK, moments, orbit, RED, Readout, Sea, StormStage } from "./world";

const Lifeboat: React.FC<{ t: number }> = ({ t }) => {
  const { paint } = useDLook();
  const orange = paint("accent", "#e8661c");
  return (
    <group position={[0, -0.12 + 0.05 * Math.sin(t / 14), 0]} rotation-z={0.06 * Math.sin(t / 19)} rotation-x={0.12}>
      <mesh scale={[1, 0.38, 0.42]} material={orange} castShadow><sphereGeometry args={[0.9, 24, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /></mesh>
      <mesh position={[0, 0.0, 0]} rotation-x={-Math.PI / 2} scale={[1, 0.42, 1]}><circleGeometry args={[0.86, 24]} /><meshStandardMaterial color="#2a4a5a" roughness={0.4} /></mesh>
      {[-0.4, 0, 0.4].map((x) => <mesh key={x} position={[x, 0.02, 0]} material={paint("body", "#d8d0c0")}><boxGeometry args={[0.06, 0.04, 0.7]} /></mesh>)}
    </group>
  );
};

const Search: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const t = m.t;
  const ev = moments(p, m.at, m.end);
  const e = (n: string) => ev[n] ?? 1e9;
  const lost = figOf(p, "lost"), recs = figOf(p, "recs");
  const report = t >= e("NTSB");

  if (report) {
    const k = cue(t, e("NTSB"), Math.max(4, e("safety") - 2 - e("NTSB")));
    return (
      <DisasterLookProvider value="cross-section">
        <ReportPage t={t - e("NTSB")} end={Math.max(30, m.end - e("NTSB"))}
          lines={["Sinking of US Cargo Vessel SS El Faro", "Atlantic Ocean, northeast of Acklins and Crooked Island, Bahamas", "Probable Cause", "Recommendations", "New recommendations to the US Coast Guard, the operator and others", "Previously issued recommendations reiterated"]}
          hi={4} focusAt={4} hiAt={e("safety") - e("NTSB")} agency="National Transportation Safety Board" report="the sinking of El Faro" page={1} date="2017-12-12" kind="Marine accident report" push={1.6} chips={false} credit={false} />
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: 60, top: 1220, fontFamily: "'Courier Prime', monospace", fontWeight: 700, fontSize: 44, letterSpacing: 2, color: INK, background: "rgba(8,12,18,0.86)", padding: "6px 18px" }}>SOURCE · NTSB · DEC 2017</div>
          <Readout x={60} y={1010} label="SAFETY RECOMMENDATIONS" value={countText(recs, k)} k={cue(t, e("NTSB"), 6)} color={RED} size={130} />
        </AbsoluteFill>
        <HonestyTag t={t} tag="the real report · summary" at={0} />
        <Texture t={t} />
      </DisasterLookProvider>
    );
  }

  const heliX = -1.8 + 0.03 * t;
  const keys: CamKey[] = [
    { f: 0, pos: [-3.4, 3.4, -7], look: [0, 0.8, 0.6], fov: 50 },
    { f: e("died") - 4, pos: [-3.4, 3.6, -7.5], look: [0, 0.3, 0], fov: 50 },
    { f: e("died") + 16, pos: [-1.6, 1.8, -4.2], look: [0, 0.2, 0], fov: 48 },
    { f: m.end + 10, pos: [-1.4, 1.7, -3.9], look: [0, 0.2, 0], fov: 48 },
  ];
  const heliPos: V3 = [heliX, 3.2 + 0.08 * Math.sin(t / 11), 1.6];
  return (
    <StormStage t={t} bolt={0} dawn
      overlay={
        <>
          <Readout x={60} y={300} label="ALL ABOARD" value={countText(lost, cue(t, 0, Math.max(4, e("people") - 2)))} k={cue(t, 0, 6)} color={INK} size={130} />
          {t >= e("died") ? <div style={{ position: "absolute", left: 60, top: 560, fontFamily: "'Courier Prime', monospace", fontWeight: 700, fontSize: 48, letterSpacing: 3, color: RED, background: "rgba(8,12,18,0.86)", padding: "6px 18px" }}>NO SURVIVORS</div> : null}
        </>
      }>
      <Camera3D keys={orbit(keys, 0.002, 1)} frame={t} drift={0.04} />
      <Focus at={[0, 0.2, 0]} range={8} />
      <Sea t={t} bolt={0} dawn />
      <Lifeboat t={t} />
      <group position={heliPos} rotation-y={0.15}>
        <Helicopter length={2.2} rotor={t * 0.9} tail={t * 2.2} blur={0.9} livery={{ body: "#f2f3f4", band: "#e8590c", belly: "#e8590c" }} />
        {/* the crew at the open cabin door, looking down at the water */}
        <mesh position={[0.15, -0.02, -0.2]}><boxGeometry args={[0.42, 0.26, 0.02]} /><meshStandardMaterial color="#0b0e12" /></mesh>
        <Rescuers spots={[[0.05, -0.15, -0.22], [0.28, -0.15, -0.22]]} height={0.24} enterAt={-100} enterFrom={0} lamps />
      </group>
      <pointLight position={[heliPos[0], 2.5, heliPos[2]]} intensity={8} distance={6} color="#fff4d8" />
    </StormStage>
  );
};

export default Search;
