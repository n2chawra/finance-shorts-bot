// Shared set for v-20261222-72 (how INS Vikrant stops a landing jet with no brakes): the carrier on the Arabian Sea
// at noon (carrier.tsx: bow toward +x, the landing lane aft at z = CV.laneZ), a delta fighter with a tail hook and
// gear, flying the approach, touching down and either caught by a cable (and drawn to a stop) or skipping them all
// and flying off. Cameras are keyed absolute or relative to the jet.
import React from "react";
import { Freeze } from "remotion";
import { Cam, camAt, k01 } from "../../three/daylight/rack";
import type { CamKey } from "../../three/daylight/rack";
import { DayStage } from "../../three/daylight/stage";
import type { V3 } from "../../three/daylight/stage";
import { Carrier, Clouds, CV, deckY, EngineRoom, FarSky, Gear, hookTip, Sea, TailHook } from "../../three/daylight/carrier";
import { EjectSeat, Fighter, JET } from "../../three/daylight/ejection";
import { Person } from "../../three/daylight/models";

export { Cam, camAt, k01, CV, deckY, hookTip };
export type { CamKey };
export type Pose = { pos: V3; look: V3; fov: number };

export const SUN: V3 = [-14, 26, 18];
export const GLIDE = Math.tan((4 * Math.PI) / 180);
/** approach speed, m a frame */
export const V = 1.3;
export const TOUCH_X = -116;
/** the hook's reach behind the jet's origin when it is down */
export const HOOK_BACK = -hookTip(1)[0];

export function ride(f: number, keys: CamKey[], anchor: V3, glide = 16): Pose {
  const p = camAt(f, keys, glide);
  return { pos: [p.pos[0] + anchor[0], p.pos[1] + anchor[1], p.pos[2] + anchor[2]], look: [p.look[0] + anchor[0], p.look[1] + anchor[1], p.look[2] + anchor[2]], fov: p.fov };
}

export type Flight = { x: number; y: number; pitch: number; speed: number; caughtAt: number | null; rot: number };

/**
 * The jet's path for a landing that touches down at frame `touch`; `wire` is the cable index that catches it (null:
 * a bolter that runs on and climbs off the bow). Runout after the catch is about 75 m.
 */
export function flight(f: number, touch: number, wire: number | null = 1): Flight {
  const xAt = (g: number) => TOUCH_X + V * (g - touch);
  let x = xAt(f);
  let caughtAt: number | null = null;
  let speed = V;
  if (wire !== null) {
    const xc = CV.wires[wire]! + HOOK_BACK;
    const fc = touch + (xc - TOUCH_X) / V;
    if (f > fc) {
      const D = 75;
      x = xc + D * (1 - Math.exp(-((f - fc) * V) / D));
      speed = V * Math.exp(-((f - fc) * V) / D);
      caughtAt = fc;
    }
  }
  const above = Math.max(0, (TOUCH_X - x) * GLIDE);
  let y = deckY(x) + above;
  let pitch = above > 0 ? 0.07 : 0.03;
  if (wire === null && x > CV.jumpFrom) {
    // off the ski-jump and climbing
    const over = x - CV.bow;
    if (over > 0) y = deckY(CV.bow) + over * 0.22 + over * over * 0.0015;
    pitch = 0.2;
  }
  return { x, y, pitch, speed, caughtAt, rot: (x - TOUCH_X) / 0.36 };
}

/** the jet at its flight pose: hook `hook` 0..1 down (`bounce` off the deck), gear, `burner`, `smoke` */
export const Jet: React.FC<{ fl: Flight; f: number; hook?: number; bounce?: number; burner?: number; smoke?: number; ghost?: boolean; z?: number; drop?: number; hot?: number }> = ({
  fl, f, hook = 1, bounce = 0, burner = 0.3, smoke = 0, ghost = false, z = CV.laneZ, drop = 0, hot = 0,
}) => (
  <group position={[fl.x, fl.y - drop, z]} rotation-z={fl.pitch - drop * 0.02}>
    <Fighter f={f} burner={burner} cut={ghost ? 1 : 0} ghost={0.35}>
      {/* the pilot in his seat, so the cockpit is never empty */}
      <group position={[JET.cockpit, JET.hip - 0.18, 0]}><EjectSeat f={f} /></group>
      <TailHook down={hook} bounce={bounce} hot={hot} />
      <Gear rot={fl.rot} smoke={smoke} t={f} />
    </Fighter>
  </group>
);

/** where the caught cable's middle is (the hook's tip) for a flight */
export const hookPoint = (fl: Flight): V3 => [fl.x - HOOK_BACK, CV.deck + 0.15, CV.laneZ];

/** parked jets by the island, a tow tractor and deck crew in coloured jerseys, so the deck reads as a working deck */
export const DeckLife: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {[18, 36, 54, -30, -48].map((x, i) => (
      <group key={i} position={[x, CV.deck, -12]} rotation-y={0.6}>
        <Fighter f={f}><Gear /></Fighter>
      </group>
    ))}
    <mesh position={[66, CV.deck + 0.7, -9]} castShadow><boxGeometry args={[3.2, 1.4, 2]} /><meshStandardMaterial color="#e3b52a" roughness={0.6} /></mesh>
    {([[-60, -6, "#e3c22a"], [-72, -7, "#2f9e4a"], [-40, 21, "#d33a2a"], [-88, 22, "#e3c22a"], [10, -4, "#2b6fd1"], [44, -2, "#2f9e4a"]] as [number, number, string][]).map(([x, z, c], i) => {
      const w = Math.sin(f * 0.08 + i) * 0.3;
      return <Person key={`p${i}`} feet={[x, CV.deck, z]} yaw={i % 2 ? 1.2 : -0.8} shirt={c} hands={[[x + 0.3, CV.deck + 1.1 + w, z + 0.4], [x - 0.3, CV.deck + 1.3 - w, z - 0.4]]} />;
    })}
  </group>
);

/** the ship's world: `eye` (the camera's position) carries the far sky and its clouds with the camera; `cutZ` opens
 * the section cut over the machine room */
export const World: React.FC<{ f: number; look: V3; eye?: V3; see?: number; cutZ?: number; board?: { label: string; text: string; k: number }; overlay?: React.ReactNode; children: React.ReactNode }> = ({
  f, look, eye, see = 0, cutZ, board, overlay, children,
}) => (
  <Freeze frame={f}>
    <DayStage sun={SUN} fog={{ near: 260, far: 1400 }} fogColor="#cfe0ea" shadowBox={70} shadowAt={[look[0], CV.deck, look[2] * 0.5]} focus={look} overlay={overlay}>
      <Sea t={f} />
      <group position={[(eye ?? look)[0], 0, (eye ?? look)[2]]}>
        <FarSky />
        <Clouds t={f} r={235} />
      </group>
      <Carrier see={see} cutZ={cutZ} boardLabel={board?.label} boardText={board?.text} boardK={board?.k} />
      <DeckLife f={f} />
      {children}
    </DayStage>
  </Freeze>
);

/** the arresting engine's layout under the landing area: the caught cable (wire 1) comes down through the starboard
 * deck sheave at x = cx; the engine runs forward from just aft of it; the section cut opens its room */
const ENZ = CV.laneZ - CV.laneHalf;
export const ENG = { cx: CV.wires[1]!, x0: CV.wires[1]! - 10, x1: CV.wires[1]! + 40, z: ENZ, cutZ: ENZ - 5.2, backZ: ENZ + 4.2, r: 1.3 };

/** the machine room the cut opens (put inside World with cutZ) */
export const Room: React.FC<{ cutZ?: number }> = ({ cutZ = ENG.cutZ }) => (
  <EngineRoom x0={ENG.x0 - 6} x1={ENG.x1 + 6} cutZ={cutZ} backZ={ENG.backZ} />
);

export default {};
