// Share: "मुंबई से अहमदाबाद बुलेट ट्रेन लेने वाला, इसी खाड़ी के नीचे गुज़रेगा।"
// Opens on the Payoff's last framing (close on the glowing bubble in the machine), then pulls away along the tunnel to
// its shore end, where a bullet train waits under a hanging departures board. "मुंबई": the board lights up, amber,
// over the waiting train, its headlights on, the platform lamps brightening. "अहमदाबाद": close on the board as it
// flips to Ahmedabad. "ट्रेन": the train's doors slide shut and it starts to roll toward the creek. "खाड़ी": the camera rises to the creek's surface,
// the boats on the morning water, and sinks back through it into the mud. "गुज़रेगा": the train runs through the
// finished tunnel under the creek; then the camera carries on to the machine ahead, its cutterhead turning, a split
// opening in the clay beside it and the '?' coming up over the shield: the Hook's first frame (the loop).
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { canvasTexture } from "../../three/textures";
import { glowTexture } from "../../three/core";
import { BulletTrain, NM } from "../../three/daylight/narmada";
import {
  AXIS, AirBubble, CK, CRACK_AT, CUSHION, CreekWorld, FACE_X, FaceCrack, GAP, GLINT_AT, MachineAt, QUERY_AT, Query, RAIL_Y, SPURT_DIR, SPURT_FROM, ShellGlint, Spurt,
  TRACK_Z, VIEW, WorkLights, camPath, clamp01, k01, lerp, motion, spinAt,
} from "./creekset";
import type { V3 } from "./creekset";

/** the Payoff's machine after its bite (metres) */
const BITE = 0.8;
/** the departures board under the crown at the tunnel's shore end */
const BOARD: V3 = [-117, AXIS + 3.9, -0.9];
const TRAIN_START = -100;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const boardTex = (big: string, small: string) => canvasTexture(`tc73-dep-${big}-${small}`, 1024, 256, (g) => {
  g.fillStyle = "#0d0f10"; g.fillRect(0, 0, 1024, 256);
  // the LED dot grid
  g.fillStyle = "rgba(255,170,40,0.07)";
  for (let y = 6; y < 256; y += 10) for (let x = 6; x < 1024; x += 10) g.fillRect(x, y, 4, 4);
  g.fillStyle = "#ffb12e"; g.textBaseline = "middle"; g.textAlign = "left";
  g.font = "bold 128px 'Noto Sans Devanagari', Poppins, Arial, sans-serif";
  g.fillText(big, 40, 112);
  g.font = "bold 54px Poppins, Arial, sans-serif";
  g.fillText(small, 44, 212);
  g.textAlign = "right"; g.font = "bold 60px Poppins, Arial, sans-serif"; g.fillStyle = "#e8e2d4";
  g.fillText("MAHSR", 990, 112);
});

const Glow: React.FC<{ at: V3; s: [number, number]; color: string; o: number }> = ({ at, s, color, o }) => (
  <sprite position={at} scale={[s[0], s[1], 1]}>
    <spriteMaterial map={glowTexture()} color={color} transparent opacity={o} depthWrite={false} blending={2} />
  </sprite>
);

/** the hanging departures board: lights up with `on`, flips from the first city to the second with `flip` 0..1 */
const DepBoard: React.FC<{ on: number; flip: number; f: number }> = ({ on, flip, f }) => {
  const a = boardTex("मुंबई", "MUMBAI");
  const b = boardTex("अहमदाबाद", "AHMEDABAD");
  const k = clamp01(on);
  const flick = f % 7 < 1 && k < 1 ? 0.6 : 1;
  const v = 0.15 + 0.85 * k * flick;
  const fy = Math.abs(Math.cos(clamp01(flip) * Math.PI));
  const steel = <meshStandardMaterial color="#2b2e31" roughness={0.5} metalness={0.5} />;
  return (
    <group position={BOARD}>
      {[-3.3, 3.3].map((x) => <mesh key={x} position={[x, 1.6, -0.1]}><cylinderGeometry args={[0.04, 0.04, 2.6, 6]} />{steel}</mesh>)}
      <mesh><boxGeometry args={[7.6, 1.95, 0.3]} />{steel}</mesh>
      <mesh position={[0, 0, 0.16]} scale={[1, Math.max(0.02, fy), 1]}>
        <planeGeometry args={[7.3, 1.82]} />
        <meshBasicMaterial map={flip < 0.5 ? a : b} toneMapped={false} color={[v, v, v]} />
      </mesh>
      <Glow at={[0, 0, 0.5]} s={[9, 3.5]} color="#ffb347" o={0.45 * k} />
    </group>
  );
};

/** the station's platform-edge strip and ceiling lamps along the shore end of the tunnel */
const Platform: React.FC<{ on: number }> = ({ on }) => (
  <group>
    <mesh position={[-125, RAIL_Y + 0.55, -4.05]}>
      <boxGeometry args={[60, 0.08, 0.3]} />
      <meshBasicMaterial color="#f2c21a" toneMapped={false} />
    </mesh>
    {Array.from({ length: 8 }, (_, i) => <Glow key={i} at={[-152 + i * 8, AXIS + 5.2, -2.2]} s={[2.4, 1.2]} color="#eef4ff" o={0.35 + 0.4 * clamp01(on)} />)}
    <pointLight position={[-120, AXIS + 4, 2]} intensity={6 * clamp01(on)} distance={40} decay={1.6} color="#ffe6c0" />
  </group>
);

/** the train's headlights and the light it throws on the tunnel wall as it runs */
const TrainLights: React.FC<{ x: number; on: number }> = ({ x, on }) => {
  const y = RAIL_Y + 1.1;
  const o = 0.4 + 0.5 * clamp01(on);
  return (
    <group>
      {[-0.9, 0.9].map((dz) => <Glow key={dz} at={[x + 0.6, y, TRACK_Z + dz]} s={[1.2, 1.2]} color="#fff6e0" o={o} />)}
      <Glow at={[x + 0.5, y, TRACK_Z + 1.6]} s={[2.6, 2.6]} color="#fff6e0" o={o * 0.7} />
      <pointLight position={[x + 4, y + 1, TRACK_Z + 1]} intensity={4 * clamp01(on)} distance={22} decay={1.6} color="#fff3dc" />
    </group>
  );
};

/** the near side's doors of the two cars (they ride with the train): open dark doorways until `shut` slides each
 * white leaf across */
const Doors: React.FC<{ x: number; shut: number }> = ({ x, shut }) => {
  const y = RAIL_Y + 2.15 - 0.35, z = TRACK_Z + 1.735;
  const k = clamp01(shut);
  return (
    <group>
      {[-9, -21, -34.6, -46.6].map((dx) => (
        <group key={dx} position={[x + dx, y, z]}>
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[1.1, 2.1]} />
            <meshBasicMaterial color="#1a1c1e" toneMapped={false} />
          </mesh>
          <mesh position={[(1 - k) * 1.15, 0, 0.02]}>
            <boxGeometry args={[1.1, 2.1, 0.03]} />
            <meshStandardMaterial color="#eeeeea" roughness={0.35} metalness={0.2} />
          </mesh>
          {k < 0.98 && <Glow at={[0, 0, 0.1]} s={[1.6, 2.4]} color="#fff1d0" o={0.35 * (1 - k)} />}
        </group>
      ))}
    </group>
  );
};

const Share: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const mumbai = Math.max(m.at("मुंबई", 2), 0);
  const ahmd = Math.max(m.at("अहमदाबाद", 24), mumbai + 10);
  const khadi = Math.max(m.at("खाड़ी", 62), ahmd + 16);
  const guj = Math.max(m.at("गुज़रेगा", 94), khadi + 20);
  const home = Math.max(guj + 10, end - 24);
  // the machine: as the Payoff left it until the camera is up at the surface, then back as the Hook finds it
  const reset = f > khadi + 10;
  const at = reset ? FACE_X : FACE_X + BITE;
  const cush = CUSHION(FACE_X + BITE);
  const pose = camPath(f, [
    // Payoff's last framing (medium on the machine's head, the bubble glowing)
    CK(0, [cush[0] + 3, cush[1] + 2.5, 34], [cush[0] - 1.5, cush[1] - 1.2, -1], 40),
    // the same size at the tunnel's shore end: the board over the waiting train, held while it flips and the train rolls
    CK(1, [-111, AXIS + 4.6, 31], [-116, AXIS + 1.6, -2], 40, Math.max(14, ahmd - 6)),
    CK(ahmd + 4, [-109, AXIS + 4.4, 31], [-114, AXIS + 1.5, -2], 40, Math.max(20, khadi - ahmd - 6)),
    // "खाड़ी": one pull out and up to the creek, then the same wide sinks to the tunnel as the train runs under it
    CK(khadi, [-128, 22, 104], [-56, -6, -16], 44, 26),
    CK(khadi + 22, [-86, AXIS * 0.5, 78], [-24, AXIS * 0.97, -6], 44, Math.max(12, home - khadi - 24)),
    // the loop: one push to the Hook's first frame
    CK(home, VIEW.HOOK_CLOSE.pos, VIEW.HOOK_CLOSE.look, VIEW.HOOK_CLOSE.fov, Math.max(12, end - home - 2)),
  ], 22, 0, end);
  const lit = k01(f, mumbai, 6);
  const flip = k01(f, ahmd, 10);
  // "ट्रेन": the doors slide shut, then the train rolls off toward the creek
  const train = Math.min(Math.max(m.at("ट्रेन", ahmd + 12), ahmd + 4), khadi - 8);
  const shut = k01(f, train, 8);
  const go = train + 6;
  const trainX = lerp(TRAIN_START, 12, ease(clamp01((f - go) / Math.max(20, guj + 26 - go))));
  // the loop: the split opens beside the rim and the '?' comes up as the camera arrives at the cutter
  const loop = k01(f, end - 10, 10);
  return (
    <CreekWorld f={f} pose={pose} t={f + 560} creek={{ tunnelTo: at + GAP, seep: reset ? 0.75 * loop : 0.3, lights: 1 }} machine={null}
      focus={f < khadi - 6 ? BOARD : null} bokeh={2.6}>
      <MachineAt tunnelTo={at} cut={reset ? 0 : 1} slurry={reset ? 0 : 1} spin={spinAt(f + 900, 0.03)} push={reset ? 0.2 : 0.7} ringsBuilt={3} t={f / 30} />
      <WorkLights k={1} t={f} tunnelTo={at} />
      {!reset && <AirBubble at={cush} r={0.85} k={1} glow={1 - k01(f, 0, 14) * 0.6} t={f} />}
      <Platform on={lit} />
      <DepBoard on={lit} flip={flip} f={f} />
      <group position={[0, RAIL_Y + 2.15 - (NM.deck + 2.7), 0]}>
        <BulletTrain x={trainX} dir={1} cars={2} z={TRACK_Z} />
      </group>
      <TrainLights x={trainX} on={lit} />
      <Doors x={trainX} shut={shut} />
      {loop > 0.01 && (
        <group>
          <FaceCrack at={CRACK_AT} dir={0.55} len={6.5} k={loop} wet={loop} />
          <Spurt from={SPURT_FROM} dir={SPURT_DIR} k={0.8 * clamp01(loop * 1.4 - 0.4)} t={f + 30 - (end - 1)} len={5.5} />
          <ShellGlint at={GLINT_AT} k={loop} f={f} s={0.9} />
          <Query at={QUERY_AT} k={loop} s={2.6} t={f} hit={end - 4} />
        </group>
      )}
    </CreekWorld>
  );
};
export default Share;
