// Payoff: "भारत की पहली समंदर-तले रेल सुरंग, {fact2} किलोमीटर, हर मीटर इसी बुलबुले पर।"
// A cut from the tail: medium on the machine cut open in its bore, the chambers full of slurry, the silver air bubble
// at the top of the cushion. "भारत": the camera rises out of the machine and pulls back over the whole creek, a
// three-quarter view from the Thane bank down its length, shore to far shore. "सुरंग": a warm line draws itself along
// the bored tunnel beneath the creek, from the shore to the machine. "किलोमीटर": the camera glides in on the tunnel's
// back wall, where a painted yellow board writes on the tunnel's length (params.fig.len) while a pulse runs along the
// line. "बुलबुले": close at the head of the line: the bubble glows inside the machine as the cutterhead bites forward,
// the thrust cylinders extending and clods crumbling off the face (Share opens here).
import React from "react";
import { SourceLine } from "../../flat/kit";
import { TermPin } from "../../three/daylight/termpin";
import type { SceneProps } from "../../scenes/kit";
import { canvasTexture } from "../../three/textures";
import { glowTexture } from "../../three/core";
import {
  AXIS, AirBubble, CK, CREEK, CUSHION, Clods, CreekWorld, FACE_X, GAP, MachineAt, WorkLights, camPath, clamp01, k01, kickAt, lerp, motion, spinAt,
} from "./creekset";
import type { V3 } from "./creekset";

type Params = { fig?: { len?: string } };

/** where the board is painted (metres): the tunnel's back wall under the middle of the creek */
const BOARD: V3 = [-8, AXIS + 0.4, -5.75];
const BW = 9.6, BH = 4.2;
/** how far the machine bites forward in this beat (metres) */
const BITE = 0.8;

/** the line along the bored tunnel: drawn from the shore end to x = `to`; `pulse` 0..1 a bright bead running along */
const TunnelLine: React.FC<{ k: number; to: number; pulse: number; thick: number }> = ({ k, to, pulse, thick }) => {
  const kk = clamp01(k);
  if (kk < 0.01) return null;
  const x0 = CREEK.start, x1 = lerp(x0, to, kk);
  const L = x1 - x0;
  const r = 0.55 * thick;
  const glow = (o: number) => <spriteMaterial map={glowTexture()} color="#ffc768" transparent opacity={o} depthWrite={false} blending={2} />;
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, AXIS - 2.6, 0.25]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[r, r, L, 12]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} transparent opacity={0.95} />
      </mesh>
      {/* the drawing tip */}
      <sprite position={[x1, AXIS - 2.6, 0.4]} scale={[7, 7, 1]}>{glow(0.6)}</sprite>
      {pulse > 0 && pulse < 1 && <sprite position={[lerp(x0, x1, pulse), AXIS - 2.6, 0.5]} scale={[11, 11, 1]}>{glow(0.75)}</sprite>}
    </group>
  );
};

/** a yellow board painted on the tunnel's back wall, its figure writing on from the left with `k` */
const WallBoard: React.FC<{ text: string; k: number; hit: number; f: number }> = ({ text, k, hit, f }) => {
  const step = Math.round(clamp01(k) * 24);
  const tex = canvasTexture(`tc73-board-${text}-${step}`, 1024, 448, (g) => {
    g.clearRect(0, 0, 1024, 448);
    g.save();
    g.beginPath(); g.rect(0, 0, 1024 * Math.min(1, (step / 24) * 1.5), 448); g.clip();
    g.fillStyle = "#f2c21a"; g.fillRect(0, 0, 1024, 448);
    g.fillStyle = "#151515";
    for (let i = -2; i < 18; i++) {
      g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 32, 0); g.lineTo(i * 64 + 2, 44); g.lineTo(i * 64 - 30, 44); g.fill();
      g.beginPath(); g.moveTo(i * 64, 404); g.lineTo(i * 64 + 32, 404); g.lineTo(i * 64 + 2, 448); g.lineTo(i * 64 - 30, 448); g.fill();
    }
    g.restore();
    g.save();
    g.beginPath(); g.rect(0, 0, 1024 * (step / 24), 448); g.clip();
    g.fillStyle = "#151515"; g.textAlign = "center"; g.textBaseline = "middle";
    let fs = 250;
    g.font = `bold ${fs}px Poppins, Arial, sans-serif`;
    while (fs > 80 && g.measureText(text).width > 900) { fs -= 10; g.font = `bold ${fs}px Poppins, Arial, sans-serif`; }
    g.fillText(text, 512, 232);
    g.restore();
  });
  const punch = 1 + 0.06 * kickAt(f, hit, 14);
  if (step < 1) return null;
  return (
    <group position={BOARD} scale={[punch, punch, 1]}>
      <mesh>
        <planeGeometry args={[BW, BH]} />
        <meshStandardMaterial map={tex} transparent roughness={0.85} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
};

const Payoff: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const len = (p.beat.params as Params).fig?.len ?? "";
  const bharat = Math.max(m.at("भारत", 3), 2);
  const surang = Math.max(m.at("सुरंग", 36), bharat + 18);
  const km = Math.max(m.at("किलोमीटर", 64), surang + 14);
  const bubble = Math.max(m.at("बुलबुले", 100), km + 16);
  const bite = k01(f, bubble - 2, 30);
  const at = FACE_X + BITE * bite;
  const cush = CUSHION(at);
  // two size changes: one long pull out from the machine to the whole creek on "भारत", held while the line draws, then
  // one glide in to the board on the tunnel wall on "किलोमीटर"; from there the camera runs along the tunnel to the
  // machine's head at the same size for "बुलबुले" (Share opens on that framing, PAYOFF_END)
  const pose = camPath(f, [
    // a cut in on the whole creek, the camera drifting back along it from the Thane bank, the machine at the line's head
    CK(0, [-215, 52, 200], [5, AXIS * 0.7, -15], 44),
    CK(bharat, [-100, 6, 104], [2, AXIS * 0.8, -12], 44, Math.max(40, km - 22 - bharat)),
    CK(km - 22, [-5, AXIS + 2, 30], [-8, AXIS + 0.1, -5], 40, 46),
    CK(bubble - 8, [cush[0] + 3, cush[1] + 2.5, 34], [cush[0] - 1.5, cush[1] - 1.2, -1], 40, 30),
  ], 22, 0, end);
  const line = k01(f, surang, 22);
  const write = k01(f, km, 18);
  const pulse = f < km ? 0 : clamp01((f - km) / 30);
  const glow = k01(f, bubble, 10);
  const wide = f < km + 20;
  return (
    <CreekWorld f={f} pose={pose} t={f + 420} creek={{ tunnelTo: FACE_X + GAP + BITE, seep: 0.3, lights: 1, birds: wide }} machine={null}
      focus={f > bubble ? cush : null} bokeh={2.4} overlay={<SourceLine p={p} />}>
      <MachineAt tunnelTo={at} cut={1} slurry={1} spin={spinAt(f + 760, 0.022 + 0.03 * bite)} push={0.3 + 0.4 * bite} ringsBuilt={3} crush={0.5 + 0.5 * Math.sin(f * 0.25)} t={f / 30} />
      <WorkLights k={1} t={f} tunnelTo={at} />
      <TunnelLine k={line} to={at - 0.5} pulse={pulse} thick={wide ? 2.2 : 1} />
      <WallBoard text={len ? `${len} km` : ""} k={write} hit={km + 18} f={f} />
      <TermPin at={[cush[0], cush[1] + 1.0, cush[2] + 1.6]} term="हवा का बुलबुला" start={bubble} f={f} offset={[-2.2, 2.6, 0]} px={54} badge={0.45} color="#3d9be0" />
      <AirBubble at={cush} r={1.5} k={1} glow={0.35 + 0.65 * glow} glint={kickAt(f, bubble, 16)} t={f} />
      <Clods f={f} hit={bubble} at={[at + GAP * 0.5 + BITE * (1 - bite), AXIS + 2, 0.3]} n={14} spread={Math.max(16, end - bubble)} floor={AXIS - 9} area={[0.6, 8]} size={0.35} depth={3} seed="po" sink />
    </CreekWorld>
  );
};
export default Payoff;
