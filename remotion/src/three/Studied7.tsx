// Study-rule pieces for the 3D kit (2026-12-26): from the owner's studies of 26 Dec. How Tech Works: "How IBM's
// Revolutionary Typeball Worked" (detail-to-context cut) and "Ever wondered how a start motor works?" (live mechanical
// demo). Kaise Chalta Hai: "Kolkata Underwater Metro Tunnel Engineering Explained" (HUD measurement callout, split
// surface and section). Body Opened Up: "How Hearing Works" (dashed outline, energy sparks, macro zoom-through).
// Each wraps the video's own models, is a pure function of the frame (`f`, default the Sequence's; timing in
// studied7Geo.ts) and types no figures: words and figures come in as props from params. Sound stays synthesized in
// Python: the beat's `sfx` entries go on the words these pieces move on.
import { Billboard, Line } from "@react-three/drei";
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT } from "../design/fonts";
import { glowTexture, TECH, type V3 } from "./core";
import { FigLabel3D } from "./Figures";
import { Label3D } from "./Label3D";
import {
  arcAlpha, arcPath, detailToContext, elbowPoints, ellipsePoints, engageState, macroPassFrame, macroZoomKeys, outlineState,
  splitOpen, splitPan, veilAlpha,
} from "./studied7Geo";

export { arcAlpha, arcPath, detailToContext, elbowPoints, ellipsePoints, engageState, macroPassFrame, macroZoomKeys, outlineState, splitOpen, splitPan, veilAlpha };

const useF = (f?: number) => { const own = useCurrentFrame(); return f ?? own; };
const AXIS: Record<"x" | "y" | "z", (a: number) => V3> = { x: (a) => [a, 0, 0], y: (a) => [0, a, 0], z: (a) => [0, 0, a] };
const over = { noClip: true, noFade: true };

/** Detail-to-context perspective cut (rule perspective-switch-context): when the line moves from how the mechanism
 * works to what it does for the person using it, hold a hyper-close shot of the detail (a typeball's teeth, a cam,
 * a contact) with a slow push, then about 4.7 s in (`cutAfter` frames) hard-cut to a medium, high, near top-down view
 * of the whole machine in use, which settles gently. Returns Camera3D keys to splice into a shot list:
 * `DetailToContextCut(f0, detailPose, contextPose)`; put the cut on the word that turns to the use. */
export const DetailToContextCut = detailToContext;

/** Live mechanical demonstration (rule real-world-mechanical-demo, a hook): the first shot is a close camera on the
 * place two parts engage (a starter's pinion and the flywheel ring, a gear and its rack, a key and its pins). On its
 * trigger word (`start`) the driver (`driver`, its own model) slides from `slide` into mesh, touches on the contact word
 * (`at`) with a small flash, and both spin up: the driven part (`driven`) about `axis` at `speed`, the driver `ratio`
 * times as fast the other way. Put a clack sfx on `at` and a whir after it (the channel's own effects); frame it with a
 * tight `moves.pushIn` on `contact`. Use when the opening line shows a part doing its job before any explanation. */
export const EngageDemo: React.FC<{
  driver: React.ReactNode;
  driven: React.ReactNode;
  start: number;
  at: number;
  /** the driver's offset before it engages (it slides from here to its place) */
  slide?: V3;
  /** each part's turning centre, and the axis they turn on */
  driverAt?: V3;
  drivenAt?: V3;
  axis?: "x" | "y" | "z";
  ratio?: number;
  speed?: number;
  /** where the teeth meet: the flash */
  contact?: V3;
  label?: string;
  color?: string;
  px?: number;
  f?: number;
}> = ({ driver, driven, start, at, slide = [-0.8, 0, 0], driverAt = [0, 0, 0], drivenAt = [0, 0, 0], axis = "z", ratio = 3, speed = 0.12, contact, label, color = TECH.amber, px = 46, f }) => {
  const frame = useF(f);
  const s = engageState(frame, start, at, speed);
  const off: V3 = [slide[0] * (1 - s.k), slide[1] * (1 - s.k), slide[2] * (1 - s.k)];
  return (
    <group>
      <group position={drivenAt}><group rotation={AXIS[axis](s.angle)}><group position={[-drivenAt[0], -drivenAt[1], -drivenAt[2]]}>{driven}</group></group></group>
      <group position={off}>
        <group position={driverAt}><group rotation={AXIS[axis](-s.angle * ratio)}><group position={[-driverAt[0], -driverAt[1], -driverAt[2]]}>{driver}</group></group></group>
      </group>
      {contact && s.flash > 0 && (
        <sprite position={contact} scale={[0.5 + 0.6 * (1 - s.flash), 0.5 + 0.6 * (1 - s.flash), 1]} renderOrder={22} userData={over}>
          <spriteMaterial map={glowTexture()} color={color} transparent opacity={s.flash} depthWrite={false} depthTest={false} toneMapped={false} />
        </sprite>
      )}
      {contact && label && <Label3D at={contact} text={label} start={at + 3} color={color} px={px} dot={0.05} />}
    </group>
  );
};

/** HUD technical callout (rule hud-technical-callout): when the line says a depth, length, height or other dimension
 * of a structure, a neon cyan targeting reticle opens on the model's feature (`at`), a thin leader draws out through an
 * elbow (`elbow`) to `panel`, and the measurement (`fig`, a figure placeholder from params, never typed) counts up
 * there in a HUD plate with its caption (`caption`). Reads as an engineer's overlay on a real-looking model; for a
 * dimension between two points use DimensionCallout instead. `word` is the measurement's spoken word; `end` fades it. */
export const HudCallout: React.FC<{
  at: V3;
  elbow: V3;
  panel: V3;
  word: number;
  fig: string;
  caption?: string;
  end?: number;
  color?: string;
  reticle?: number;
  px?: number;
  f?: number;
}> = ({ at, elbow, panel, word, fig, caption, end, color = TECH.cyan, reticle = 0.22, px = 96, f }) => {
  const frame = useF(f);
  const o = outlineState(frame, word, 10, end);
  if (o.alpha <= 0) return null;
  const lead = elbowPoints(at, elbow, panel, (frame - word - 3) / 10);
  const r = reticle * (1.6 - 0.6 * o.draw), c = r * 0.45;
  const corner = (sx: number, sy: number): V3[] => [[sx * r, sy * (r - c), 0], [sx * r, sy * r, 0], [sx * (r - c), sy * r, 0]];
  const line = { color, transparent: true, opacity: o.alpha, depthTest: false, renderOrder: 21, toneMapped: false, userData: over };
  return (
    <group userData={{ noClip: true }}>
      <Billboard position={at}>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => <Line key={`${sx}${sy}`} points={corner(sx!, sy!)} lineWidth={4} {...line} />)}
      </Billboard>
      {lead.length > 1 && <Line points={lead} lineWidth={3} {...line} />}
      <FigLabel3D fig={fig} caption={caption} at={panel} start={word + 12} count={18} end={end} px={px} color={color} />
    </group>
  );
};

/** Split screen surface cutaway (rule split-screen-diagram): when the line introduces something under water or under
 * ground (a metro tunnel under a river, a pipeline under a road, foundations), the frame splits at `split`: the top
 * shows the place as people see it (`top`: its own Stage3D, a daylight surface; never real footage, the renderer
 * stays offline), and on its word (`at`) the bottom opens down from the split line to the aligned cross-section
 * (`bottom`: its own Stage3D). Drive both cameras with `splitPan(...)` so they slide together and each spot on the
 * surface stays above its part of the section. `topLabel` and `bottomLabel` (from params) name the two layers. */
export const SplitSection: React.FC<{
  top: React.ReactNode;
  bottom: React.ReactNode;
  at: number;
  split?: number;
  topLabel?: string;
  bottomLabel?: string;
  color?: string;
  px?: number;
  f?: number;
}> = ({ top, bottom, at, split = 0.5, topLabel, bottomLabel, color = TECH.cyan, px = 48, f }) => {
  const frame = useF(f);
  const k = splitOpen(frame, at);
  const pct = split * 100;
  const tag = (text: string, y: string): React.ReactNode => (
    <div style={{ position: "absolute", left: 60, top: y, fontFamily: FONT, fontWeight: 800, fontSize: px, color: "#fff", letterSpacing: 2,
      background: "rgba(5,8,16,0.62)", borderLeft: `8px solid ${color}`, padding: "6px 22px", opacity: Math.min(1, k * 1.4) }}>{text}</div>
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill>{top}</AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `inset(${pct}% 0 ${(100 - pct) * (1 - k)}% 0)` }}>{bottom}</AbsoluteFill>
      {k > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: `calc(${pct}% - 3px)`, height: 6, background: color, boxShadow: `0 0 24px ${color}` }} />}
      {k > 0 && topLabel && tag(topLabel, `calc(${pct}% - ${px * 2.1}px)`)}
      {k > 0 && bottomLabel && tag(bottomLabel, `calc(${pct}% + ${px * 0.7}px)`)}
    </AbsoluteFill>
  );
};

/** Dashed outline structural highlight (rule dashed-outline-highlight): when the line names one structure inside the
 * body (the cochlea, a valve, a nerve), a neon dashed ring draws round it in 0.3 s from that word (`at`), always facing
 * the camera, then its dashes march slowly so the eye stays on it; `label` (from params) names it. Place it on the
 * part (`center`) with radii that clear it (`rx`, `ry`); `end` fades it. */
export const DashedOutline: React.FC<{
  center: V3;
  rx: number;
  ry?: number;
  at: number;
  end?: number;
  label?: string;
  labelOffset?: V3;
  color?: string;
  dash?: number;
  px?: number;
  f?: number;
}> = ({ center, rx, ry, at, end, label, labelOffset, color = TECH.cyan, dash, px = 46, f }) => {
  const frame = useF(f);
  const o = outlineState(frame, at, 9, end);
  if (o.alpha <= 0) return null;
  const pts = ellipsePoints(rx, ry ?? rx, o.draw);
  const d = dash ?? rx * 0.16;
  return (
    <group userData={{ noClip: true }}>
      <Billboard position={center}>
        {pts.length > 1 && <Line points={pts} lineWidth={5} color={color} dashed dashSize={d} gapSize={d * 0.7} dashOffset={-o.march}
          transparent opacity={o.alpha} depthTest={false} renderOrder={21} toneMapped={false} userData={over} />}
      </Billboard>
      {label && <Label3D at={[center[0] + rx, center[1], center[2]]} offset={labelOffset ?? [rx * 0.6, ry ?? rx, 0]} text={label} start={at + 6} end={end} color={color} px={px} dot={0.02} />}
    </group>
  );
};

/** Energy signal conversion (rule energy-spark-conversion): when the line says motion becomes an electrical signal
 * (hair cells bending in the ear, a nerve firing, a piezo crystal squeezed), small electric arcs strike off each tip
 * (`tips`, points on the moving parts) along `dir`, re-struck every two frames with a flicker and a glow at the tip,
 * from the word the conversion happens on (`start`) until `end`. Move the tips with the parts (pass the frame's
 * positions) so the sparks ride the motion. */
export const EnergyArcs: React.FC<{
  tips: V3[];
  start: number;
  end?: number;
  dir?: V3;
  len?: number;
  color?: string;
  seed?: string;
  f?: number;
}> = ({ tips, start, end, dir = [0, 1, 0], len = 0.3, color = TECH.cyan, seed = "arc", f }) => {
  const frame = useF(f);
  if (frame < start) return null;
  return (
    <group userData={{ noClip: true }}>
      {tips.map((t, i) => {
        const s = `${seed}:${i}`, a = arcAlpha(frame, start, s, end);
        if (a <= 0) return null;
        return (
          <group key={s}>
            <Line points={arcPath(t, dir, len, s, frame)} lineWidth={6} color={color} transparent opacity={0.7 * a} depthTest={false} renderOrder={21} toneMapped={false} userData={over} />
            <Line points={arcPath(t, dir, len, s, frame)} lineWidth={2} color="#f2fdff" transparent opacity={a} depthTest={false} renderOrder={22} toneMapped={false} userData={over} />
            <sprite position={t} scale={[len * 0.7, len * 0.7, 1]} renderOrder={22} userData={over}>
              <spriteMaterial map={glowTexture()} color={color} transparent opacity={0.8 * a} depthWrite={false} depthTest={false} toneMapped={false} />
            </sprite>
          </group>
        );
      })}
    </group>
  );
};

/** Anatomical macro zoom-through (rule macro-zoom-transition): when the line goes down into a structure too small to
 * see (from the ear to the hair cells, from the lung to an air sac), the camera rushes forward through the tissue
 * layer and brakes into a close view of the target. `MacroZoomThrough(f0, outside, target, through)` returns the
 * Camera3D keys (`through`: where the tissue surface is on the line; passed on `macroPassFrame(f0)`); put
 * `<TissueVeil at={through} pass={macroPassFrame(f0)} />` there so the frame floods with a soft tissue glow as the
 * camera breaks through. Start it on the word that names the smaller thing. */
export const MacroZoomThrough = macroZoomKeys;

/** The soft tissue glow the camera flies through in a MacroZoomThrough (see there): a camera-facing veil at `at`,
 * brightest on frame `pass`, gone a few frames either side. */
export const TissueVeil: React.FC<{ at: V3; pass: number; size?: number; color?: string; f?: number }> = ({ at, pass, size = 3, color = "#ff8fa8", f }) => {
  const frame = useF(f);
  const a = veilAlpha(frame, pass);
  if (a <= 0) return null;
  return (
    <sprite position={at} scale={[size, size, 1]} renderOrder={23} userData={over}>
      <spriteMaterial map={glowTexture()} color={color} transparent opacity={0.85 * a} depthWrite={false} depthTest={false} toneMapped={false} />
    </sprite>
  );
};
