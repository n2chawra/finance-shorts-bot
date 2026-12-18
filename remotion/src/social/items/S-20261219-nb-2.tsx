/**
 * S-20261219-nb-2 (post, guess_place): a north-eastern state alone in yellow on India's official map, wrapped on three
 * sides by the neighbouring country in grey; the stretch of its border that is an international border glows. The
 * picture never names the state (the answer is only in the caption).
 */
import React, { useId } from "react";
import { geoCentroid } from "d3-geo";
import type { Feature, Geometry } from "geojson";

import { BRANDS, Foot, Headline, Line, Scrim, Slide, type SocialItem } from "../kit";
import { IndiaMap, frameOf, indiaOutline, stateShape } from "../../flat/india";
import { staticFile } from "remotion";
import { useMap } from "../../flat/map";
import { INK } from "../../flat/kit";
import data from "../../flat/data/india.json";

const brand = BRANDS["india-maps"];
const KIND = "post" as const;
const W = 1080, H = 1350;
const STATE = "Tripura";
const COUNTRY = "Bangladesh";
const NB = (data as unknown as { neighbours: Feature<Geometry, { name: string }>[] }).neighbours;

/** The state's border only where it runs along the neighbour: the state's outline masked to a band along the country's. */
const ForeignBorder: React.FC = () => {
  const { path } = useMap();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const st = path(stateShape(STATE)!) ?? "", nb = path(NB.find((n) => n.properties.name === COUNTRY)!) ?? "";
  return (
    <g>
      <defs><mask id={`m${uid}`}><rect x={-2000} y={-2000} width={6000} height={6000} fill="#000" /><path d={nb} fill="none" stroke="#fff" strokeWidth={30} strokeLinejoin="round" /></mask></defs>
      <g mask={`url(#m${uid})`}>
        <path d={st} fill="none" stroke="#ff4d3d" strokeOpacity={0.35} strokeWidth={34} strokeLinejoin="round" />
        <path d={st} fill="none" stroke="#ff4d3d" strokeWidth={14} strokeLinejoin="round" strokeDasharray="26 12" />
      </g>
    </g>
  );
};

/** A big question mark on the state, as a stamped badge. */
const Mark: React.FC = () => {
  const { path } = useMap();
  const [x, y] = path.centroid(stateShape(STATE)!);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={70} fill={INK} opacity={0.35} transform="translate(6 9)" />
      <circle r={70} fill={INK} stroke="#ffffff" strokeWidth={6} />
      <text y={4} textAnchor="middle" dominantBaseline="middle" fontFamily="Poppins" fontWeight={900} fontSize={104} fill={brand.accent}>?</text>
    </g>
  );
};

const InsetRing: React.FC = () => {
  const { path } = useMap();
  const [x, y] = path.centroid(stateShape(STATE)!);
  return <circle cx={x} cy={y} r={14} fill="none" stroke="#ff4d3d" strokeWidth={4} />;
};

/** The neighbour as land, not a flat sheet: the same relief as India's, greyed, clipped to its shape, inked round. */
const ReliefLand: React.FC = () => {
  const { proj, path } = useMap();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const d = path(NB.find((n) => n.properties.name === COUNTRY)!) ?? "", india = path(indiaOutline()) ?? "";
  const [x0, y0] = proj([50, 54])!, [x1, y1] = proj([115, -15])!;
  return (
    <g>
      <defs>
        {/* the land, its narrow estuary channels closed (coarse data draws them as spikes) */}
        <mask id={`c${uid}`}><path d={d} fill="#fff" stroke="#fff" strokeWidth={56} strokeLinejoin="round" /></mask>
        <filter id={`g${uid}`}><feColorMatrix type="saturate" values="0.15" /></filter>
        <mask id={`o${uid}`}><rect x={-3000} y={-3000} width={9000} height={9000} fill="#fff" /><path d={india} fill="#000" /></mask>
      </defs>
      <g mask={`url(#o${uid})`}>
        <g mask={`url(#c${uid})`}>
          <image href={staticFile("maps/south-asia-relief.jpg")} x={x0} y={y0} width={x1 - x0} height={y1 - y0} preserveAspectRatio="none" filter={`url(#g${uid})`} />
          <rect x={-3000} y={-3000} width={9000} height={9000} fill="#aab1b8" opacity={0.32} />
        </g>
      </g>
    </g>
  );
};

/** Frame the state alone, in the band between the headline and the line. */
const FRAME = (() => {
  const f = frameOf([STATE], 640, 740, 0), c = geoCentroid(stateShape(STATE)!), deg = 180 / Math.PI;
  // the state's middle at (450, 650): left of the inset, between the headline and the line
  return { center: [c[0] + ((W / 2 - 450) / f.scale) * deg, c[1] - ((H / 2 - 650) / f.scale) * deg] as [number, number], scale: f.scale };
})();

const Art: React.FC = () => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <IndiaMap w={W} h={H} frame={FRAME} dim={0.5} states={{ [STATE]: { fill: brand.accent, lift: 1 } }}>
      <ReliefLand />
      <ForeignBorder />
      <Mark />
    </IndiaMap>
    {/* where it is: India's official map, small, with the state in red */}
    <g transform="translate(792 214)">
      <rect x={-8} y={-8} width={256} height={286} rx={22} fill="#0b1724" opacity={0.55} transform="translate(5 7)" />
      <rect x={-8} y={-8} width={256} height={286} rx={22} fill="#16354d" stroke="#ffffff" strokeWidth={4} />
      <svg x={0} y={0} width={240} height={270} viewBox="0 0 240 270">
        <IndiaMap w={240} h={270} focus={["India"]} pad={12} dim={0.55} states={{ [STATE]: { fill: "#ff4d3d" } }}>
          <InsetRing />
        </IndiaMap>
      </svg>
    </g>
  </svg>
);

const Post: React.FC = () => (
  <Slide kind={KIND} art={<Art />}>
    <Scrim top={330} bottom={330} />
    <Headline kind={KIND} size={96} accent={brand.accent}>यह <b>कौन-सा</b> राज्य है?</Headline>
    <Line kind={KIND} bottom={130} size={46} color={INK} bg={brand.paper} weight={800}>इसकी 84% सीमा दूसरे देश से लगती है</Line>
    <Foot kind={KIND} brand={brand} source="स्रोत: राज्य सरकार · दिसंबर 2026" />
  </Slide>
);

const item: SocialItem = { channel: "india-maps", kind: KIND, slides: [Post] };
export default item;
