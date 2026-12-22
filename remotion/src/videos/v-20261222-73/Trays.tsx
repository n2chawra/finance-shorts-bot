// Trays: "भाप हर ट्रे पर चढ़ती, और ठंडी पड़ते ही तरल बनती है।"
// Inside the opened column, five trays high up, the wall glowing warm below and cool above: on "ट्रे" a hot orange
// cloud of vapour pushes up through the lower tray's caps; "चढ़ती": it climbs from tray to tray, the camera rising with
// it; "ठंडी": as it reaches the cool upper tray it turns blue; "तरल": it collapses into golden drops that rain onto that
// tray, whose liquid rises, and the camera eases out to the side pipe beside it, which starts running petrol.
import React from "react";
import { Punch } from "../../three/daylight/howrah";
import type { SceneProps } from "../../scenes/kit";
import { CamNow, camPath, Cloud, CrudeColumn, Drops, FewTrays, FlowLine, k01, motion, Plume, Tag, trayY, World } from "./props";

const LOW = 20;
const HIGH = 22;

const mixCol = (a: [number, number, number], b: [number, number, number], k: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * k)).join(",")})`;

const Trays: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const tre = m.at("ट्रे", 21);
  const chadh = m.at("चढ़ती", 29);
  const thandi = m.at("ठंडी", 51);
  const taral = m.at("तरल", 82);
  const y0 = trayY(LOW), y2 = trayY(HIGH);
  const pose = camPath(f, [
    { at: 0, pos: [2.0, y0 + 0.6, 9.2], look: [0.3, y0 + 0.4, 0], fov: 44 },
    { at: chadh, pos: [2.2, y2 - 0.6, 9.4], look: [0.4, y2 - 0.8, 0], fov: 44, glide: 34 },
    { at: taral + 4, pos: [3.4, y2 + 0.9, 8.8], look: [1.0, y2 - 0.1, 0.3], fov: 44, glide: 30 },
  ], 24, 0.03, 119);
  const rise = k01(f, tre - 6, thandi + 10 - (tre - 6));
  const cool = k01(f, thandi - 4, 14);
  const gone = k01(f, taral - 2, 12);
  const fill = k01(f, taral + 2, 26);
  const cy = y0 - 0.7 + (y2 + 0.5 - (y0 - 0.7)) * rise;
  return (
    <World f={f} look={pose.look} shadowBox={12} focus={pose.look}>
      <CamNow pose={pose} />
      <Punch f={f} hit={taral} at={[0, y2, 0]} amt={0.008}>
        <CrudeColumn t={f + 1080} cut={1} heat={0.9} inside={false} flows={{ naphtha: 0.012 }} />
        <FewTrays t={f} only={[LOW - 1, HIGH + 1]} glow={0.6} level={(i) => (i === HIGH ? 0.25 + 0.75 * fill : 0.6)} />
      </Punch>
      <Cloud at={[0.3, cy, 0.9]} t={f} k={k01(f, tre - 8, 8) * (1 - gone)} col={mixCol([255, 110, 20], [70, 150, 255], cool)} size={2.6 * (1 - 0.5 * gone)} n={14} />
      {/* where the cloud passes a tray, hot vapour bubbles up through that tray's caps */}
      {[LOW, LOW + 1, HIGH].map((i, j) => {
        const ty = trayY(i);
        const near = Math.max(0, 1 - Math.abs(cy - ty) / 1.3) * (1 - gone);
        return [[-0.9, 0.6], [0, 1.2], [0.8, 0.7], [-0.3, 1.9], [0.6, 1.8]].map(([x, z], q) => (
          <Plume key={`${j}${q}`} at={[x!, ty + 0.2, z!]} t={f + q * 7} k={near} col={mixCol([255, 120, 30], [90, 160, 255], cool)} n={4} rise={0.7} spread={0.15} size={0.5} rate={0.07} seed={q + j} opacity={0.9} />
        ));
      })}
      {[[-0.2, 0.9], [0.5, 1.3], [0.9, 0.5], [0.1, 0.3], [-0.6, 1.4]].map(([x, z], i) => (
        <Drops key={i} x={0.3 + x!} z={z!} y0={y2 + 0.9} y1={y2 + 0.08} t={f + i * 5} k={k01(f, taral - 4, 6)} col="#f5c02a" />
      ))}
      <FlowLine run="naphtha" fluid="naphtha" t={f} k={k01(f, taral + 12, 26)} scale={1.35} />
      <Tag at={[1.2, cy + 1.0, 1.9]} w={1.3} ry={0.2} text="भाप" bg={cool > 0.5 ? "#2a78c9" : "#e0571c"} f={f} hit={tre} out={taral - 4} />
      <Tag at={[1.0, y2 + 1.25, 2.0]} w={1.3} ry={0.25} text="तरल" bg="#d99a00" f={f} hit={taral} />
    </World>
  );
};
export default Trays;
