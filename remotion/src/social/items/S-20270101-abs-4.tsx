/**
 * S-20270101-abs-4 (Story, fact): a ZEISS EUV mirror scaled to Germany would have bumps of about 0.1 mm at most.
 * A white optics cleanroom at eye level: the mirror in its cradle with a suited person for size; a patch of it is
 * ringed and opens downward into Germany's real outline, the same polished surface. Headline on the wall above.
 */
import React from "react";
import { BRANDS, Callout, Foot, Headline, Scrim, Slide, type SocialItem } from "../kit";
import { Cleanroom, GermanyMirror, germanyPoint, onMirror, project } from "./art-20270101-abs-4";

const brand = BRANDS["how-tech-and-ai-actually-work-chips-ai-p"];
const BOX: [number, number, number, number] = [70, 1112, 650, 1545], SQUASH = 0.8;
const MARK: [number, number] = [11, 47.6];

/** the ringed patch on the mirror, spread out to Germany's width */
const Zoom: React.FC = () => {
  const [x, y] = project(onMirror(0, -0.3, 0.06)), r = 34;
  const west = germanyPoint(BOX, SQUASH, [6.05, 51.1]), east = germanyPoint(BOX, SQUASH, [14.75, 51.1]);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`M${x - r} ${y} L${west} L${east} L${x + r} ${y} Z`} fill="#57d4ff" opacity={0.16} />
      {[["#0b0f17", 10, 0.5], ["#57d4ff", 4, 1]].map(([c, w, o]) => (
        <g key={c} stroke={c as string} strokeWidth={w as number} opacity={o as number} fill="none" strokeLinecap="round">
          <circle cx={x} cy={y} r={r} /><path d={`M${x - r} ${y} L${west} M${x + r} ${y} L${east}`} />
        </g>
      ))}
    </svg>
  );
};

const bump = germanyPoint(BOX, SQUASH, MARK);
const rim = project(onMirror(-0.05, 0.46, 0.14));

const Picture: React.FC = () => (
  <Slide kind="story" bg="#0b121c" art={<>
    <Cleanroom />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, bottom: 0, background: "linear-gradient(rgba(9,15,24,0), rgba(9,15,24,.86) 150px, rgba(9,15,24,.96))" }} />
    <Scrim top={560} color="10,22,36" />
    <Zoom />
    <GermanyMirror box={BOX} squash={SQUASH} mark={MARK} />
  </>}>
    <Headline kind="story" y={240} size={80} accent={brand.accent}>Make this chip mirror <b>as big as Germany</b></Headline>
    <Callout kind="story" brand={brand} at={rim} x={310} y={505} size={36} text="ZEISS EUV mirror" />
    <Callout kind="story" brand={brand} at={bump} x={832} y={bump[1] - 214} size={38} text="Its tallest bump:" />
    <div style={{ position: "absolute", left: 640, width: 390, top: bump[1] - 176, textAlign: "center", color: "#fff", textShadow: "0 3px 14px rgba(0,0,0,.7)" }}>
      <div data-text style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.2 }}>about</div>
      <div data-text style={{ fontSize: 100, fontWeight: 800, lineHeight: 1.15, color: brand.accent, whiteSpace: "nowrap" }}>0.1 mm</div>
    </div>
    <Foot kind="story" brand={brand} source="Source: ZEISS" />
  </Slide>
);

const item: SocialItem = { channel: "how-tech-and-ai-actually-work-chips-ai-p", kind: "story", slides: [Picture] };
export default item;
