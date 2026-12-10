// Materials library for the 3D kit: physically based presets with real-world imperfection, so a
// frame reads like a Blender render rather than flat CG. Every preset carries subtle maps from
// textures.ts (roughness variation, fingerprints, fine scratches, brushed streaks, a micro surface,
// grime in the ambient light) and keeps the colour the scene chose. Presets are cached and shared:
// fadeTree (core.ts) clones a material per mesh before fading it, and clones share the maps.
//
// Use: `material={brushedAluminium()}`, `material={paintedMetal("#c8302a")}`, or upgrade any
// material you make yourself with `finish(new THREE.MeshStandardMaterial({...}))`.
// Daylight surfaces (dirt, brick, concrete colour, painted iron) live in daylight/materials.ts and
// are reused here, not duplicated.
import * as THREE from "three";
import { concreteMap } from "./daylight/materials";
import { brushedTexture, grimeTexture, microNormalTexture, ROUGH_MAP_MEAN, smudgeRoughTexture, wearRoughTexture } from "./textures";

/** How a surface wears. "none" leaves the material untouched. */
export type Finish = "metal" | "brushed" | "chrome" | "paint" | "plastic" | "gloss" | "rubber" | "clay"
  | "ceramic" | "concrete" | "glass" | "screen" | "none";

type Std = THREE.MeshStandardMaterial;

const SPEC: Record<Exclude<Finish, "none">, { rough?: "wear" | "smudge" | "brushed"; normal?: "micro" | "brushed"; ns: number; ao: number }> = {
  metal: { rough: "wear", normal: "micro", ns: 0.08, ao: 0.3 },
  brushed: { rough: "brushed", normal: "brushed", ns: 0.22, ao: 0.25 },
  chrome: { rough: "wear", normal: "micro", ns: 0.03, ao: 0.2 },
  paint: { rough: "smudge", normal: "micro", ns: 0.05, ao: 0.35 },
  plastic: { rough: "smudge", normal: "micro", ns: 0.12, ao: 0.35 },
  gloss: { rough: "wear", normal: "micro", ns: 0.03, ao: 0.3 },
  rubber: { rough: "smudge", normal: "micro", ns: 0.35, ao: 0.45 },
  clay: { rough: "smudge", normal: "micro", ns: 0.18, ao: 0.35 },
  ceramic: { rough: "smudge", normal: "micro", ns: 0.08, ao: 0.3 },
  concrete: { normal: "micro", ns: 0.55, ao: 0.5 },
  glass: { rough: "smudge", ns: 0, ao: 0 },
  screen: { rough: "wear", ns: 0, ao: 0 },
};

/** Guess a finish from a material's own numbers (used when no hint is given). */
export function guessFinish(m: Std): Finish {
  if (m.emissiveIntensity > 0.9 && m.emissive.getHex() !== 0) return "none"; // glows: maps add nothing
  if (m.transparent && m.opacity < 0.6) return "glass";
  if (m.metalness > 0.5) return m.roughness < 0.12 ? "chrome" : "metal";
  if (m.roughness >= 0.8) return "rubber";
  if (m.roughness < 0.2) return "gloss";
  return "plastic";
}

/** Give a standard/physical material its imperfection maps (in place; returns it). Existing maps
 * are kept; roughness is rescaled by the map mean so the overall gloss stays as the scene set it.
 * Idempotent. `hint` picks the finish; metalness/roughness decide when it is left out. */
export function finish<M extends THREE.Material>(material: M, hint?: Finish): M {
  const m = material as unknown as Std;
  if (!(m instanceof THREE.MeshStandardMaterial) || m.userData.finished) return material;
  m.userData.finished = true;
  let kind = hint ?? guessFinish(m);
  if (kind === "none" || (m.emissiveIntensity > 0.9 && m.emissive.getHex() !== 0)) return material;
  // a preset hint never makes a metal plastic: what the numbers say wins for metals
  if (m.metalness > 0.5 && !["metal", "brushed", "chrome"].includes(kind)) kind = m.roughness < 0.12 ? "chrome" : "metal";
  const s = SPEC[kind];
  const seed = kind;
  if (s.rough && !m.roughnessMap) {
    m.roughnessMap = s.rough === "brushed" ? brushedTexture("rough") : s.rough === "wear" ? wearRoughTexture(seed) : smudgeRoughTexture(seed);
    m.roughness = Math.min(1, m.roughness / ROUGH_MAP_MEAN);
  }
  if (s.normal && s.ns > 0 && !m.normalMap && !m.flatShading) {
    m.normalMap = s.normal === "brushed" ? brushedTexture("normal") : microNormalTexture(seed);
    m.normalScale.set(s.ns, s.ns);
  }
  if (s.ao > 0 && !m.aoMap) {
    m.aoMap = grimeTexture(seed);
    m.aoMapIntensity = s.ao;
  }
  m.needsUpdate = true;
  return material;
}

// ---- presets ---------------------------------------------------------------------------------------

const cache = new Map<string, THREE.MeshPhysicalMaterial>();
function preset(key: string, kind: Finish, p: THREE.MeshPhysicalMaterialParameters): THREE.MeshPhysicalMaterial {
  const k = `${key}|${JSON.stringify(p)}`;
  let m = cache.get(k);
  if (!m) {
    m = finish(new THREE.MeshPhysicalMaterial(p), kind);
    cache.set(k, m);
  }
  return m;
}

/** Brushed aluminium: anisotropic streaks along U. */
export const brushedAluminium = (color = "#c3c8d0") =>
  preset("brushedAl", "brushed", { color, metalness: 1, roughness: 0.34, anisotropy: 0.7 });
/** Machined steel: a little darker and rougher than aluminium, handled (prints, fine scratches). */
export const steel = (color = "#9ea3aa") => preset("steel", "metal", { color, metalness: 1, roughness: 0.38 });
/** Chrome: a mirror with fingerprints. */
export const chrome = (color = "#e6e9ee") => preset("chrome", "chrome", { color, metalness: 1, roughness: 0.06 });
/** Copper / brass / gold: pass the hue. */
export const copper = (color = "#d4834a") => preset("copper", "metal", { color, metalness: 1, roughness: 0.3 });
/** Painted metal: car-paint style clear coat over the colour. */
export const paintedMetal = (color: string) =>
  preset("paint", "paint", { color, metalness: 0.35, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.12 });
/** Moulded plastic: matte (default) or gloss. */
export const plastic = (color: string, gloss = false) =>
  preset(gloss ? "plasticG" : "plasticM", gloss ? "gloss" : "plastic",
    gloss ? { color, metalness: 0, roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.08 } : { color, metalness: 0, roughness: 0.55 });
/** Rubber: very rough, a little sheen at grazing angles. */
export const rubber = (color = "#26272b") => preset("rubber", "rubber", { color, metalness: 0, roughness: 0.88, sheen: 0.25, sheenColor: "#ffffff" });
/** Glazed ceramic. */
export const ceramic = (color = "#f1efe9") => preset("ceramic", "ceramic", { color, metalness: 0, roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.1 });
/** Cast concrete (colour map from daylight/materials.ts, micro relief here). */
export function concrete(tint = "#b9b4aa", repeat: [number, number] = [1, 1]): THREE.MeshStandardMaterial {
  const k = `concrete|${tint}|${repeat.join("x")}`;
  let m = cache.get(k);
  if (!m) {
    m = finish(new THREE.MeshPhysicalMaterial({ map: concreteMap(repeat, tint), roughness: 0.92, metalness: 0 }), "concrete");
    cache.set(k, m);
  }
  return m;
}
/** A lit screen: emissive under a glossy cover glass with fingerprints. */
export const screen = (color = "#2a6bff", intensity = 0.6) =>
  preset("screen", "screen", { color: "#05070f", metalness: 0.1, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05, emissive: color, emissiveIntensity: intensity });

/**
 * Glass. Default is the cheap kind (alpha + clear coat, no extra pass). `real: true` uses physical
 * transmission (ior 1.5, refraction): it costs a second render of the scene behind it every frame,
 * so keep it to one hero part on screen, never on many small parts. Both fade with fadeTree.
 */
export function glass(color = "#d8eef8", opts: { real?: boolean; opacity?: number; thickness?: number } = {}): THREE.MeshPhysicalMaterial {
  const { real = false, opacity = 0.3, thickness = 0.2 } = opts;
  return real
    ? preset("glassT", "glass", { color, metalness: 0, roughness: 0.05, transmission: 0.9, thickness, ior: 1.5, transparent: true, opacity: 1, clearcoat: 1, clearcoatRoughness: 0.03 })
    : preset("glassA", "glass", { color, metalness: 0, roughness: 0.05, transparent: true, opacity, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.03 });
}

/** The nearest preset for a plain colour (and optional metal/rough the old code used). Keeps the
 * hue: metals become steel/aluminium/chrome/copper in that colour, the rest plastic or rubber. */
export function upgrade(color: string, opts: { metal?: number; rough?: number } = {}): THREE.MeshPhysicalMaterial {
  const { metal = 0, rough = 0.5 } = opts;
  const hsl = { h: 0, s: 0, l: 0 };
  new THREE.Color(color).getHSL(hsl);
  if (metal > 0.5) {
    if (rough < 0.12) return chrome(color);
    if (hsl.s > 0.25) return copper(color);
    return hsl.l > 0.6 ? brushedAluminium(color) : steel(color);
  }
  if (metal > 0.2) return paintedMetal(color);
  if (rough >= 0.8) return hsl.l < 0.25 ? rubber(color) : plastic(color);
  return plastic(color, rough < 0.25);
}
