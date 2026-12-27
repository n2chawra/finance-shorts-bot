// America in two: the US in its flag. On "French" a French flag is planted on the Mississippi at St. Louis; on "Gulf"
// French blue paints north from New Orleans; on "Canada" it reaches the Canadian border, the camera pulls out and
// France's flag fills the whole band from the Gulf to Canada; on "cuts" cracks run down both edges of the band; on "two"
// the east and the west of what's left of the US slide apart, each with its USA tag, FRANCE between them.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { Tag, motion } from "../../flat/kit";
import { MapLabel } from "../../flat/map";
import { Realm, SplitLine } from "../../flat/history";
import { SlideRing } from "../../flat/slidering";
import { LandClip, MapStage, On, ease, geoOf } from "./Atlas";
import { FLAGS, LOOKS, Pole, type LL } from "./props";

const US = "United States of America";

const Split: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const geo = geoOf(p);
  const lou = geo.louisiana ?? [], east = geo.east ?? [], west = geo.west ?? [], river = geo.river ?? [];
  const fr = m.at("french", 2), gu = m.at("gulf", 30), ca = m.at("canada", 62), cu = m.at("cuts", 84), tw = m.at("two", 118);
  const paint = m.lerp([gu, ca + 4], [0, 1], (x) => x);
  const flagK = m.lerp([ca, ca + 14], [0, 1]);
  const apart = ease((m.t - tw) / 18);
  const westEdge: LL[] = lou.length ? [[-93.8, 29.5], [-93.8, 32.0], [-94.0, 33.6], [-100, 34.5], [-100, 37.8], [-106.2, 38.9], [-106.3, 42], [-111, 44.5], [-113.8, 48.5], [-114, 49.6]] : [];
  const half = (ring: LL[], dx: number, id: string, label: string, at: LL) => (
    <g transform={`translate(${dx * apart} 0)`}>
      <LandClip names={[US]} id={id}>
        <SlideRing ring={ring} to={at} k={0} fill={FLAGS.usa!.fill} flag={FLAGS.usa!.flag!} />
      </LandClip>
      <On ll={at} draw={(x, y) => <Tag x={x - 90} y={y - 40} w={180} h={80} text={label} size={56} bg="#ffffff" k={m.pop(tw + 4)} hit={tw + 16} rot={-4} />} />
    </g>
  );
  return (
    <MapStage p={p} look={LOOKS.day} colors={{ [US]: { ...FLAGS.usa!, k: 1 } }} hide={apart > 0 ? [US] : undefined}>
      {apart > 0 && east.length ? half(east, 130, "spe", "USA", [-82, 37]) : null}
      {apart > 0 && west.length ? half(west, -130, "spw", "USA", [-115, 40]) : null}
      {lou.length && m.t < tw ? <Realm names={[US]} within={lou} fill="#2f5fc0" k={paint} from={[-90.1, 29.95]} opacity={0.95} hit={ca} /> : null}
      {lou.length && flagK > 0 ? (
        <g opacity={m.t < tw ? flagK : 1}>
          <LandClip names={[US]} id="spf"><SlideRing ring={lou} to={[-99, 41]} k={0} fill="#2f5fc0" flag={FLAGS.france!.flag!} /></LandClip>
        </g>
      ) : null}
      {river.length ? <SplitLine via={river} k={m.lerp([cu, cu + 18], [0, 1])} hit={cu + 16} /> : null}
      {westEdge.length ? <SplitLine via={westEdge} k={m.lerp([cu + 4, cu + 22], [0, 1])} hit={cu + 20} /> : null}
      <MapLabel at={[-101, 40.5]} text="FRANCE" size={64} k={m.pop(ca + 6)} hit={tw} />
      <MapLabel at={[-90.5, 28.2]} text="GULF OF MEXICO" size={50} k={m.pop(gu)} />
      <MapLabel at={[-100, 51.5]} text="CANADA" size={58} k={m.pop(ca)} hit={ca} />
      <On ll={[-90.2, 38.6]} draw={(x, y) => <Pole x={x} y={y} name="France" k={m.pop(fr)} t={m.t} />} />
    </MapStage>
  );
};
export default Split;
