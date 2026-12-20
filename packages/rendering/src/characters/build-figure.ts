import { Group, type Object3D } from "three";

import { addLegs, addMesh, GEO, glowOrb, type FigureMaterials } from "./figure-kit.js";
import type { ChampionFigurePlan } from "./champion-figure-plans.js";

export function assembleChampionFigure(
  root: Group,
  plan: ChampionFigurePlan,
  mats: FigureMaterials,
  flicker: Object3D[],
): void {
  buildBody(root, plan.body, mats, flicker);
  buildHead(root, plan.head, mats, flicker);
  buildHeld(root, plan.held, mats, flicker);
  for (const extra of plan.extras) {
    buildExtra(root, extra, mats, flicker);
  }
}

function buildBody(root: Group, body: string, mats: FigureMaterials, flicker: Object3D[]): void {
  switch (body) {
    case "ember_limbs":
      addLegs(root, mats.body, 2, 0.08, 0.3, 0.04);
      addMesh(root, GEO.capsule(0.11, 0.24), mats.body, 0, 0.5, 0);
      addMesh(root, GEO.cone(0.08, 0.18, 5), mats.accent, -0.12, 0.58, 0, 0, 0, 0.7);
      addMesh(root, GEO.cone(0.08, 0.18, 5), mats.accent, 0.12, 0.58, 0, 0, 0, -0.7);
      flicker.push(glowOrb(root, mats.glow, 0, 0.66, 0.05, 0.06));
      break;
    case "rivet_kettle":
      addLegs(root, mats.body, 2, 0.12, 0.16, 0.07);
      addMesh(root, GEO.cyl(0.24, 0.28, 0.4, 10), mats.body, 0, 0.4, 0);
      addMesh(root, GEO.box(0.18, 0.12, 0.05), mats.glow, 0, 0.38, 0.26);
      break;
    case "glass_hopper":
      addLegs(root, mats.accent, 4, 0.16, 0.26, 0.025);
      addMesh(root, GEO.sphere(0.22, 12), mats.glass, 0, 0.44, 0, 0, 0, 0, 1.05, 1.2, 0.92);
      break;
    case "tide_crouch":
      addLegs(root, mats.body, 2, 0.1, 0.18, 0.04);
      addMesh(root, GEO.capsule(0.1, 0.16), mats.body, 0, 0.34, 0.04, 0.5, 0, 0);
      addMesh(root, GEO.cone(0.08, 0.18, 5), mats.accent, 0, 0.42, -0.12, 1.1, 0, 0);
      break;
    case "vine_cloak":
      addMesh(root, GEO.cone(0.28, 0.62, 8), mats.body, 0, 0.34, 0);
      addMesh(root, GEO.sphere(0.12, 8), mats.accent, 0, 0.58, 0.04);
      break;
    case "bark_anvil":
      addMesh(root, GEO.cyl(0.08, 0.12, 0.16, 6), mats.body, -0.12, 0.1, 0.04);
      addMesh(root, GEO.cyl(0.08, 0.12, 0.16, 6), mats.body, 0.12, 0.1, 0.04);
      addMesh(root, GEO.box(0.4, 0.34, 0.28), mats.body, 0, 0.4, 0);
      addMesh(root, GEO.box(0.46, 0.1, 0.3), mats.accent, 0, 0.6, 0);
      break;
    case "loom_duelist":
      addLegs(root, mats.body, 2, 0.06, 0.34, 0.035);
      addMesh(root, GEO.capsule(0.08, 0.28), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.box(0.22, 0.34, 0.04), mats.accent, 0, 0.5, -0.1);
      break;
    case "paper_stack":
      addLegs(root, mats.body, 2, 0.05, 0.16, 0.03);
      for (let i = 0; i < 5; i += 1) {
        addMesh(root, GEO.box(0.28 - i * 0.02, 0.04, 0.2), i % 2 === 0 ? mats.body : mats.accent, 0, 0.24 + i * 0.07, 0, 0, i * 0.12, 0);
      }
      break;
    case "coin_hunch":
      addLegs(root, mats.body, 2, 0.07, 0.2, 0.035);
      addMesh(root, GEO.capsule(0.1, 0.18), mats.body, 0, 0.4, 0.04, 0.45, 0, 0);
      addMesh(root, GEO.cone(0.16, 0.28, 6), mats.body, 0, 0.42, -0.08, 0.4, 0, 0);
      break;
    case "clerk_robe":
      addLegs(root, mats.body, 2, 0.06, 0.22, 0.035);
      addMesh(root, GEO.cone(0.2, 0.5, 7), mats.body, 0, 0.42, 0);
      addMesh(root, GEO.box(0.16, 0.2, 0.04), mats.trim, 0.16, 0.4, 0.08);
      break;
    case "dune_marksman":
      addLegs(root, mats.body, 2, 0.07, 0.3, 0.04);
      addMesh(root, GEO.capsule(0.1, 0.26), mats.body, 0, 0.52, 0);
      addMesh(root, GEO.box(0.26, 0.08, 0.1), mats.trim, 0, 0.42, 0.06);
      break;
    case "sand_bar":
      addMesh(root, GEO.cyl(0.22, 0.28, 0.22, 8), mats.body, 0, 0.16, 0);
      addMesh(root, GEO.sphere(0.24, 10), mats.body, 0, 0.4, 0, 0, 0, 0, 1.15, 0.7, 1);
      break;
    case "rime_bulk":
      addLegs(root, mats.body, 2, 0.12, 0.2, 0.07);
      addMesh(root, GEO.capsule(0.18, 0.22), mats.body, 0, 0.46, 0);
      addMesh(root, GEO.cone(0.1, 0.16, 5), mats.accent, -0.16, 0.58, 0.04, 0, 0, 0.8);
      addMesh(root, GEO.cone(0.1, 0.16, 5), mats.accent, 0.16, 0.58, 0.04, 0, 0, -0.8);
      break;
    case "cold_scribe":
      addLegs(root, mats.body, 2, 0.06, 0.24, 0.035);
      addMesh(root, GEO.cone(0.18, 0.48, 7), mats.body, 0, 0.42, 0);
      addMesh(root, GEO.box(0.2, 0.26, 0.03), mats.accent, 0.14, 0.48, 0.1, 0.2, 0.4, 0);
      break;
    case "crescent_sprite":
      addLegs(root, mats.body, 2, 0.05, 0.14, 0.025);
      addMesh(root, GEO.sphere(0.12, 8), mats.body, 0, 0.3, 0);
      addMesh(root, GEO.torus(0.16, 0.045, Math.PI), mats.accent, 0, 0.42, 0, Math.PI / 2, 0, 0);
      break;
    case "ember_blink":
      addLegs(root, mats.body, 2, 0.05, 0.32, 0.03);
      addMesh(root, GEO.capsule(0.07, 0.3), mats.body, 0, 0.54, 0.02, -0.2, 0, 0);
      flicker.push(glowOrb(root, mats.glow, 0, 0.5, 0.1, 0.04));
      break;
    case "latch_duelist":
      addLegs(root, mats.body, 2, 0.07, 0.3, 0.04);
      addMesh(root, GEO.box(0.2, 0.32, 0.14), mats.body, 0, 0.5, 0);
      addMesh(root, GEO.torus(0.08, 0.02), mats.trim, -0.14, 0.52, 0.08, 0, 0.4, 0);
      addMesh(root, GEO.torus(0.08, 0.02), mats.trim, 0.14, 0.52, 0.08, 0, -0.4, 0);
      break;
    case "harbor_bulk":
      addLegs(root, mats.body, 2, 0.13, 0.2, 0.08);
      addMesh(root, GEO.box(0.42, 0.4, 0.3), mats.body, 0, 0.46, 0);
      addMesh(root, GEO.cyl(0.04, 0.04, 0.5, 6), mats.trim, 0.22, 0.5, 0.1, 0, 0, 0.4);
      break;
    case "salt_robe":
      addLegs(root, mats.body, 2, 0.06, 0.22, 0.035);
      addMesh(root, GEO.cone(0.22, 0.56, 8), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.sphere(0.05, 6), mats.glass, -0.12, 0.4, 0.12);
      addMesh(root, GEO.sphere(0.04, 6), mats.glass, 0.14, 0.5, 0.1);
      break;
    case "seer_trunk":
      addMesh(root, GEO.cyl(0.12, 0.18, 0.5, 7), mats.body, 0, 0.32, 0);
      addMesh(root, GEO.sphere(0.16, 8), mats.accent, 0, 0.62, 0, 0, 0, 0, 1.2, 0.6, 1.1);
      break;
    case "briar_runner":
      addLegs(root, mats.body, 2, 0.06, 0.3, 0.03);
      addMesh(root, GEO.capsule(0.08, 0.26), mats.body, 0, 0.52, 0);
      for (let i = 0; i < 6; i += 1) {
        addMesh(root, GEO.cone(0.025, 0.1, 4), mats.accent, Math.cos(i) * 0.12, 0.4 + (i % 3) * 0.08, Math.sin(i) * 0.1, 0.4, i, 0);
      }
      break;
    case "tower_archer":
      addLegs(root, mats.body, 2, 0.06, 0.36, 0.035);
      addMesh(root, GEO.capsule(0.09, 0.3), mats.body, 0, 0.58, 0);
      addMesh(root, GEO.box(0.1, 0.28, 0.08), mats.trim, -0.12, 0.56, -0.08);
      break;
    case "wind_scribe":
      addLegs(root, mats.body, 2, 0.06, 0.26, 0.03);
      addMesh(root, GEO.cone(0.18, 0.5, 7), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.box(0.3, 0.02, 0.12), mats.accent, 0.08, 0.56, -0.04, 0.2, 0.5, 0.3);
      break;
    case "well_warden":
      addLegs(root, mats.body, 2, 0.11, 0.2, 0.07);
      addMesh(root, GEO.cyl(0.2, 0.24, 0.36, 8), mats.body, 0, 0.42, 0);
      addMesh(root, GEO.torus(0.22, 0.03), mats.trim, 0, 0.28, 0, Math.PI / 2, 0, 0);
      break;
    case "veiled_seer":
      addLegs(root, mats.body, 2, 0.06, 0.24, 0.03);
      addMesh(root, GEO.cone(0.2, 0.58, 8), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.box(0.22, 0.28, 0.02), mats.accent, 0, 0.62, 0.1);
      break;
    case "thread_hybrid":
      addLegs(root, mats.body, 2, 0.06, 0.28, 0.035);
      addMesh(root, GEO.capsule(0.1, 0.26), mats.body, 0, 0.52, 0);
      addMesh(root, GEO.torus(0.14, 0.015), mats.trim, 0.1, 0.56, 0.04, 0.6, 0.2, 0);
      break;
    case "mirage_lean":
      addLegs(root, mats.body, 2, 0.05, 0.32, 0.03);
      addMesh(root, GEO.capsule(0.07, 0.3), mats.glass, 0.04, 0.54, 0, 0, 0, -0.15);
      break;
    case "frost_wall":
      addLegs(root, mats.body, 2, 0.12, 0.18, 0.07);
      addMesh(root, GEO.box(0.44, 0.42, 0.22), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.box(0.5, 0.36, 0.06), mats.accent, 0, 0.46, 0.14);
      break;
    case "hail_archer":
      addLegs(root, mats.body, 2, 0.06, 0.32, 0.035);
      addMesh(root, GEO.capsule(0.09, 0.28), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.cone(0.04, 0.14, 4), mats.accent, 0, 0.78, -0.04);
      break;
    case "sap_duelist":
      addLegs(root, mats.body, 2, 0.06, 0.3, 0.035);
      addMesh(root, GEO.capsule(0.09, 0.26), mats.body, 0, 0.52, 0);
      addMesh(root, GEO.sphere(0.06, 7), mats.accent, -0.12, 0.42, 0.08);
      break;
    case "twin_pod_sprite":
      addLegs(root, mats.body, 2, 0.06, 0.14, 0.025);
      addMesh(root, GEO.sphere(0.1, 8), mats.body, -0.08, 0.3, 0);
      addMesh(root, GEO.sphere(0.1, 8), mats.accent, 0.1, 0.32, 0.02);
      break;
    case "choir_kettle":
      addLegs(root, mats.body, 2, 0.1, 0.16, 0.06);
      addMesh(root, GEO.cyl(0.2, 0.24, 0.34, 10), mats.body, 0, 0.38, 0);
      for (let i = 0; i < 5; i += 1) {
        addMesh(root, GEO.cyl(0.025, 0.025, 0.22 + i * 0.04, 6), mats.trim, -0.12 + i * 0.06, 0.7, -0.1);
      }
      break;
    case "glass_ward":
      addLegs(root, mats.accent, 2, 0.1, 0.18, 0.05);
      addMesh(root, GEO.sphere(0.22, 12), mats.glass, 0, 0.44, 0);
      addMesh(root, GEO.torus(0.24, 0.025), mats.trim, 0, 0.44, 0, Math.PI / 2, 0, 0);
      break;
    case "censer_cantor":
      addLegs(root, mats.body, 2, 0.06, 0.26, 0.035);
      addMesh(root, GEO.cone(0.2, 0.54, 7), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.cyl(0.01, 0.01, 0.3, 5), mats.trim, 0.18, 0.7, 0.06);
      break;
    case "anvil_brute":
      addLegs(root, mats.body, 2, 0.13, 0.22, 0.08);
      addMesh(root, GEO.box(0.4, 0.36, 0.28), mats.body, 0, 0.46, 0);
      addMesh(root, GEO.box(0.28, 0.1, 0.18), mats.trim, 0, 0.68, 0);
      break;
    case "reef_warden":
      addLegs(root, mats.body, 2, 0.12, 0.2, 0.07);
      addMesh(root, GEO.cyl(0.22, 0.26, 0.38, 7), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.cone(0.08, 0.16, 5), mats.accent, -0.16, 0.62, 0.06);
      addMesh(root, GEO.cone(0.08, 0.16, 5), mats.accent, 0.16, 0.62, 0.06);
      break;
    case "canopy_archer":
      addLegs(root, mats.body, 2, 0.06, 0.32, 0.035);
      addMesh(root, GEO.capsule(0.09, 0.28), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.sphere(0.16, 8), mats.accent, 0, 0.78, -0.04, 0, 0, 0, 1.3, 0.45, 1);
      break;
    case "grove_gate":
      addMesh(root, GEO.cyl(0.1, 0.14, 0.7, 7), mats.body, -0.16, 0.38, 0);
      addMesh(root, GEO.cyl(0.1, 0.14, 0.7, 7), mats.body, 0.16, 0.38, 0);
      addMesh(root, GEO.box(0.42, 0.16, 0.18), mats.accent, 0, 0.7, 0);
      flicker.push(glowOrb(root, mats.glow, 0, 0.52, 0.1, 0.08));
      break;
    case "marshal_coat":
      addLegs(root, mats.body, 2, 0.07, 0.32, 0.04);
      addMesh(root, GEO.box(0.22, 0.4, 0.12), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.box(0.3, 0.46, 0.04), mats.accent, 0, 0.5, -0.1);
      break;
    case "cloud_seer":
      addLegs(root, mats.body, 2, 0.06, 0.24, 0.03);
      addMesh(root, GEO.cone(0.18, 0.5, 8), mats.body, 0, 0.42, 0);
      addMesh(root, GEO.sphere(0.12, 8), mats.accent, -0.1, 0.7, -0.04, 0, 0, 0, 1.2, 0.6, 1);
      addMesh(root, GEO.sphere(0.1, 8), mats.accent, 0.12, 0.68, -0.02, 0, 0, 0, 1.1, 0.55, 1);
      break;
    case "bailiff_bulk":
      addLegs(root, mats.body, 2, 0.12, 0.22, 0.07);
      addMesh(root, GEO.box(0.38, 0.44, 0.26), mats.body, 0, 0.48, 0);
      addMesh(root, GEO.box(0.42, 0.08, 0.28), mats.trim, 0, 0.72, 0);
      break;
    case "ledger_hybrid":
      addLegs(root, mats.body, 2, 0.07, 0.28, 0.04);
      addMesh(root, GEO.box(0.24, 0.36, 0.14), mats.body, 0, 0.52, 0);
      addMesh(root, GEO.box(0.18, 0.24, 0.05), mats.accent, 0.16, 0.5, 0.08);
      break;
    case "lens_seer":
      addLegs(root, mats.body, 2, 0.06, 0.26, 0.035);
      addMesh(root, GEO.cone(0.2, 0.52, 8), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.cyl(0.16, 0.16, 0.05, 14), mats.trim, 0, 0.86, 0.1, Math.PI / 2, 0, 0);
      break;
    case "mirage_caster":
      addLegs(root, mats.body, 2, 0.06, 0.26, 0.03);
      addMesh(root, GEO.cone(0.18, 0.5, 7), mats.glass, 0, 0.42, 0);
      addMesh(root, GEO.cone(0.14, 0.4, 7), mats.glass, 0.16, 0.36, -0.08);
      break;
    case "rime_brute":
      addLegs(root, mats.body, 2, 0.13, 0.22, 0.08);
      addMesh(root, GEO.capsule(0.18, 0.26), mats.body, 0, 0.5, 0);
      addMesh(root, GEO.cone(0.08, 0.18, 5), mats.accent, 0, 0.7, -0.12, -0.4, 0, 0);
      break;
    case "ice_duelist":
      addLegs(root, mats.body, 2, 0.06, 0.32, 0.035);
      addMesh(root, GEO.capsule(0.08, 0.3), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.box(0.04, 0.4, 0.04), mats.accent, 0.16, 0.56, 0.04, 0, 0, -0.3);
      break;
    case "briar_choir":
      addLegs(root, mats.body, 2, 0.06, 0.24, 0.035);
      addMesh(root, GEO.cone(0.2, 0.52, 7), mats.body, 0, 0.42, 0);
      addMesh(root, GEO.torus(0.16, 0.02), mats.accent, 0, 0.7, 0, Math.PI / 2, 0, 0);
      break;
    case "lace_support":
      addLegs(root, mats.body, 2, 0.06, 0.26, 0.03);
      addMesh(root, GEO.cone(0.18, 0.5, 8), mats.body, 0, 0.42, 0);
      addMesh(root, GEO.torus(0.12, 0.012), mats.trim, 0.14, 0.5, 0.06, 0.8, 0, 0);
      break;
    case "foil_duelist":
      addLegs(root, mats.body, 2, 0.06, 0.32, 0.035);
      addMesh(root, GEO.capsule(0.08, 0.28), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.box(0.06, 0.28, 0.02), mats.glass, -0.16, 0.5, 0.08);
      break;
    case "cage_seer":
      addLegs(root, mats.body, 2, 0.06, 0.26, 0.035);
      addMesh(root, GEO.cone(0.2, 0.5, 7), mats.body, 0, 0.42, 0);
      addMesh(root, GEO.cyl(0.12, 0.12, 0.22, 8), mats.trim, 0.16, 0.5, 0.1);
      flicker.push(glowOrb(root, mats.glow, 0.16, 0.5, 0.1, 0.06));
      break;
    case "door_giant":
      addMesh(root, GEO.box(0.14, 0.28, 0.16), mats.body, -0.14, 0.16, 0.04);
      addMesh(root, GEO.box(0.14, 0.28, 0.16), mats.body, 0.14, 0.16, 0.04);
      addMesh(root, GEO.box(0.46, 0.62, 0.18), mats.body, 0, 0.62, 0);
      addMesh(root, GEO.box(0.12, 0.12, 0.06), mats.trim, 0.12, 0.62, 0.12);
      break;
    case "heat_duelist":
      addLegs(root, mats.body, 2, 0.06, 0.32, 0.035);
      addMesh(root, GEO.capsule(0.09, 0.3), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.box(0.26, 0.36, 0.03), mats.accent, 0, 0.5, -0.12);
      break;
    case "crown_archer":
      addLegs(root, mats.body, 2, 0.06, 0.34, 0.035);
      addMesh(root, GEO.capsule(0.1, 0.3), mats.glass, 0, 0.56, 0);
      addMesh(root, GEO.box(0.28, 0.4, 0.03), mats.accent, 0, 0.52, -0.12);
      break;
    case "pressure_brute":
      addLegs(root, mats.body, 2, 0.13, 0.22, 0.08);
      addMesh(root, GEO.sphere(0.22, 10), mats.glass, 0, 0.48, 0, 0, 0, 0, 1.15, 1, 0.9);
      break;
    case "canticle_binder":
      addLegs(root, mats.body, 2, 0.06, 0.26, 0.035);
      addMesh(root, GEO.cone(0.2, 0.54, 7), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.torus(0.1, 0.02), mats.accent, 0.16, 0.56, 0.08, 0.4, 0, 0);
      break;
    case "bloom_keeper":
      addLegs(root, mats.body, 2, 0.07, 0.26, 0.04);
      addMesh(root, GEO.capsule(0.12, 0.28), mats.body, 0, 0.52, 0);
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        addMesh(root, GEO.sphere(0.08, 7), mats.accent, Math.cos(a) * 0.16, 0.86, Math.sin(a) * 0.16, 0, 0, 0, 1, 0.4, 1);
      }
      break;
    case "high_archer":
      addLegs(root, mats.body, 2, 0.06, 0.38, 0.035);
      addMesh(root, GEO.capsule(0.09, 0.34), mats.body, 0, 0.62, 0);
      addMesh(root, GEO.cone(0.05, 0.2, 5), mats.trim, 0, 0.92, -0.02);
      break;
    case "storm_scribe":
      addLegs(root, mats.body, 2, 0.06, 0.28, 0.035);
      addMesh(root, GEO.cone(0.18, 0.5, 7), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.box(0.22, 0.28, 0.02), mats.accent, 0.12, 0.58, 0.08, 0.1, 0.4, 0.2);
      flicker.push(glowOrb(root, mats.glow, 0.12, 0.7, 0.1, 0.04));
      break;
    case "regent_brute":
      addLegs(root, mats.body, 2, 0.13, 0.22, 0.08);
      addMesh(root, GEO.box(0.4, 0.42, 0.28), mats.body, 0, 0.48, 0);
      addMesh(root, GEO.box(0.46, 0.1, 0.3), mats.trim, 0, 0.72, 0);
      break;
    case "mask_runner":
      addLegs(root, mats.body, 2, 0.05, 0.32, 0.03);
      addMesh(root, GEO.capsule(0.07, 0.3), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.box(0.16, 0.1, 0.04), mats.accent, 0, 0.78, 0.08);
      break;
    case "sundial_warden":
      addLegs(root, mats.body, 2, 0.1, 0.18, 0.06);
      addMesh(root, GEO.cyl(0.24, 0.24, 0.12, 16), mats.body, 0, 0.42, 0, Math.PI / 2, 0, 0);
      addMesh(root, GEO.cyl(0.04, 0.04, 0.28, 8), mats.trim, 0, 0.42, 0.08, Math.PI / 2, 0, 0);
      break;
    case "dune_archer":
      addLegs(root, mats.body, 2, 0.06, 0.32, 0.035);
      addMesh(root, GEO.capsule(0.09, 0.28), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.cone(0.16, 0.3, 6), mats.accent, 0, 0.4, -0.1, 0.3, 0, 0);
      break;
    case "marshal_wall":
      addLegs(root, mats.body, 2, 0.12, 0.2, 0.07);
      addMesh(root, GEO.box(0.4, 0.4, 0.22), mats.body, 0, 0.46, 0);
      addMesh(root, GEO.box(0.56, 0.4, 0.06), mats.accent, 0, 0.46, 0.16);
      break;
    case "omen_oracle":
      addLegs(root, mats.body, 2, 0.06, 0.24, 0.035);
      addMesh(root, GEO.cone(0.2, 0.54, 8), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.torus(0.18, 0.02), mats.glow, 0, 0.9, 0, Math.PI / 2.2, 0, 0);
      break;
    case "orchard_brute":
      addLegs(root, mats.body, 2, 0.13, 0.22, 0.08);
      addMesh(root, GEO.capsule(0.18, 0.28), mats.body, 0, 0.52, 0);
      addMesh(root, GEO.sphere(0.08, 7), mats.accent, -0.16, 0.46, 0.12);
      addMesh(root, GEO.sphere(0.07, 7), mats.accent, 0.16, 0.5, 0.1);
      break;
    case "stem_assassin":
      addLegs(root, mats.body, 2, 0.04, 0.34, 0.025);
      addMesh(root, GEO.cyl(0.05, 0.07, 0.4, 6), mats.body, 0, 0.56, 0);
      addMesh(root, GEO.sphere(0.12, 8), mats.accent, 0, 0.82, 0, 0, 0, 0, 1.2, 0.45, 1);
      break;
    case "prism_seer":
      addLegs(root, mats.body, 2, 0.06, 0.26, 0.035);
      addMesh(root, GEO.cone(0.18, 0.5, 6), mats.body, 0, 0.42, 0);
      addMesh(root, GEO.cone(0.08, 0.16, 4), mats.glass, 0.12, 0.7, 0.04);
      break;
    case "refract_seer":
      addLegs(root, mats.body, 2, 0.06, 0.26, 0.035);
      addMesh(root, GEO.cone(0.18, 0.5, 8), mats.glass, 0, 0.42, 0);
      addMesh(root, GEO.torus(0.14, 0.02), mats.trim, 0, 0.56, 0.08);
      break;
    case "updraft_ward":
      addLegs(root, mats.body, 2, 0.1, 0.2, 0.06);
      addMesh(root, GEO.cyl(0.18, 0.22, 0.34, 8), mats.body, 0, 0.42, 0);
      addMesh(root, GEO.torus(0.2, 0.02), mats.accent, 0, 0.7, 0, Math.PI / 2, 0, 0);
      break;
    case "grove_hatch":
      addLegs(root, mats.body, 3, 0.12, 0.16, 0.03);
      addMesh(root, GEO.sphere(0.16, 8), mats.body, 0, 0.34, 0);
      addMesh(root, GEO.cyl(0.08, 0.1, 0.16, 6), mats.accent, 0.14, 0.28, 0.08);
      break;
    case "noon_tank":
      addLegs(root, mats.body, 2, 0.12, 0.2, 0.07);
      addMesh(root, GEO.box(0.4, 0.4, 0.26), mats.body, 0, 0.46, 0);
      addMesh(root, GEO.cyl(0.16, 0.16, 0.05, 12), mats.trim, -0.22, 0.5, 0.08, 0, 0, Math.PI / 2);
      break;
    case "kiln_giant":
      addLegs(root, mats.body, 2, 0.16, 0.28, 0.1);
      addMesh(root, GEO.box(0.5, 0.56, 0.36), mats.body, 0, 0.64, 0);
      flicker.push(glowOrb(root, mats.glow, 0, 0.62, 0.2, 0.1));
      addMesh(root, GEO.box(0.18, 0.22, 0.18), mats.accent, -0.16, 0.98, 0);
      addMesh(root, GEO.box(0.18, 0.22, 0.18), mats.accent, 0.16, 0.98, 0);
      break;
    case "tide_sovereign":
      addLegs(root, mats.body, 2, 0.08, 0.28, 0.045);
      addMesh(root, GEO.cone(0.26, 0.7, 8), mats.glass, 0, 0.56, 0);
      addMesh(root, GEO.torus(0.22, 0.025), mats.trim, 0, 0.4, 0, Math.PI / 2, 0, 0);
      break;
    case "mother_tree":
      addMesh(root, GEO.cyl(0.12, 0.2, 0.7, 7), mats.body, 0, 0.4, 0);
      addMesh(root, GEO.sphere(0.32, 10), mats.accent, 0, 0.92, 0, 0, 0, 0, 1.2, 0.7, 1.1);
      addMesh(root, GEO.cyl(0.03, 0.05, 0.3, 5), mats.body, -0.18, 0.16, 0.08, 0, 0, 0.6);
      addMesh(root, GEO.cyl(0.03, 0.05, 0.3, 5), mats.body, 0.18, 0.16, 0.08, 0, 0, -0.6);
      break;
    case "lattice_sovereign":
      addLegs(root, mats.body, 2, 0.08, 0.3, 0.04);
      addMesh(root, GEO.cone(0.22, 0.64, 6), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.box(0.4, 0.02, 0.02), mats.trim, 0, 0.7, 0.1);
      addMesh(root, GEO.box(0.02, 0.4, 0.02), mats.trim, 0, 0.7, 0.1);
      break;
    case "duke_cloak":
      addLegs(root, mats.body, 2, 0.07, 0.28, 0.04);
      addMesh(root, GEO.cone(0.28, 0.78, 8), mats.body, 0, 0.56, 0);
      addMesh(root, GEO.box(0.12, 0.12, 0.04), mats.trim, 0, 0.7, 0.16);
      break;
    case "sun_marshal":
      addLegs(root, mats.body, 2, 0.08, 0.32, 0.045);
      addMesh(root, GEO.capsule(0.12, 0.34), mats.body, 0, 0.58, 0);
      addMesh(root, GEO.box(0.3, 0.4, 0.04), mats.accent, 0, 0.54, -0.12);
      break;
    case "frost_queen":
      addLegs(root, mats.body, 2, 0.07, 0.26, 0.04);
      addMesh(root, GEO.cone(0.28, 0.72, 8), mats.glass, 0, 0.54, 0);
      addMesh(root, GEO.cone(0.1, 0.22, 5), mats.accent, 0, 1.02, 0);
      break;
    case "night_matron":
      addLegs(root, mats.body, 2, 0.08, 0.26, 0.045);
      addMesh(root, GEO.cone(0.26, 0.68, 8), mats.body, 0, 0.52, 0);
      addMesh(root, GEO.sphere(0.08, 7), mats.accent, -0.16, 0.4, 0.12);
      addMesh(root, GEO.sphere(0.08, 7), mats.accent, 0.16, 0.4, 0.12);
      addMesh(root, GEO.sphere(0.07, 7), mats.accent, 0, 0.36, 0.16);
      break;
    case "heart_well":
      addLegs(root, mats.body, 2, 0.1, 0.2, 0.06);
      addMesh(root, GEO.cyl(0.22, 0.26, 0.4, 10), mats.glass, 0, 0.44, 0);
      flicker.push(glowOrb(root, mats.glow, 0, 0.46, 0.12, 0.09));
      break;
    case "prism_wright":
      addLegs(root, mats.body, 2, 0.07, 0.3, 0.04);
      addMesh(root, GEO.capsule(0.11, 0.32), mats.body, 0, 0.56, 0);
      addMesh(root, GEO.box(0.04, 0.36, 0.04), mats.glass, -0.14, 0.58, 0.08);
      addMesh(root, GEO.box(0.04, 0.36, 0.04), mats.accent, 0.14, 0.58, 0.08);
      break;
    case "spark_host":
      addLegs(root, mats.body, 2, 0.07, 0.28, 0.04);
      addMesh(root, GEO.cone(0.22, 0.6, 7), mats.body, 0, 0.5, 0);
      flicker.push(glowOrb(root, mats.glow, -0.16, 0.7, 0.08, 0.04));
      flicker.push(glowOrb(root, mats.glow, 0.16, 0.74, 0.06, 0.035));
      flicker.push(glowOrb(root, mats.glow, 0, 0.82, 0.1, 0.045));
      break;
    case "anvil_sovereign":
      addLegs(root, mats.body, 2, 0.14, 0.24, 0.09);
      addMesh(root, GEO.box(0.46, 0.46, 0.32), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.box(0.34, 0.12, 0.22), mats.trim, 0, 0.82, 0);
      break;
    case "horizon_seer":
      addLegs(root, mats.body, 2, 0.07, 0.28, 0.04);
      addMesh(root, GEO.cone(0.22, 0.62, 8), mats.body, 0, 0.5, 0);
      addMesh(root, GEO.torus(0.2, 0.018), mats.trim, 0, 0.78, 0.06, Math.PI / 2.3, 0, 0);
      break;
    case "vein_lord":
      addLegs(root, mats.body, 2, 0.07, 0.3, 0.04);
      addMesh(root, GEO.cone(0.24, 0.7, 7), mats.body, 0, 0.54, 0);
      addMesh(root, GEO.box(0.03, 0.28, 0.02), mats.trim, -0.16, 0.56, 0.1, 0, 0, 0.4);
      addMesh(root, GEO.box(0.03, 0.28, 0.02), mats.trim, 0.16, 0.56, 0.1, 0, 0, -0.4);
      addMesh(root, GEO.box(0.03, 0.28, 0.02), mats.trim, 0, 0.6, 0.16);
      break;
    case "grove_bastion":
      addMesh(root, GEO.cyl(0.16, 0.24, 0.55, 8), mats.body, 0, 0.32, 0);
      addMesh(root, GEO.box(0.4, 0.2, 0.28), mats.accent, 0, 0.66, 0);
      addMesh(root, GEO.cyl(0.08, 0.1, 0.2, 6), mats.body, 0, 0.12, 0.16);
      break;
    case "hex_sovereign":
      addLegs(root, mats.body, 2, 0.07, 0.28, 0.04);
      addMesh(root, GEO.cone(0.22, 0.62, 6), mats.body, 0, 0.52, 0);
      addMesh(root, GEO.cyl(0.16, 0.16, 0.04, 6), mats.trim, 0, 0.9, 0);
      break;
    case "hearth_duelist":
      addLegs(root, mats.body, 2, 0.07, 0.34, 0.04);
      addMesh(root, GEO.capsule(0.1, 0.32), mats.body, 0, 0.58, 0);
      addMesh(root, GEO.box(0.28, 0.4, 0.03), mats.accent, 0, 0.54, -0.12);
      flicker.push(glowOrb(root, mats.glow, 0, 0.56, 0.1, 0.05));
      break;
    case "night_saint":
      addLegs(root, mats.body, 2, 0.07, 0.26, 0.04);
      addMesh(root, GEO.cone(0.24, 0.66, 8), mats.body, 0, 0.52, 0);
      addMesh(root, GEO.torus(0.16, 0.02), mats.glow, 0, 0.96, 0, Math.PI / 2, 0, 0);
      break;
    case "walking_throne":
      addLegs(root, mats.body, 4, 0.18, 0.22, 0.05);
      addMesh(root, GEO.box(0.4, 0.12, 0.36), mats.body, 0, 0.32, 0);
      addMesh(root, GEO.box(0.4, 0.4, 0.08), mats.accent, 0, 0.56, -0.14);
      addMesh(root, GEO.box(0.08, 0.28, 0.28), mats.trim, -0.2, 0.48, 0);
      addMesh(root, GEO.box(0.08, 0.28, 0.28), mats.trim, 0.2, 0.48, 0);
      break;
    case "city_kiln":
      addMesh(root, GEO.box(0.14, 0.32, 0.14), mats.body, -0.18, 0.18, 0.1);
      addMesh(root, GEO.box(0.14, 0.32, 0.14), mats.body, 0.18, 0.18, 0.1);
      addMesh(root, GEO.box(0.14, 0.32, 0.14), mats.body, -0.18, 0.18, -0.12);
      addMesh(root, GEO.box(0.14, 0.32, 0.14), mats.body, 0.18, 0.18, -0.12);
      addMesh(root, GEO.box(0.52, 0.4, 0.4), mats.body, 0, 0.56, 0);
      addMesh(root, GEO.box(0.36, 0.28, 0.3), mats.accent, 0, 0.9, 0);
      addMesh(root, GEO.box(0.22, 0.24, 0.22), mats.trim, 0, 1.16, 0);
      flicker.push(glowOrb(root, mats.glow, 0, 0.56, 0.22, 0.1));
      break;
    case "glass_leviathan":
      addLegs(root, mats.accent, 2, 0.1, 0.26, 0.05);
      addMesh(root, GEO.capsule(0.16, 0.4), mats.glass, 0, 0.6, 0);
      addMesh(root, GEO.cone(0.08, 0.24, 5), mats.glass, -0.12, 1.08, -0.02, 0.3, 0, 0.5);
      addMesh(root, GEO.cone(0.08, 0.24, 5), mats.glass, 0.12, 1.08, -0.02, 0.3, 0, -0.5);
      addMesh(root, GEO.cone(0.07, 0.26, 5), mats.glass, 0, 1.14, -0.06, -0.25, 0, 0);
      break;
    case "umbra_column":
      addLegs(root, mats.body, 2, 0.08, 0.34, 0.045);
      addMesh(root, GEO.cone(0.32, 1.05, 8), mats.body, 0, 0.72, 0);
      addMesh(root, GEO.cone(0.16, 0.22, 7), mats.body, 0, 1.28, -0.02);
      break;
    case "sunwell_oracle":
      addMesh(root, GEO.cone(0.28, 0.78, 8), mats.body, 0, 0.44, 0);
      addMesh(root, GEO.sphere(0.12, 10), mats.accent, 0, 0.92, 0);
      flicker.push(glowOrb(root, mats.glow, 0, 0.7, 0.14, 0.08));
      break;
    case "mite_shell":
      addLegs(root, mats.body, 4, 0.12, 0.12, 0.02);
      addMesh(root, GEO.sphere(0.16, 8), mats.body, 0, 0.18, 0, 0, 0, 0, 1.2, 0.7, 1);
      flicker.push(glowOrb(root, mats.glow, 0, 0.22, 0.1, 0.05));
      break;
    default:
      addLegs(root, mats.body, 2, 0.08, 0.16, 0.05);
      addMesh(root, GEO.box(0.28, 0.28, 0.28), mats.body, 0, 0.36, 0);
      break;
  }
}

function buildHead(root: Group, head: string, mats: FigureMaterials, flicker: Object3D[]): void {
  switch (head) {
    case "flame_crown":
      flicker.push(addMesh(root, GEO.cone(0.08, 0.2, 7), mats.glow, 0, 0.82, 0));
      addMesh(root, GEO.sphere(0.07, 8), mats.accent, 0, 0.68, 0.02);
      break;
    case "chimney_lid":
      addMesh(root, GEO.cyl(0.16, 0.18, 0.08, 10), mats.trim, 0, 0.64, 0);
      addMesh(root, GEO.cyl(0.05, 0.06, 0.14, 8), mats.accent, 0, 0.74, 0);
      break;
    case "glass_crest":
      addMesh(root, GEO.cone(0.05, 0.18, 5), mats.glass, -0.08, 0.68, -0.02, 0.2, 0, 0.4);
      addMesh(root, GEO.cone(0.05, 0.18, 5), mats.glass, 0.08, 0.68, -0.02, 0.2, 0, -0.4);
      addMesh(root, GEO.cone(0.04, 0.16, 5), mats.glass, 0, 0.7, -0.06, -0.4, 0, 0);
      break;
    case "foam_crest":
      addMesh(root, GEO.sphere(0.08, 8), mats.accent, 0, 0.52, 0.1);
      addMesh(root, GEO.cone(0.04, 0.12, 5), mats.glass, 0, 0.62, 0.08);
      break;
    case "leaf_hood":
      addMesh(root, GEO.sphere(0.14, 8), mats.accent, 0, 0.66, 0, 0, 0, 0, 1.15, 0.7, 1);
      addMesh(root, GEO.sphere(0.07, 7), mats.body, 0, 0.64, 0.08);
      break;
    case "moss_brow":
      addMesh(root, GEO.box(0.28, 0.1, 0.16), mats.accent, 0, 0.7, 0.04);
      break;
    case "thread_knot":
      addMesh(root, GEO.sphere(0.08, 8), mats.accent, 0, 0.8, 0);
      addMesh(root, GEO.torus(0.07, 0.015), mats.trim, 0, 0.8, 0);
      break;
    case "page_hood":
      addMesh(root, GEO.box(0.18, 0.12, 0.16), mats.accent, 0, 0.66, 0);
      break;
    case "cutpurse_hood":
      addMesh(root, GEO.cone(0.12, 0.16, 6), mats.body, 0, 0.58, -0.02, 0.3, 0, 0);
      break;
    case "writ_cap":
      addMesh(root, GEO.cyl(0.1, 0.12, 0.08, 6), mats.trim, 0, 0.74, 0);
      break;
    case "sun_visor":
      addMesh(root, GEO.sphere(0.08, 8), mats.accent, 0, 0.78, 0);
      addMesh(root, GEO.box(0.14, 0.04, 0.04), mats.glow, 0, 0.78, 0.08);
      break;
    case "dune_helm":
      addMesh(root, GEO.sphere(0.12, 8), mats.trim, 0, 0.58, 0, 0, 0, 0, 1.1, 0.7, 1);
      break;
    case "frost_jaw":
      addMesh(root, GEO.box(0.2, 0.12, 0.16), mats.accent, 0, 0.7, 0.06);
      addMesh(root, GEO.cone(0.04, 0.1, 4), mats.glass, -0.06, 0.64, 0.14, 1.2, 0, 0);
      addMesh(root, GEO.cone(0.04, 0.1, 4), mats.glass, 0.06, 0.64, 0.14, 1.2, 0, 0);
      break;
    case "rime_hood":
      addMesh(root, GEO.cone(0.13, 0.16, 6), mats.body, 0, 0.74, -0.02);
      break;
    case "seed_skull":
      flicker.push(glowOrb(root, mats.glow, 0, 0.34, 0.1, 0.045));
      break;
    case "spark_mask":
      addMesh(root, GEO.box(0.12, 0.1, 0.06), mats.accent, 0, 0.78, 0.06);
      flicker.push(glowOrb(root, mats.glow, 0, 0.78, 0.1, 0.03));
      break;
    case "hinge_helm":
      addMesh(root, GEO.box(0.16, 0.12, 0.14), mats.trim, 0, 0.74, 0);
      break;
    case "barnacle_helm":
      addMesh(root, GEO.sphere(0.12, 8), mats.accent, 0, 0.74, 0);
      addMesh(root, GEO.sphere(0.04, 6), mats.trim, -0.1, 0.74, 0.08);
      break;
    case "brine_cowl":
      addMesh(root, GEO.cone(0.13, 0.16, 7), mats.body, 0, 0.8, -0.02);
      break;
    case "bark_crown":
      addMesh(root, GEO.cyl(0.12, 0.14, 0.08, 7), mats.accent, 0, 0.74, 0);
      break;
    case "thorn_mask":
      addMesh(root, GEO.sphere(0.08, 7), mats.accent, 0, 0.76, 0.02);
      addMesh(root, GEO.cone(0.03, 0.1, 4), mats.trim, 0, 0.84, 0.04);
      break;
    case "wind_crest":
      addMesh(root, GEO.cone(0.04, 0.18, 4), mats.accent, 0, 0.88, -0.02, -0.3, 0, 0);
      break;
    case "gale_hood":
      addMesh(root, GEO.cone(0.13, 0.16, 7), mats.body, 0, 0.76, 0);
      break;
    case "court_helm":
      addMesh(root, GEO.box(0.16, 0.14, 0.14), mats.trim, 0, 0.7, 0);
      break;
    case "ink_veil":
      addMesh(root, GEO.box(0.16, 0.18, 0.02), mats.accent, 0, 0.78, 0.08);
      break;
    case "sun_knot":
      addMesh(root, GEO.sphere(0.08, 8), mats.accent, 0, 0.78, 0);
      flicker.push(glowOrb(root, mats.glow, 0, 0.78, 0.08, 0.03));
      break;
    case "heat_mask":
      addMesh(root, GEO.box(0.12, 0.08, 0.04), mats.glass, 0, 0.78, 0.08);
      break;
    case "rime_visor":
      addMesh(root, GEO.box(0.18, 0.08, 0.06), mats.accent, 0, 0.72, 0.1);
      break;
    case "quill_crest":
      addMesh(root, GEO.cone(0.03, 0.2, 4), mats.accent, 0.04, 0.86, -0.02, -0.4, 0, 0.2);
      break;
    case "orchard_mask":
      addMesh(root, GEO.sphere(0.08, 8), mats.accent, 0, 0.76, 0.02);
      break;
    case "dusk_husk":
      addMesh(root, GEO.torus(0.1, 0.03, Math.PI), mats.accent, 0, 0.44, 0, Math.PI / 2, 0, 0);
      break;
    case "hymn_pipes":
      addMesh(root, GEO.sphere(0.08, 8), mats.accent, 0, 0.62, 0.04);
      break;
    case "well_dome":
      addMesh(root, GEO.sphere(0.12, 10), mats.glass, 0, 0.66, 0, 0, 0, 0, 1, 0.6, 1);
      break;
    case "ember_cowl":
      addMesh(root, GEO.cone(0.13, 0.16, 7), mats.body, 0, 0.78, -0.02);
      flicker.push(glowOrb(root, mats.glow, 0, 0.74, 0.08, 0.035));
      break;
    case "forge_brow":
      addMesh(root, GEO.box(0.22, 0.1, 0.14), mats.trim, 0, 0.74, 0.02);
      break;
    case "coral_helm":
      addMesh(root, GEO.sphere(0.11, 8), mats.accent, 0, 0.72, 0);
      addMesh(root, GEO.cone(0.04, 0.12, 5), mats.accent, 0.08, 0.82, 0);
      break;
    case "leaf_crest":
      addMesh(root, GEO.sphere(0.08, 7), mats.accent, 0, 0.8, 0);
      break;
    case "heart_root":
      addMesh(root, GEO.sphere(0.1, 8), mats.accent, 0, 0.82, 0);
      break;
    case "loom_helm":
      addMesh(root, GEO.box(0.14, 0.12, 0.12), mats.trim, 0, 0.82, 0);
      break;
    case "mist_hood":
      addMesh(root, GEO.sphere(0.1, 8), mats.accent, 0, 0.76, 0, 0, 0, 0, 1.2, 0.7, 1);
      break;
    case "writ_helm":
      addMesh(root, GEO.box(0.16, 0.12, 0.12), mats.trim, 0, 0.8, 0);
      break;
    case "ink_mask":
      addMesh(root, GEO.box(0.14, 0.1, 0.04), mats.accent, 0, 0.78, 0.08);
      break;
    case "sun_dish":
      addMesh(root, GEO.cyl(0.18, 0.18, 0.04, 16), mats.trim, 0, 0.92, 0.08, Math.PI / 2.2, 0, 0);
      flicker.push(glowOrb(root, mats.glow, 0, 0.92, 0.12, 0.04));
      break;
    case "haze_cowl":
      addMesh(root, GEO.sphere(0.1, 8), mats.glass, 0, 0.76, 0);
      break;
    case "frost_brow":
      addMesh(root, GEO.box(0.2, 0.1, 0.12), mats.accent, 0, 0.74, 0.04);
      break;
    case "north_crest":
      addMesh(root, GEO.cone(0.04, 0.16, 4), mats.accent, 0, 0.86, 0);
      break;
    case "thorn_cowl":
      addMesh(root, GEO.cone(0.13, 0.16, 6), mats.body, 0, 0.76, 0);
      break;
    case "moon_veil":
      addMesh(root, GEO.sphere(0.09, 8), mats.accent, 0, 0.76, 0);
      break;
    case "glass_mask":
      addMesh(root, GEO.box(0.12, 0.1, 0.03), mats.glass, 0, 0.78, 0.08);
      break;
    case "spark_hood":
      addMesh(root, GEO.cone(0.13, 0.16, 7), mats.body, 0, 0.76, -0.02);
      flicker.push(glowOrb(root, mats.glow, 0, 0.74, 0.08, 0.04));
      break;
    case "vault_brow":
      addMesh(root, GEO.box(0.28, 0.12, 0.16), mats.trim, 0, 0.98, 0.02);
      break;
    case "riposte_mask":
      addMesh(root, GEO.box(0.12, 0.1, 0.04), mats.accent, 0, 0.8, 0.08);
      break;
    case "glass_tiara":
      addMesh(root, GEO.cone(0.04, 0.12, 5), mats.glass, -0.06, 0.86, 0);
      addMesh(root, GEO.cone(0.05, 0.16, 5), mats.glass, 0, 0.9, 0);
      addMesh(root, GEO.cone(0.04, 0.12, 5), mats.glass, 0.06, 0.86, 0);
      break;
    case "deep_helm":
      addMesh(root, GEO.sphere(0.12, 8), mats.accent, 0, 0.72, 0);
      break;
    case "briar_hood":
      addMesh(root, GEO.cone(0.13, 0.16, 6), mats.body, 0, 0.78, 0);
      break;
    case "petal_crown":
      addMesh(root, GEO.sphere(0.09, 8), mats.accent, 0, 0.8, 0);
      break;
    case "tower_crest":
      addMesh(root, GEO.box(0.08, 0.16, 0.08), mats.trim, 0, 0.92, 0);
      break;
    case "page_crown":
      addMesh(root, GEO.box(0.16, 0.08, 0.12), mats.accent, 0, 0.76, 0);
      break;
    case "court_crown":
      addMesh(root, GEO.cone(0.05, 0.12, 5), mats.trim, -0.07, 0.9, 0);
      addMesh(root, GEO.cone(0.06, 0.16, 5), mats.trim, 0, 0.94, 0);
      addMesh(root, GEO.cone(0.05, 0.12, 5), mats.trim, 0.07, 0.9, 0);
      break;
    case "duke_crown":
      addMesh(root, GEO.cyl(0.12, 0.14, 0.08, 8), mats.trim, 0, 0.96, 0);
      addMesh(root, GEO.cone(0.04, 0.18, 4), mats.accent, 0, 1.08, 0);
      addMesh(root, GEO.box(0.22, 0.04, 0.04), mats.trim, 0, 0.94, 0.1);
      break;
    case "vein_crown":
      addMesh(root, GEO.cone(0.035, 0.2, 4), mats.accent, -0.08, 0.92, 0.02, 0, 0, 0.35);
      addMesh(root, GEO.cone(0.035, 0.26, 4), mats.trim, 0, 0.98, 0);
      addMesh(root, GEO.cone(0.035, 0.2, 4), mats.accent, 0.08, 0.92, 0.02, 0, 0, -0.35);
      flicker.push(glowOrb(root, mats.glow, 0, 0.86, 0.08, 0.03));
      break;
    case "swap_mask":
      addMesh(root, GEO.box(0.14, 0.1, 0.04), mats.accent, 0, 0.8, 0.08);
      break;
    case "dial_face":
      addMesh(root, GEO.cyl(0.12, 0.12, 0.04, 12), mats.trim, 0, 0.7, 0.1, Math.PI / 2, 0, 0);
      break;
    case "glass_visor":
      addMesh(root, GEO.box(0.14, 0.06, 0.04), mats.glass, 0, 0.78, 0.08);
      break;
    case "rime_crown":
      addMesh(root, GEO.cone(0.05, 0.14, 5), mats.accent, 0, 0.86, 0);
      break;
    case "still_halo":
      addMesh(root, GEO.torus(0.14, 0.015), mats.glow, 0, 0.88, 0, Math.PI / 2, 0, 0);
      break;
    case "night_crown":
      addMesh(root, GEO.sphere(0.1, 8), mats.accent, 0, 0.78, 0);
      break;
    case "petal_mask":
      addMesh(root, GEO.sphere(0.1, 8), mats.accent, 0, 0.88, 0.02, 0, 0, 0, 1.1, 0.5, 1);
      break;
    case "split_hood":
      addMesh(root, GEO.cone(0.12, 0.16, 5), mats.body, 0, 0.76, 0);
      break;
    case "glass_cowl":
      addMesh(root, GEO.sphere(0.1, 8), mats.glass, 0, 0.76, 0);
      break;
    case "cloud_helm":
      addMesh(root, GEO.sphere(0.12, 8), mats.accent, 0, 0.68, 0, 0, 0, 0, 1.2, 0.6, 1);
      break;
    case "kindle_husk":
      flicker.push(glowOrb(root, mats.glow, 0, 0.46, 0.1, 0.04));
      break;
    case "noon_helm":
      addMesh(root, GEO.box(0.16, 0.12, 0.12), mats.trim, 0, 0.74, 0);
      flicker.push(glowOrb(root, mats.glow, 0, 0.74, 0.08, 0.035));
      break;
    case "furnace_crown":
      addMesh(root, GEO.cone(0.08, 0.16, 5), mats.trim, -0.1, 1.14, 0);
      addMesh(root, GEO.cone(0.1, 0.2, 5), mats.trim, 0, 1.18, 0);
      addMesh(root, GEO.cone(0.08, 0.16, 5), mats.trim, 0.1, 1.14, 0);
      break;
    case "undertow_crown":
      addMesh(root, GEO.torus(0.12, 0.02), mats.trim, 0, 0.98, 0, Math.PI / 2, 0, 0);
      break;
    case "canopy_crown":
      addMesh(root, GEO.sphere(0.12, 8), mats.accent, 0, 1.16, 0);
      break;
    case "loom_crown":
      addMesh(root, GEO.box(0.16, 0.08, 0.16), mats.trim, 0, 0.92, 0);
      break;
    case "zenith_helm":
      addMesh(root, GEO.cone(0.08, 0.16, 6), mats.trim, 0, 0.9, 0);
      break;
    case "winter_crown":
      addMesh(root, GEO.cone(0.05, 0.14, 5), mats.accent, -0.08, 1.08, 0);
      addMesh(root, GEO.cone(0.06, 0.18, 5), mats.accent, 0, 1.12, 0);
      addMesh(root, GEO.cone(0.05, 0.14, 5), mats.accent, 0.08, 1.08, 0);
      break;
    case "orchard_crown":
      addMesh(root, GEO.sphere(0.1, 8), mats.accent, 0, 0.94, 0);
      break;
    case "well_crown":
      addMesh(root, GEO.torus(0.12, 0.02), mats.trim, 0, 0.74, 0, Math.PI / 2, 0, 0);
      break;
    case "spectrum_crown":
      addMesh(root, GEO.cone(0.04, 0.12, 4), mats.glass, -0.06, 0.9, 0);
      addMesh(root, GEO.cone(0.04, 0.14, 4), mats.accent, 0, 0.94, 0);
      addMesh(root, GEO.cone(0.04, 0.12, 4), mats.glow, 0.06, 0.9, 0);
      break;
    case "kindle_crown":
      flicker.push(glowOrb(root, mats.glow, 0, 0.9, 0, 0.07));
      break;
    case "anvil_crown":
      addMesh(root, GEO.box(0.2, 0.08, 0.14), mats.trim, 0, 0.9, 0);
      break;
    case "horizon_crown":
      addMesh(root, GEO.torus(0.14, 0.015), mats.trim, 0, 0.9, 0, Math.PI / 2.4, 0, 0);
      break;
    case "bastion_crown":
      addMesh(root, GEO.box(0.22, 0.1, 0.16), mats.trim, 0, 0.82, 0);
      break;
    case "verdict_crown":
      addMesh(root, GEO.cyl(0.12, 0.12, 0.06, 6), mats.trim, 0, 0.92, 0);
      break;
    case "duel_crown":
      addMesh(root, GEO.cone(0.06, 0.12, 5), mats.trim, 0, 0.88, 0);
      break;
    case "vigil_crown":
      addMesh(root, GEO.sphere(0.09, 8), mats.accent, 0, 0.92, 0);
      break;
    case "throne_crown":
      addMesh(root, GEO.cone(0.06, 0.14, 5), mats.trim, 0, 0.86, -0.1);
      break;
    case "bell_tower":
      addMesh(root, GEO.cyl(0.08, 0.1, 0.22, 8), mats.trim, 0, 1.38, 0);
      addMesh(root, GEO.cone(0.12, 0.1, 8), mats.trim, 0, 1.54, 0);
      flicker.push(glowOrb(root, mats.glow, 0, 1.36, 0.06, 0.05));
      break;
    case "harbor_crown":
      addMesh(root, GEO.sphere(0.11, 10), mats.glass, 0, 0.94, 0.02);
      addMesh(root, GEO.cone(0.04, 0.12, 5), mats.trim, 0, 1.08, 0);
      break;
    case "judgment_hood":
      addMesh(root, GEO.sphere(0.1, 8), mats.accent, 0, 1.18, 0.02);
      flicker.push(glowOrb(root, mats.glow, 0, 1.18, 0.1, 0.03));
      break;
    case "glass_halo":
      addMesh(root, GEO.torus(0.22, 0.02), mats.trim, 0, 1.12, 0, Math.PI / 2.3, 0, 0);
      addMesh(root, GEO.torus(0.16, 0.015), mats.glow, 0, 1.12, 0, Math.PI / 2.1, 0.3, 0);
      break;
    case "ember_dot":
      flicker.push(glowOrb(root, mats.glow, 0, 0.24, 0.12, 0.04));
      break;
    case "token_nub":
      addMesh(root, GEO.sphere(0.06, 6), mats.trim, 0, 0.54, 0);
      break;
    default:
      addMesh(root, GEO.sphere(0.08, 7), mats.accent, 0, 0.78, 0);
      break;
  }
}

function buildHeld(root: Group, held: string, mats: FigureMaterials, flicker: Object3D[]): void {
  if (held === "none") {
    return;
  }
  switch (held) {
    case "spark_staff":
      addMesh(root, GEO.cyl(0.018, 0.02, 0.95, 6), mats.trim, 0.18, 0.52, 0.04, 0, 0, -0.1);
      flicker.push(glowOrb(root, mats.glow, 0.22, 1.02, 0.04, 0.055));
      break;
    case "tide_blade":
      addMesh(root, GEO.box(0.04, 0.42, 0.02), mats.glass, 0.18, 0.46, 0.08, 0, 0, -0.4);
      break;
    case "sap_vial":
      flicker.push(addMesh(root, GEO.sphere(0.06, 7), mats.glass, 0.16, 0.4, 0.1));
      break;
    case "cross_needles":
      addMesh(root, GEO.box(0.02, 0.36, 0.02), mats.trim, 0.16, 0.52, 0.06, 0, 0, 0.6);
      addMesh(root, GEO.box(0.02, 0.36, 0.02), mats.trim, 0.16, 0.52, 0.06, 0, 0, -0.6);
      break;
    case "scroll_burst":
      addMesh(root, GEO.box(0.18, 0.22, 0.02), mats.accent, 0.16, 0.5, 0.1, 0.2, 0.4, 0);
      break;
    case "coin_dagger":
      addMesh(root, GEO.box(0.03, 0.28, 0.015), mats.trim, 0.16, 0.4, 0.1, 0, 0, -0.5);
      addMesh(root, GEO.cyl(0.04, 0.04, 0.02, 8), mats.accent, 0.16, 0.28, 0.1);
      break;
    case "brand_seal":
      addMesh(root, GEO.cyl(0.06, 0.06, 0.04, 8), mats.trim, 0.16, 0.46, 0.1, Math.PI / 2, 0, 0);
      break;
    case "glare_bow":
      addMesh(root, GEO.torus(0.2, 0.015, Math.PI), mats.trim, 0.2, 0.58, 0.02, 0, 0.3, Math.PI / 2);
      flicker.push(glowOrb(root, mats.glow, 0.2, 0.58, 0.08, 0.03));
      break;
    case "sand_shield":
      addMesh(root, GEO.box(0.08, 0.34, 0.26), mats.accent, -0.26, 0.46, 0.04);
      break;
    case "cold_scroll":
      addMesh(root, GEO.cyl(0.04, 0.04, 0.22, 8), mats.accent, 0.16, 0.48, 0.1, 0, 0, Math.PI / 2);
      break;
    case "moon_pod":
      flicker.push(addMesh(root, GEO.sphere(0.07, 7), mats.glass, 0.14, 0.28, 0.1));
      break;
    case "ember_blades":
      addMesh(root, GEO.box(0.03, 0.34, 0.015), mats.glow, -0.16, 0.48, 0.08, 0, 0, 0.4);
      addMesh(root, GEO.box(0.03, 0.34, 0.015), mats.glow, 0.16, 0.48, 0.08, 0, 0, -0.4);
      break;
    case "twin_latches":
      addMesh(root, GEO.torus(0.07, 0.018, Math.PI), mats.trim, -0.18, 0.5, 0.08, 0.4, 0, 0);
      addMesh(root, GEO.torus(0.07, 0.018, Math.PI), mats.trim, 0.18, 0.5, 0.08, 0.4, 0, 0);
      break;
    case "harbor_hook":
      addMesh(root, GEO.torus(0.12, 0.025, Math.PI), mats.trim, 0.24, 0.56, 0.06, 0.3, 0, 0);
      addMesh(root, GEO.cyl(0.02, 0.02, 0.4, 6), mats.trim, 0.2, 0.4, 0.04);
      break;
    case "salt_staff":
      addMesh(root, GEO.cyl(0.018, 0.02, 0.9, 6), mats.trim, 0.18, 0.5, 0.04);
      addMesh(root, GEO.sphere(0.05, 6), mats.glass, 0.18, 0.98, 0.04);
      break;
    case "bark_staff":
      addMesh(root, GEO.cyl(0.025, 0.03, 0.88, 6), mats.body, 0.18, 0.5, 0.04);
      addMesh(root, GEO.sphere(0.06, 6), mats.accent, 0.18, 0.96, 0.04);
      break;
    case "briar_trail":
      addMesh(root, GEO.cyl(0.02, 0.02, 0.5, 5), mats.accent, 0.16, 0.4, 0.06, 0, 0, -0.5);
      break;
    case "through_bow":
      addMesh(root, GEO.torus(0.24, 0.016, Math.PI), mats.trim, 0.2, 0.62, 0, 0, 0.2, Math.PI / 2);
      break;
    case "wind_fan":
      addMesh(root, GEO.cone(0.12, 0.04, 6), mats.accent, 0.18, 0.56, 0.08, Math.PI / 2, 0, 0);
      break;
    case "well_circle":
      addMesh(root, GEO.torus(0.14, 0.02), mats.trim, 0, 0.5, 0.16, Math.PI / 2, 0, 0);
      break;
    case "hush_quill":
      addMesh(root, GEO.cone(0.02, 0.28, 4), mats.accent, 0.16, 0.56, 0.08, 0, 0, -0.6);
      break;
    case "warm_needle":
      addMesh(root, GEO.cyl(0.012, 0.012, 0.4, 5), mats.trim, 0.16, 0.52, 0.08, 0, 0, -0.3);
      flicker.push(glowOrb(root, mats.glow, 0.16, 0.74, 0.08, 0.03));
      break;
    case "mirage_blade":
      addMesh(root, GEO.box(0.03, 0.4, 0.015), mats.glass, 0.18, 0.5, 0.08, 0, 0, -0.35);
      break;
    case "ice_ward":
      addMesh(root, GEO.box(0.08, 0.38, 0.28), mats.accent, -0.28, 0.48, 0.04);
      break;
    case "hail_bow":
      addMesh(root, GEO.torus(0.22, 0.016, Math.PI), mats.accent, 0.2, 0.6, 0.02, 0, 0.3, Math.PI / 2);
      break;
    case "sap_knife":
      addMesh(root, GEO.box(0.03, 0.3, 0.015), mats.accent, 0.16, 0.46, 0.08, 0, 0, -0.4);
      break;
    case "twin_pods":
      addMesh(root, GEO.sphere(0.06, 7), mats.glass, -0.14, 0.28, 0.1);
      addMesh(root, GEO.sphere(0.06, 7), mats.glass, 0.14, 0.28, 0.1);
      break;
    case "choir_pipes":
      addMesh(root, GEO.cyl(0.03, 0.03, 0.28, 6), mats.trim, 0.16, 0.5, 0.08);
      break;
    case "pair_ward":
      addMesh(root, GEO.sphere(0.08, 8), mats.glass, -0.16, 0.46, 0.1);
      addMesh(root, GEO.sphere(0.08, 8), mats.glass, 0.16, 0.46, 0.1);
      break;
    case "hanging_censer":
      addMesh(root, GEO.cyl(0.012, 0.012, 0.28, 5), mats.trim, 0.18, 0.68, 0.08);
      flicker.push(addMesh(root, GEO.sphere(0.07, 7), mats.glow, 0.18, 0.5, 0.1));
      break;
    case "ground_anvil":
      addMesh(root, GEO.box(0.2, 0.08, 0.12), mats.trim, 0.2, 0.28, 0.1);
      addMesh(root, GEO.box(0.1, 0.1, 0.1), mats.body, 0.2, 0.36, 0.1);
      break;
    case "salt_tether":
      addMesh(root, GEO.torus(0.1, 0.015), mats.trim, 0.18, 0.5, 0.08);
      break;
    case "needle_bow":
      addMesh(root, GEO.torus(0.2, 0.014, Math.PI), mats.accent, 0.2, 0.6, 0, 0, 0.25, Math.PI / 2);
      break;
    case "shuttle_blade":
      addMesh(root, GEO.box(0.05, 0.5, 0.02), mats.trim, 0.2, 0.56, 0.06, 0, 0, -0.25);
      break;
    case "lift_veil":
      addMesh(root, GEO.box(0.24, 0.2, 0.015), mats.accent, 0.14, 0.56, 0.1, 0.2, 0.2, 0);
      break;
    case "court_gavel":
      addMesh(root, GEO.cyl(0.02, 0.02, 0.4, 6), mats.trim, 0.18, 0.52, 0.06);
      addMesh(root, GEO.box(0.16, 0.08, 0.08), mats.accent, 0.18, 0.74, 0.06);
      break;
    case "armor_ledger":
      addMesh(root, GEO.box(0.16, 0.22, 0.04), mats.accent, 0.16, 0.5, 0.1);
      break;
    case "far_lens":
      addMesh(root, GEO.cyl(0.1, 0.1, 0.04, 12), mats.glass, 0.18, 0.7, 0.1, Math.PI / 2, 0, 0);
      break;
    case "false_body":
      addMesh(root, GEO.capsule(0.06, 0.2), mats.glass, 0.2, 0.4, -0.08);
      break;
    case "late_frost":
      flicker.push(addMesh(root, GEO.sphere(0.07, 7), mats.glow, 0.16, 0.4, 0.12));
      break;
    case "ice_line":
      addMesh(root, GEO.box(0.03, 0.5, 0.02), mats.accent, 0.18, 0.52, 0.06, 0, 0, -0.15);
      break;
    case "briar_staff":
      addMesh(root, GEO.cyl(0.02, 0.025, 0.86, 5), mats.accent, 0.18, 0.5, 0.04);
      break;
    case "share_lace":
      addMesh(root, GEO.torus(0.1, 0.012), mats.trim, 0.16, 0.5, 0.08, 0.5, 0, 0);
      break;
    case "glass_foil":
      addMesh(root, GEO.box(0.025, 0.46, 0.012), mats.glass, 0.18, 0.54, 0.08, 0, 0, -0.2);
      break;
    case "caged_spark":
      addMesh(root, GEO.cyl(0.1, 0.1, 0.18, 8), mats.trim, 0.16, 0.48, 0.1);
      flicker.push(glowOrb(root, mats.glow, 0.16, 0.48, 0.1, 0.05));
      break;
    case "door_ward":
      addMesh(root, GEO.box(0.1, 0.4, 0.3), mats.trim, -0.3, 0.52, 0.04);
      break;
    case "heat_saber":
      addMesh(root, GEO.box(0.03, 0.44, 0.015), mats.glow, 0.18, 0.54, 0.06, 0, 0, -0.25);
      break;
    case "tide_volley":
      addMesh(root, GEO.torus(0.26, 0.016, Math.PI), mats.glass, 0.22, 0.64, 0, 0, 0.2, Math.PI / 2);
      break;
    case "pressure_maul":
      addMesh(root, GEO.cyl(0.025, 0.025, 0.4, 6), mats.trim, 0.2, 0.46, 0.06);
      addMesh(root, GEO.sphere(0.08, 7), mats.glass, 0.2, 0.68, 0.06);
      break;
    case "sung_briar":
      addMesh(root, GEO.torus(0.12, 0.02, Math.PI), mats.accent, 0.16, 0.56, 0.08, 0.4, 0, 0);
      break;
    case "bloom_well":
      flicker.push(addMesh(root, GEO.sphere(0.08, 8), mats.glow, 0.16, 0.42, 0.12));
      break;
    case "sky_lance":
      addMesh(root, GEO.cyl(0.015, 0.02, 0.7, 6), mats.trim, 0.18, 0.7, 0.04, 0, 0, -0.15);
      break;
    case "sheet_lightning":
      addMesh(root, GEO.box(0.16, 0.24, 0.02), mats.accent, 0.16, 0.56, 0.1, 0.1, 0.3, 0);
      flicker.push(glowOrb(root, mats.glow, 0.16, 0.68, 0.1, 0.035));
      break;
    case "crush_gavel":
      addMesh(root, GEO.cyl(0.025, 0.025, 0.42, 6), mats.trim, 0.2, 0.52, 0.06);
      addMesh(root, GEO.box(0.2, 0.1, 0.1), mats.accent, 0.2, 0.76, 0.06);
      break;
    case "mask_blade":
      addMesh(root, GEO.box(0.03, 0.32, 0.015), mats.trim, 0.16, 0.48, 0.08, 0, 0, -0.4);
      break;
    case "gnomon_spear":
      addMesh(root, GEO.cyl(0.015, 0.02, 0.8, 6), mats.trim, 0.18, 0.58, 0.04, 0, 0, -0.1);
      break;
    case "shard_fan":
      addMesh(root, GEO.cone(0.04, 0.18, 4), mats.glass, 0.16, 0.58, 0.06, 0, 0, -0.5);
      addMesh(root, GEO.cone(0.04, 0.18, 4), mats.glass, 0.2, 0.56, 0.04, 0, 0, -0.2);
      addMesh(root, GEO.cone(0.04, 0.18, 4), mats.glass, 0.14, 0.54, 0.08, 0, 0, -0.8);
      break;
    case "rime_wall":
      addMesh(root, GEO.box(0.08, 0.42, 0.32), mats.accent, -0.3, 0.5, 0.04);
      break;
    case "omen_staff":
      addMesh(root, GEO.cyl(0.018, 0.02, 0.9, 6), mats.trim, 0.18, 0.52, 0.04);
      addMesh(root, GEO.torus(0.06, 0.012), mats.glow, 0.18, 1.0, 0.04);
      break;
    case "fruit_bombs":
      addMesh(root, GEO.sphere(0.07, 7), mats.accent, 0.16, 0.4, 0.12);
      addMesh(root, GEO.sphere(0.06, 7), mats.accent, 0.2, 0.5, 0.1);
      break;
    case "petal_knife":
      addMesh(root, GEO.box(0.025, 0.34, 0.012), mats.accent, 0.14, 0.5, 0.08, 0, 0, -0.35);
      break;
    case "split_heat":
      addMesh(root, GEO.sphere(0.05, 7), mats.glow, 0.14, 0.56, 0.1);
      addMesh(root, GEO.sphere(0.05, 7), mats.glass, 0.2, 0.5, 0.08);
      break;
    case "refract_shield":
      addMesh(root, GEO.cyl(0.12, 0.12, 0.03, 8), mats.glass, -0.2, 0.52, 0.08, 0, 0, Math.PI / 2);
      break;
    case "updraft_ward":
      addMesh(root, GEO.torus(0.12, 0.018), mats.accent, 0, 0.56, 0.14, Math.PI / 2, 0, 0);
      break;
    case "grove_guardian":
      addMesh(root, GEO.cyl(0.06, 0.08, 0.2, 6), mats.accent, 0.16, 0.28, 0.1);
      break;
    case "noon_shield":
      addMesh(root, GEO.cyl(0.16, 0.16, 0.04, 12), mats.trim, -0.24, 0.5, 0.08, 0, 0, Math.PI / 2);
      break;
    case "hearth_quake":
      addMesh(root, GEO.box(0.16, 0.1, 0.16), mats.trim, 0.22, 0.4, 0.12);
      break;
    case "undertow_script":
      addMesh(root, GEO.box(0.18, 0.24, 0.02), mats.accent, 0.16, 0.56, 0.1, 0.2, 0.3, 0);
      break;
    case "choir_bloom":
      flicker.push(addMesh(root, GEO.sphere(0.08, 8), mats.glow, 0.16, 0.7, 0.1));
      break;
    case "loom_lattice":
      addMesh(root, GEO.box(0.3, 0.02, 0.02), mats.trim, 0.1, 0.7, 0.12);
      addMesh(root, GEO.box(0.02, 0.3, 0.02), mats.trim, 0.1, 0.7, 0.12);
      break;
    case "court_lock":
      addMesh(root, GEO.torus(0.1, 0.02), mats.trim, 0.16, 0.56, 0.1);
      break;
    case "zenith_bow":
      addMesh(root, GEO.torus(0.28, 0.018, Math.PI), mats.trim, 0.22, 0.68, 0, 0, 0.15, Math.PI / 2);
      break;
    case "winter_edict":
      addMesh(root, GEO.box(0.16, 0.22, 0.02), mats.accent, 0.16, 0.58, 0.1);
      break;
    case "orchard_wake":
      addMesh(root, GEO.sphere(0.07, 7), mats.accent, 0.16, 0.4, 0.12);
      break;
    case "deep_well":
      flicker.push(addMesh(root, GEO.sphere(0.08, 8), mats.glow, 0, 0.5, 0.16));
      break;
    case "spectrum_cut":
      addMesh(root, GEO.box(0.03, 0.4, 0.015), mats.glass, 0.16, 0.56, 0.08, 0, 0, -0.2);
      addMesh(root, GEO.box(0.03, 0.4, 0.015), mats.accent, 0.2, 0.54, 0.06, 0, 0, -0.35);
      break;
    case "spark_host":
      flicker.push(glowOrb(root, mats.glow, 0.18, 0.7, 0.08, 0.04));
      break;
    case "crown_anvil":
      addMesh(root, GEO.box(0.22, 0.1, 0.14), mats.trim, 0.18, 0.7, 0.08);
      break;
    case "horizon_brand":
      addMesh(root, GEO.cyl(0.08, 0.08, 0.03, 10), mats.glow, 0.16, 0.7, 0.1, Math.PI / 2, 0, 0);
      break;
    case "triple_knives":
      addMesh(root, GEO.box(0.025, 0.3, 0.012), mats.trim, 0.16, 0.52, 0.08, 0, 0, -0.3);
      break;
    case "grove_bastion":
      addMesh(root, GEO.box(0.12, 0.36, 0.28), mats.accent, -0.28, 0.5, 0.04);
      break;
    case "verdict_nova":
      flicker.push(glowOrb(root, mats.glow, 0.16, 0.6, 0.1, 0.06));
      break;
    case "hearth_blades":
      addMesh(root, GEO.box(0.03, 0.4, 0.015), mats.glow, -0.16, 0.54, 0.08, 0, 0, 0.3);
      addMesh(root, GEO.box(0.03, 0.4, 0.015), mats.glow, 0.16, 0.54, 0.08, 0, 0, -0.3);
      break;
    case "night_vigil":
      addMesh(root, GEO.cyl(0.02, 0.02, 0.7, 6), mats.trim, 0.16, 0.56, 0.04);
      flicker.push(glowOrb(root, mats.glow, 0.16, 0.94, 0.04, 0.05));
      break;
    case "throne_claim":
      addMesh(root, GEO.box(0.12, 0.08, 0.12), mats.trim, 0.2, 0.4, 0.1);
      break;
    case "current_bow":
      addMesh(root, GEO.torus(0.32, 0.02, Math.PI), mats.trim, 0.24, 0.72, 0, 0, 0.15, Math.PI / 2);
      break;
    case "edict_staff":
      addMesh(root, GEO.cyl(0.02, 0.025, 1.2, 6), mats.trim, 0.22, 0.66, 0.04);
      addMesh(root, GEO.torus(0.08, 0.015), mats.accent, 0.22, 1.28, 0.04);
      break;
    case "well_light":
      addMesh(root, GEO.cyl(0.02, 0.02, 0.7, 6), mats.trim, 0.16, 0.56, 0.06);
      flicker.push(glowOrb(root, mats.glow, 0.16, 0.94, 0.06, 0.07));
      break;
    case "furnace_poker":
      addMesh(root, GEO.cyl(0.016, 0.016, 0.42, 6), mats.trim, 0.22, 0.36, 0.14, 0.2, 0, -0.7);
      addMesh(root, GEO.box(0.08, 0.04, 0.04), mats.accent, 0.34, 0.24, 0.18);
      break;
    case "hopper_spurs":
      addMesh(root, GEO.cone(0.03, 0.16, 4), mats.glass, -0.2, 0.28, 0.08, 0.4, 0, 0.8);
      addMesh(root, GEO.cone(0.03, 0.16, 4), mats.glass, 0.2, 0.28, 0.08, 0.4, 0, -0.8);
      break;
    case "bark_mallet":
      addMesh(root, GEO.cyl(0.02, 0.025, 0.36, 6), mats.body, 0.22, 0.4, 0.08);
      addMesh(root, GEO.box(0.16, 0.1, 0.1), mats.accent, 0.22, 0.6, 0.08);
      break;
    case "rime_claws":
      addMesh(root, GEO.cone(0.025, 0.14, 4), mats.accent, -0.18, 0.42, 0.1, 0.6, 0, 0.5);
      addMesh(root, GEO.cone(0.025, 0.14, 4), mats.accent, 0.18, 0.42, 0.1, 0.6, 0, -0.5);
      addMesh(root, GEO.cone(0.02, 0.12, 4), mats.trim, 0.14, 0.38, 0.16, 0.8, 0, -0.2);
      break;
    case "root_gatebar":
      addMesh(root, GEO.box(0.42, 0.05, 0.05), mats.accent, 0, 0.48, 0.18);
      addMesh(root, GEO.cyl(0.03, 0.035, 0.28, 6), mats.body, -0.2, 0.4, 0.18);
      addMesh(root, GEO.cyl(0.03, 0.035, 0.28, 6), mats.body, 0.2, 0.4, 0.18);
      break;
    case "city_bell_clapper":
      addMesh(root, GEO.cyl(0.02, 0.02, 0.36, 6), mats.trim, 0.2, 0.92, 0.08);
      addMesh(root, GEO.sphere(0.06, 7), mats.accent, 0.2, 0.72, 0.08);
      break;
    default:
      flicker.push(glowOrb(root, mats.glow, 0.14, 0.56, 0.1, 0.035));
      break;
  }
}

function buildExtra(root: Group, extra: string, mats: FigureMaterials, flicker: Object3D[]): void {
  switch (extra) {
    case "wick_sparks":
    case "ash_sparks":
      flicker.push(glowOrb(root, mats.glow, -0.12, 0.7, 0.06, 0.03));
      flicker.push(glowOrb(root, mats.glow, 0.1, 0.74, -0.04, 0.025));
      break;
    case "furnace_mouth":
      flicker.push(glowOrb(root, mats.glow, 0, 0.38, 0.28, 0.05));
      break;
    case "rivets":
      addMesh(root, GEO.sphere(0.025, 6), mats.trim, -0.16, 0.48, 0.18);
      addMesh(root, GEO.sphere(0.025, 6), mats.trim, 0.16, 0.48, 0.18);
      addMesh(root, GEO.sphere(0.025, 6), mats.trim, -0.16, 0.32, 0.18);
      addMesh(root, GEO.sphere(0.025, 6), mats.trim, 0.16, 0.32, 0.18);
      break;
    case "inner_core":
      flicker.push(glowOrb(root, mats.glow, 0, 0.44, 0.06, 0.07));
      break;
    case "glass_fins":
      addMesh(root, GEO.cone(0.04, 0.16, 4), mats.glass, -0.16, 0.5, 0, 0, 0, 0.8);
      addMesh(root, GEO.cone(0.04, 0.16, 4), mats.glass, 0.16, 0.5, 0, 0, 0, -0.8);
      break;
    case "unfinished_mark":
      addMesh(root, GEO.box(0.2, 0.04, 0.04), mats.glow, 0, 0.56, 0.16);
      break;
    default:
      buildNamedExtra(root, extra, mats, flicker);
      break;
  }
}

function extraSeed(name: string): number {
  let hash = 2166136261;
  for (let i = 0; i < name.length; i += 1) {
    hash ^= name.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function buildNamedExtra(root: Group, extra: string, mats: FigureMaterials, flicker: Object3D[]): void {
  const seed = extraSeed(extra);
  const side = seed % 2 === 0 ? 1 : -1;
  const lift = 0.34 + (seed % 9) * 0.035;
  const reach = 0.12 + (seed % 5) * 0.02;
  if (extra.includes("quiver") || extra.includes("satchel") || extra.includes("belt")) {
    addMesh(root, GEO.box(0.08, 0.22 + (seed % 4) * 0.03, 0.08), mats.trim, -0.16, lift, -0.1);
    addMesh(root, GEO.cyl(0.012, 0.012, 0.2, 5), mats.accent, -0.16, lift + 0.14, -0.1);
    return;
  }
  if (extra.includes("wing") || extra.includes("fin") || extra.includes("cape") || extra.includes("cloak")) {
    addMesh(root, GEO.cone(0.05, 0.22 + (seed % 5) * 0.03, 4), mats.accent, -0.18, lift, -0.08, 0.2, 0, 0.9);
    addMesh(root, GEO.cone(0.05, 0.18 + (seed % 4) * 0.03, 4), mats.accent, 0.18, lift, -0.08, 0.2, 0, -0.9);
    return;
  }
  if (extra.includes("sash") || extra.includes("ribbon") || extra.includes("script") || extra.includes("page")) {
    addMesh(root, GEO.box(0.28, 0.03, 0.08), mats.accent, side * 0.04, lift, 0.02, 0.2, side * 0.5, 0.3);
    addMesh(root, GEO.box(0.18, 0.02, 0.06), mats.trim, side * 0.1, lift - 0.08, -0.04, -0.15, side * 0.3, 0);
    return;
  }
  if (extra.includes("spark") || extra.includes("glow") || extra.includes("wisp") || extra.includes("halo") || extra.includes("heart")) {
    flicker.push(glowOrb(root, mats.glow, side * reach, lift + 0.16, 0.08, 0.03 + (seed % 3) * 0.008));
    flicker.push(glowOrb(root, mats.glow, -side * 0.08, lift + 0.22, -0.04, 0.024));
    addMesh(root, GEO.torus(0.1 + (seed % 4) * 0.015, 0.012), mats.trim, 0, lift + 0.18, 0, Math.PI / 2.2, seed % 7, 0);
    return;
  }
  if (extra.includes("plate") || extra.includes("rim") || extra.includes("stone") || extra.includes("leg") || extra.includes("foot") || extra.includes("toe")) {
    addMesh(root, GEO.box(0.1, 0.08, 0.06), mats.trim, -0.16, 0.22, 0.12);
    addMesh(root, GEO.box(0.1, 0.08, 0.06), mats.trim, 0.16, 0.22, 0.12);
    addMesh(root, GEO.box(0.08, 0.12, 0.05), mats.accent, side * 0.18, lift, 0);
    return;
  }
  if (extra.includes("crystal") || extra.includes("fang") || extra.includes("thorn") || extra.includes("spur") || extra.includes("knife")) {
    addMesh(root, GEO.cone(0.025, 0.12, 4), mats.accent, -0.14, lift, 0.08, 0.4, 0, 0.4);
    addMesh(root, GEO.cone(0.025, 0.14, 4), mats.trim, 0.14, lift + 0.04, 0.06, 0.4, 0, -0.4);
    addMesh(root, GEO.cone(0.02, 0.1, 4), mats.accent, side * 0.06, lift + 0.12, -0.1, -0.3, 0, 0);
    return;
  }
  addMesh(root, GEO.box(0.06 + (seed % 4) * 0.015, 0.08, 0.04), mats.trim, side * reach, lift, 0.1);
  addMesh(root, GEO.sphere(0.03 + (seed % 3) * 0.008, 6), mats.accent, -side * 0.1, lift + 0.08, -0.08);
  addMesh(root, GEO.cyl(0.015, 0.02, 0.12 + (seed % 5) * 0.02, 5), mats.body, side * 0.08, 0.2, -0.12);
}
