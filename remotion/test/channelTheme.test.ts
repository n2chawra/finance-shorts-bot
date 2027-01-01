import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, THEMES, themeForLogo } from "../src/design/channelTheme";
import { TECH } from "../src/three/core";

describe("channel themes", () => {
  it("the default is what the kit always drew", () => {
    expect(DEFAULT_THEME.accent).toBe(TECH.cyan);
    expect(DEFAULT_THEME.highlight).toBe(TECH.amber);
    expect(DEFAULT_THEME.label.ink).toBe(TECH.white);
    expect(DEFAULT_THEME.stage).toBeNull();
    expect(DEFAULT_THEME.captions).toBeNull();
  });
  it("only a channel with an entry gets its own", () => {
    expect(themeForLogo("brand/why-planes-do-that/avatar.png")).toBe(THEMES["why-planes-do-that"]);
    for (const logo of [null, undefined, "sikka", "brand/kaise-chalta-hai/avatar.png", "brand/how-tech-and-ai-actually-work-chips-ai-p/avatar.png",
      "brand/how-your-house-works/avatar.png"]) expect(themeForLogo(logo)).toBe(DEFAULT_THEME);
  });
  it("Built Like That draws in its own daylight look", () => {
    expect(themeForLogo("brand/built-like-that/avatar.png")).toBe(THEMES["built-like-that"]);
  });
  it("every themed channel has its avatar in public/brand", () => {
    const brands = readdirSync(new URL("../public/brand", import.meta.url));
    for (const slug of Object.keys(THEMES)) expect(brands).toContain(slug);
  });
});
