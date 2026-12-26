// Euv: "extreme ultraviolet, waves just {fact4} nanometres long, fine enough for a chip's smallest lines."
// Inside the scanner's cut-open mirror column (medium). "extreme": the source's light feeds in from the vessel at the
// side to the top of the column. "ultraviolet": the violet beam lights the column, bouncing mirror to mirror. "waves"
// (close on one bounce): the beam shows its wave, a bracket drawing over one crest to the next. "nanometres": the
// bracket's figure lands between the two crests as the wave travels on. "fine": the wave runs on down the next
// mirrors. "smallest" (medium on the wafer): the beam's last bounce lands on the wafer, on one chip. "lines": fine
// lines print across that chip and glow.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, SourceLine } from "../../flat/kit";
import { Bracket3D, Camera3D, FigLabel3D, Focus, Label3D, LITHO, MIRRORS, TECH, type CamAnchor, type V3 } from "../../three/index";
import { camKeys, F, FabStage, IllTag, k01, waveCrest, WaveLine } from "./props";

type Params = { fig?: { wave?: string } };

const M0 = MIRRORS[0]!, M1 = MIRRORS[1]!, M2 = MIRRORS[2]!;

const Euv: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const fig = (p.beat.params as Params).fig ?? {};
  const extreme = m.at("extreme", 0);
  const ultra = m.at("ultraviolet", 11);
  const waves = m.at("waves", 22);
  const nano = m.at("nanometres", 75);
  const fine = m.at("fine", 96);
  const smallest = m.at("smallest", 150);
  const lines = m.at("lines", 160);
  const feed = k01(f, extreme, 14);
  // the column's beam: down to the last mirror on "ultraviolet", the last bounce onto the wafer on "smallest"
  const beam = 0.8 * k01(f, ultra, 36) + 0.2 * k01(f, smallest, 10);
  // the wave is the picture from "waves" to "smallest": the column's thick beam thins to a line and a big violet wave
  // rides along it between the first two mirrors (whole in the frame), then on down to the next
  const thin = k01(f, waves - 4, 12) * (1 - k01(f, smallest - 6, 12));
  const LAM = 0.5, AMP = 0.15;
  const crest = waveCrest(M0, M1, f, waves, 0.55, LAM, AMP);
  // "close" on one bounce: framed so both mirrors of the bounce stay whole (no push past the column's own size)
  const anchors: Record<string, CamAnchor> = { ...F, wave: { look: [0, 3.05, 0], dir: [0.02, 0.05, 1], d: 14.2 } };
  const printed = k01(f, lines, 18);
  return (
    <FabStage f={f} cover={1} hit={[ultra, nano]}
      scanner={{ feed, beam, beamR: 1 - 0.78 * thin, maskLit: 0.5 + 0.4 * feed, slit: feed, printed, chips: 0.25 * printed, f, whit: [smallest, lines] }}
      vessel={{ mirrorLit: 0.8, cone: 1 }}
      overlay={<><IllTag /><SourceLine p={p} y={250} /></>}>
      <Camera3D keys={camKeys(p, anchors)} seed="v2621-euv" drift={0.008} />
      <Focus at={f < waves ? F.column!.look : f < smallest ? anchors.wave!.look : F.wafer!.look} range={f < waves ? 5 : 3} />
      <Label3D at={[0.45, 3.75, 0.1]} offset={[0.55, 0.55, 0.4]} text="EUV LIGHT" sub="extreme ultraviolet" start={ultra + 4} end={waves + 4} px={56} color="#c9a8ff" />
      <WaveLine a={M0} b={M1} k={k01(f, waves, 16)} f={f} lambda={LAM} amp={AMP * (0.4 + 0.6 * thin)} n={220} size={0.07} color="#d9b8ff" />
      <WaveLine a={M1} b={M2} k={k01(f, fine, 18)} f={f} lambda={LAM} amp={AMP * (0.4 + 0.6 * thin)} n={220} size={0.07} color="#d9b8ff" />
      {f >= waves + 8 && <Bracket3D from={crest.p} to={crest.q} side={[0, 1, 0]} start={waves + 8} end={smallest + 4} color={TECH.white} />}
      {fig.wave && f >= nano - 4 && (
        <FigLabel3D fig={fig.wave} caption="nanometres" at={mid(crest.p, crest.q, 0.34)} start={nano - 4} count={14} end={smallest + 4} px={96} color="#d8c2ff" />
      )}
      <Label3D at={[0, LITHO.waferY + 0.05, 0.3]} offset={[0.5, 0.42, 0.5]} text="SMALLEST LINES" sub="printed on one chip" start={lines + 2} px={52} color={TECH.cyan} />
    </FabStage>
  );
};

const mid = (a: V3, b: V3, up: number): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + up, 0.05];

export default Euv;
