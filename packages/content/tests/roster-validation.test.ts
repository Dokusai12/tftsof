import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  CINDERWELL_ROSTER_CATALOGUE,
  CINDERWELL_ROSTER_DESIGN_TARGETS,
  CINDERWELL_ROSTER_PACK,
  castAbility,
  rosterHandlerCoverage,
  validateCinderwellRoster,
  validateContentPack,
} from "@cinderwell/content";
import { describe, expect, it } from "vitest";

import type { AbilityCastInput, AbilityUnitView } from "@cinderwell/content";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const rosterPackPath = resolve(repoRoot, "assets/packs/cinderwell-roster/pack.json");

function loadRosterPack(): unknown {
  return JSON.parse(readFileSync(rosterPackPath, "utf8")) as unknown;
}

function fixtureInput(): AbilityCastInput {
  const units: AbilityUnitView[] = [
    {
      instanceId: "ally-caster",
      team: "ally",
      currentHealth: 400,
      maxHealth: 700,
      hexQ: 2,
      hexR: 1,
      attackDamage: 50,
      armor: 20,
      alive: true,
    },
    {
      instanceId: "ally-weak",
      team: "ally",
      currentHealth: 120,
      maxHealth: 600,
      hexQ: 3,
      hexR: 1,
      attackDamage: 40,
      armor: 18,
      alive: true,
    },
    {
      instanceId: "enemy-near",
      team: "enemy",
      currentHealth: 200,
      maxHealth: 500,
      hexQ: 2,
      hexR: 2,
      attackDamage: 45,
      armor: 16,
      alive: true,
    },
    {
      instanceId: "enemy-far",
      team: "enemy",
      currentHealth: 480,
      maxHealth: 500,
      hexQ: 5,
      hexR: 6,
      attackDamage: 80,
      armor: 30,
      alive: true,
    },
    {
      instanceId: "enemy-mid",
      team: "enemy",
      currentHealth: 90,
      maxHealth: 400,
      hexQ: 3,
      hexR: 4,
      attackDamage: 55,
      armor: 12,
      alive: true,
    },
  ];
  return { casterInstanceId: "ally-caster", starLevel: 1, units };
}

describe("cinderwell roster validation", () => {
  it("accepts the schema-valid roster pack file", () => {
    const result = validateContentPack(loadRosterPack());
    expect(result.ok).toBe(true);
    expect(result.pack?.champions).toHaveLength(CINDERWELL_ROSTER_DESIGN_TARGETS.championCount);
  });

  it("keeps champion ids unique", () => {
    const ids = CINDERWELL_ROSTER_PACK.champions.map((champion) => champion.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("accepts only labelled valid costs and the design-target spread", () => {
    const validCosts = new Set<number>(CINDERWELL_ROSTER_DESIGN_TARGETS.validCosts);
    const counts = new Map<number, number>();
    for (const champion of CINDERWELL_ROSTER_PACK.champions) {
      expect(validCosts.has(champion.cost)).toBe(true);
      counts.set(champion.cost, (counts.get(champion.cost) ?? 0) + 1);
    }
    expect(Object.fromEntries(counts)).toEqual(CINDERWELL_ROSTER_DESIGN_TARGETS.championsByCost);
  });

  it("resolves every champion trait reference", () => {
    const traitIds = new Set(CINDERWELL_ROSTER_PACK.traits.map((trait) => trait.id));
    for (const champion of CINDERWELL_ROSTER_PACK.champions) {
      expect(champion.traitIds.length).toBeGreaterThan(0);
      for (const traitId of champion.traitIds) {
        expect(traitIds.has(traitId)).toBe(true);
      }
    }
    for (const trait of CINDERWELL_ROSTER_PACK.traits) {
      expect(trait.breakpoints.length).toBeGreaterThan(0);
    }
  });

  it("gives every champion a typed ability handler id", () => {
    for (const champion of CINDERWELL_ROSTER_PACK.champions) {
      expect(champion.abilityHandlerId.length).toBeGreaterThan(0);
      expect(champion.abilityHandlerId).toMatch(/^[a-z][a-z0-9_.-]*$/);
    }
  });

  it("keeps roles, ability names, descriptions, and handler ids distinct", () => {
    const roles = CINDERWELL_ROSTER_CATALOGUE.map((entry) => entry.role);
    const names = CINDERWELL_ROSTER_CATALOGUE.map((entry) => entry.abilityName);
    const descriptions = CINDERWELL_ROSTER_CATALOGUE.map((entry) => entry.abilityDescription);
    const handlers = CINDERWELL_ROSTER_CATALOGUE.map((entry) => entry.abilityHandlerId);
    expect(new Set(roles).size).toBe(roles.length);
    expect(new Set(names).size).toBe(names.length);
    expect(new Set(descriptions).size).toBe(descriptions.length);
    expect(new Set(handlers).size).toBe(handlers.length);
  });

  it("passes the roster completeness validator", () => {
    const result = validateCinderwellRoster(loadRosterPack());
    expect(result.issues).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("rejects a pack with a duplicate champion id", () => {
    const pack = structuredClone(CINDERWELL_ROSTER_PACK);
    const first = pack.champions[0];
    const second = pack.champions[1];
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    if (first === undefined || second === undefined) {
      return;
    }
    const broken = {
      ...pack,
      champions: [{ ...second, id: first.id }, ...pack.champions.slice(1)],
    };
    const result = validateCinderwellRoster(broken);
    expect(result.ok).toBe(false);
  });
});

describe("cinderwell ability handlers", () => {
  it("registers a content handler for every roster ability", () => {
    const coverage = rosterHandlerCoverage();
    expect(coverage.championCount).toBe(94);
    expect(coverage.implementedHandlerCount).toBe(94);
    expect(coverage.unimplementedHandlerIds).toEqual([]);
  });

  it("casts every handler deterministically against a fixture board", () => {
    const input = fixtureInput();
    for (const champion of CINDERWELL_ROSTER_CATALOGUE) {
      const first = castAbility(champion.abilityHandlerId, input);
      const second = castAbility(champion.abilityHandlerId, input);
      expect(first.handlerId).toBe(champion.abilityHandlerId);
      expect(second).toEqual(first);
      expect(first.effects.length).toBeGreaterThan(0);
    }
  });
});
