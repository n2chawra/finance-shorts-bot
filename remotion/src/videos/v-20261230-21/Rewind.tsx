// Rewind: "So rewind to that pull. Before the gun is allowed to fire,"
// Back at the jet over the sea, the seat still climbing above it on its flame under its drogue. "rewind": everything
// runs backwards fast (a tape-rewind wash over the frame): the drogue folds away, the seat drops back down its rails
// into the cockpit and the canopy's shards fly back together into the glass. "pull": the camera comes in on the pilot,
// his hands on the yellow handle, just pulled. "gun": in on his helmet under the closed canopy, the gun tube behind
// the seat glowing, held. "fire": between the helmet and the glass a marker shows the gap: a hand's width of air.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { Punch } from "../../three/daylight/howrah";
import { Plume } from "../../three/daylight/rocket";
import { Chute, Fighter, Glow, Panel, SeatRails } from "../../three/daylight/ejection";
import { Label3D } from "../../three/Label3D";
import { InnerBarrel, JET_AT, SEAT0, Sea, SeatAndPilot, Stick, camFlow, jw, k01 } from "./props";
import type { V3 } from "./props";

const Tape: React.FC<{ k: number }> = ({ k }) => (k > 0.02 ? (
  <div style={{ position: "absolute", inset: 0, opacity: k }}>
    <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(170,210,255,0.22) 0px, rgba(170,210,255,0.22) 3px, rgba(0,0,0,0) 3px, rgba(0,0,0,0) 9px)", mixBlendMode: "screen" }} />
    {/* a rewind mark: two white triangles pointing back, top middle */}
    <svg style={{ position: "absolute", left: 420, top: 300, width: 240, height: 120 }} viewBox="0 0 240 120">
      <polygon points="120,10 120,110 20,60" fill="#ffffff" opacity={0.9} />
      <polygon points="225,10 225,110 125,60" fill="#ffffff" opacity={0.9} />
    </svg>
  </div>
) : null);

const Rewind: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const rw = m.at("rewind", 11);
  const pull = m.at("pull", 34);
  const gun = m.at("gun", 57);
  const fire = m.at("fire", 88);
  // r: how far into the ejection we are; held at the climb, then run backwards fast from "rewind" to the pull
  const r = 1 - k01(f, rw, Math.max(10, pull - 3 - rw));
  const rise = 7.5 * Math.pow(r, 1.4);
  const flame = Math.min(1, Math.max(0, (r - 0.35) / 0.25));
  const drogue = Math.min(1, Math.max(0, (r - 0.7) / 0.3));
  const seat: V3 = [SEAT0[0] - 1.2 * r, SEAT0[1] + rise, 0];
  const pose = camFlow(f, [
    { at: 0, pos: jw([16, 9.5, 22]), look: jw([0.6, 4.6, 0]), fov: 48 },
    { at: pull, pos: [10.63, 13.52, 6.24], look: jw([3.2, 2.1, 0]), fov: 42, glide: 22 },
    { at: gun, pos: jw([5.0, 3.5, 3.6]), look: jw([2.9, 2.55, 0]), fov: 38, glide: 24 },
  ], 22, 0.08);
  const held = k01(f, gun, 8);
  const gap = k01(f, fire, 6);
  return (
    <Sea f={f} pose={pose} focus={f > gun ? jw([3.0, 2.6, 0]) : null} overlay={<Tape k={k01(f, rw - 2, 4) * (1 - k01(f, pull - 2, 6))} />}>
      <group position={JET_AT}>
        <Fighter f={f} plain cut={1} ghost={0.16} shatter={r} burner={0.55 + 0.05 * Math.sin(f * 0.9)} />
        <SeatRails glow={0.5 * r} />
        <Panel f={f} />
        <Stick />
        <InnerBarrel rise={Math.min(2.2, rise)} />
        <group position={seat} rotation-z={0.25 * r}>
          <SeatAndPilot f={f} hands={1} pull={1} rocket={flame} />
          {[0.14, -0.14].map((z) => <group key={z} position={[-0.08, -0.25, z]} rotation-z={-0.1}><Plume f={f} k={flame} r={0.08} len={1.8} seed={`rv${z}`} /></group>)}
          {drogue > 0.02 && <group position={[-0.3, 1.5 + 2.6 * drogue, 0]}><Chute open={drogue} r={0.75} to={[0.04, -0.06 - 2.6 * drogue, 0]} a="#f2f2ee" b="#ff7a1a" f={f} /></group>}
        </group>
        {/* the gun tube behind the seat, armed and held */}
        {held > 0.02 && <mesh position={[SEAT0[0] - 0.42, SEAT0[1] + 0.45, 0]}><cylinderGeometry args={[0.064, 0.064, 1.3, 14]} /><meshStandardMaterial color="#ffb03a" emissive="#ff8a1a" emissiveIntensity={(0.6 + 0.3 * Math.sin(f * 0.5)) * held} transparent opacity={0.8 * held} /></mesh>}
        {/* the gap between the helmet and the glass */}
        {gap > 0.02 && (
          <Punch f={f} hit={fire} at={[3.1, 2.87, 0.05]} amt={0.2}>
            <group position={[3.1, 2.87, 0.12]} scale={[1, gap, 1]}>
              <mesh><boxGeometry args={[0.012, 0.1, 0.012]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
              {[0.05, -0.05].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[0.06, 0.008, 0.012]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>)}
            </group>
          </Punch>
        )}
        {gap > 0.02 && <Glow at={[3.1, 2.87, 0.1]} s={0.3} color="#bfe9ff" o={0.6 * gap} />}
      </group>
      <Label3D at={jw([3.1, 2.9, 0.12])} offset={[0.35, 0.25, 0]} text="A HAND'S WIDTH" start={fire + 2} px={46} />
    </Sea>
  );
};
export default Rewind;
