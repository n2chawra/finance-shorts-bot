/**
 * A channel's own colours for the pieces every 3D channel shares: captions, 3D labels and figure plates,
 * pointers, signal paths, the cut sheet and the stage's defaults (2026-12-30, for Why Planes Do That: same kit as
 * How Tech Works, nothing on screen that looks like it). Found from the timeline's own logo path
 * (`brand/<slug>/avatar.png`, generator/pack.py logo), so no video needs to say it.
 *
 * A channel without an entry gets DEFAULT_THEME, whose values are exactly what the pieces always used: existing
 * videos and channels draw the same pixels. An explicit prop in a beat still wins over the theme, with two
 * exceptions on a themed channel: a figure on a plate stays in the plate's ink (`color` paints the plate's bar, so a
 * white or amber figure never vanishes on a white plate), and Stage3D's named "dark" and "void" backdrops and its
 * "reflect" floor are the theme's (the studio is another channel's look).
 */
import { createContext, useContext } from "react";

export interface KitTheme {
  /** leader lines, label bars, signal paths, scan domes, the cut sheet (the kit's cyan) */
  accent: string;
  /** figures without a plate, pointers, highlights, the figure pill (the kit's amber) */
  highlight: string;
  label: { plate: string; figurePlate: string; pill: string; ink: string; sub: string | null; figure: string | null; figureBar: boolean };
  /** Stage3D's defaults; null = the dark studio */
  stage: null | {
    sky: { top: string; bottom: string; glow: string };
    dark: { top: string; bottom: string; glow: string };
    void: { top: string; bottom: string; glow: string };
    rim: string;
    floor: string;
    grade: "studio" | "day";
  };
  /** a directed Short's captions; null = Poppins with an ink edge, figures in yellow */
  captions: null | { family: string; weight: number; size: number; lineHeight: number; letterSpacing: number; edge: string; shadow: string; figure: string };
}

export const DEFAULT_THEME: KitTheme = {
  accent: "#38e1ff",
  highlight: "#ffb340",
  label: { plate: "rgba(8,11,22,0.86)", figurePlate: "rgba(8,11,22,0.78)", pill: "rgba(8,11,22,0.82)", ink: "#f4f7ff", sub: null, figure: null, figureBar: false },
  stage: null,
  captions: null,
};

const NAVY = "#0c2f55", ORANGE = "#ff7a1a";

export const THEMES: Record<string, KitTheme> = {
  // the look of the Mackinac Bridge stills the owner loved (2027-01-01): green steel, ivory plates, big white captions
  // with a yellow figure, always outdoors
  "built-like-that": {
    accent: "#2f8f66",
    highlight: "#ffd23f",
    label: { plate: "rgba(250,244,228,0.96)", figurePlate: "rgba(250,244,228,0.96)", pill: "rgba(250,244,228,0.96)", ink: "#17352a", sub: "#4f6f60", figure: "#17352a", figureBar: true },
    stage: {
      sky: { top: "#2f78c4", bottom: "#f3e3c8", glow: "rgba(255,236,200,0.28)" },    // a clear day over the water
      dark: { top: "#1d2733", bottom: "#9fb0ae", glow: "rgba(216,228,230,0.18)" },   // a storm, never a dark studio
      void: { top: "#2c4f92", bottom: "#ffd28a", glow: "rgba(255,194,122,0.30)" },   // low evening sun
      rim: "#fff0d2",
      floor: "#b9b6aa",
      grade: "day",
    },
    captions: { family: "Poppins", weight: 800, size: 84, lineHeight: 1.18, letterSpacing: -0.5, edge: "#0a0c12", shadow: "0 4px 14px rgba(10,12,18,0.45)", figure: "#ffd23f" },
  },
  // sky blue, white, warm orange, navy; white signs with navy words, condensed captions, always outdoors
  "why-planes-do-that": {
    accent: ORANGE,
    highlight: ORANGE,
    label: { plate: "rgba(255,255,255,0.95)", figurePlate: "rgba(255,255,255,0.95)", pill: "rgba(255,255,255,0.95)", ink: NAVY, sub: "#3d5f86", figure: NAVY, figureBar: true },
    stage: {
      sky: { top: "#2f7fcb", bottom: "#ffe0bd", glow: "rgba(255,190,120,0.30)" },    // golden hour
      dark: { top: "#29507f", bottom: "#f0a571", glow: "rgba(255,170,100,0.30)" },   // dusk, never a dark studio
      void: { top: "#0f4f9e", bottom: "#bfe2fa", glow: "rgba(255,255,255,0.25)" },   // bright high-altitude sky
      rim: "#ffd3a3",
      floor: "#b7c0ca",
      grade: "day",
    },
    captions: { family: "Anton", weight: 400, size: 80, lineHeight: 1.08, letterSpacing: 0.8, edge: NAVY, shadow: "0 4px 14px rgba(12,47,85,0.45)", figure: "#ffa45c" },
  },
};

/** The theme of the channel whose logo this is (`brand/<slug>/avatar.png`). */
export function themeForLogo(logo: string | null | undefined): KitTheme {
  const slug = /^brand\/([^/]+)\//.exec(logo ?? "")?.[1];
  return (slug && THEMES[slug]) || DEFAULT_THEME;
}

export const KitThemeContext = createContext<KitTheme>(DEFAULT_THEME);
export const useKitTheme = (): KitTheme => useContext(KitThemeContext);
