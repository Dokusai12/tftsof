import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  CINDERWELL_ITEM_CATALOGUE,
  CINDERWELL_ITEM_DESIGN_TARGETS,
  CINDERWELL_ITEM_PACK,
  CINDERWELL_ITEM_RECIPES,
  ITEM_TRIGGERS,
  applyItemEffect,
  itemHandlerCoverage,
  resolveItemRecipe,
  validateCinderwellItems,
  validateContentPack,
} from "@cinderwell/content";
import { describe, expect, it } from "vitest";

import type { ItemEffectInput, ItemUnitView } from "@cinderwell/content";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const itemPackPath = resolve(repoRoot, "assets/packs/cinderwell-items/pack.json");

function loadItemPack(): unknown {
  return JSON.parse(readFileSync(itemPackPath, "utf8")) as unknown;
}

function fixtureUnits(): ItemUnitView[] {
  return [
    {
      instanceId: "ally-holder",
      team: "ally",
      currentHealth: 280,
      maxHealth: 700,
      hexQ: 2,
      hexR: 1,
      attackDamage: 50,
      abilityPower: 20,
      armor: 20,
      magicResist: 20,
      currentMana: 10,
      maxMana: 80,
      alive: true,
      traitIds: ["cinderwell-kilnborn", "cinderwell-longshot"],
    },
    {
      instanceId: "ally-near",
      team: "ally",
      currentHealth: 400,
      maxHealth: 600,
      hexQ: 3,
      hexR: 1,
      attackDamage: 40,
      abilityPower: 16,
      armor: 18,
      magicResist: 18,
      currentMana: 20,
      maxMana: 70,
      alive: true,
      traitIds: ["cinderwell-warden"],
    },
    {
      instanceId: "enemy-near",
      team: "enemy",
      currentHealth: 220,
      maxHealth: 500,
      hexQ: 2,
      hexR: 2,
      attackDamage: 45,
      abilityPower: 18,
      armor: 16,
      magicResist: 16,
      currentMana: 12,
      maxMana: 60,
      alive: true,
      traitIds: ["cinderwell-hexbinder"],
    },
    {
      instanceId: "enemy-far",
      team: "enemy",
      currentHealth: 480,
      maxHealth: 500,
      hexQ: 5,
      hexR: 6,
      attackDamage: 80,
      abilityPower: 30,
      armor: 30,
      magicResist: 24,
      currentMana: 8,
      maxMana: 90,
      alive: true,
      traitIds: ["cinderwell-longshot"],
    },
  ];
}

function fixtureInput(overrides: Partial<ItemEffectInput> = {}): ItemEffectInput {
  return {
    trigger: "combat_start",
    holderInstanceId: "ally-holder",
    units: fixtureUnits(),
    stacks: 0,
    tick: 40,
    attackIndex: 4,
    lastDamageType: "physical",
    lastCrit: true,
    targetItemIds: ["cinderwell-kilnedge", "cinderwell-platebark"],
    ...overrides,
  };
}

function behaviourFingerprint(handlerId: string, itemId: string): string {
  const targetItemIds =
    itemId === "cinderwell-item-reforge" || itemId === "cinderwell-salvage-oil" || itemId === "cinderwell-master-kiln"
      ? ["cinderwell-twinkiln"]
      : itemId === "cinderwell-emblem-reforge"
        ? ["cinderwell-kilnborn-emblem"]
        : ["cinderwell-kilnedge", "cinderwell-platebark"];
  const snapshots = ITEM_TRIGGERS.flatMap((trigger) => {
    const variants: ItemEffectInput[] = [
      fixtureInput({ trigger, stacks: 0, lastCrit: false, lastDamageType: "physical", targetItemIds }),
      fixtureInput({
        trigger,
        stacks: 1,
        lastCrit: true,
        lastDamageType: "magic",
        attackIndex: 3,
        tick: 20,
        targetItemIds,
      }),
    ];
    return variants.map((input) => applyItemEffect(handlerId, input).effects);
  });
  return JSON.stringify(snapshots);
}

describe("cinderwell item validation", () => {
  it("accepts the schema-valid item pack file", () => {
    const result = validateContentPack(loadItemPack());
    expect(result.ok).toBe(true);
    expect(result.pack?.items.length).toBe(CINDERWELL_ITEM_CATALOGUE.length);
  });

  it("keeps item ids unique", () => {
    const ids = CINDERWELL_ITEM_PACK.items.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("matches labelled category counts", () => {
    const counts = {
      component: CINDERWELL_ITEM_CATALOGUE.filter((item) => item.category === "component").length,
      completed: CINDERWELL_ITEM_CATALOGUE.filter((item) => item.category === "completed").length,
      emblem: CINDERWELL_ITEM_CATALOGUE.filter((item) => item.category === "emblem").length,
      radiant: CINDERWELL_ITEM_CATALOGUE.filter((item) => item.category === "radiant").length,
      artifact: CINDERWELL_ITEM_CATALOGUE.filter((item) => item.category === "artifact").length,
      consumable: CINDERWELL_ITEM_CATALOGUE.filter((item) => item.category === "consumable").length,
    };
    expect(counts.component).toBe(CINDERWELL_ITEM_DESIGN_TARGETS.componentCount);
    expect(counts.completed).toBe(CINDERWELL_ITEM_DESIGN_TARGETS.completedCount);
    expect(counts.emblem).toBe(CINDERWELL_ITEM_DESIGN_TARGETS.emblemCount);
    expect(counts.radiant).toBe(CINDERWELL_ITEM_DESIGN_TARGETS.radiantCount);
    expect(counts.artifact).toBe(CINDERWELL_ITEM_DESIGN_TARGETS.artifactCount);
    expect(counts.consumable).toBe(CINDERWELL_ITEM_DESIGN_TARGETS.consumableCount);
    expect(CINDERWELL_ITEM_CATALOGUE.length).toBe(CINDERWELL_ITEM_DESIGN_TARGETS.totalCount);
  });

  it("includes origin emblems for every roster origin", () => {
    const emblemTraits = new Set(
      CINDERWELL_ITEM_CATALOGUE.filter((item) => item.category === "emblem").map((item) => item.emblemTraitId),
    );
    for (const traitId of [
      "cinderwell-kilnborn",
      "cinderwell-tideglass",
      "cinderwell-rootchoir",
      "cinderwell-skyloom",
      "cinderwell-hollowcourt",
      "cinderwell-sunvein",
      "cinderwell-frostkiln",
      "cinderwell-nightorchard",
    ]) {
      expect(emblemTraits.has(traitId)).toBe(true);
    }
  });

  it("resolves every recipe in both ingredient orders", () => {
    expect(CINDERWELL_ITEM_RECIPES.length).toBeGreaterThan(0);
    for (const recipe of CINDERWELL_ITEM_RECIPES) {
      expect(resolveItemRecipe(recipe.left, recipe.right)).toBe(recipe.resultId);
      expect(resolveItemRecipe(recipe.right, recipe.left)).toBe(recipe.resultId);
    }
  });

  it("includes defensive, offensive, mana, and utility roles", () => {
    const roles = new Set(CINDERWELL_ITEM_CATALOGUE.map((item) => item.role));
    expect(roles.has("defensive")).toBe(true);
    expect(roles.has("offensive")).toBe(true);
    expect(roles.has("mana")).toBe(true);
    expect(roles.has("utility")).toBe(true);
    expect(roles.has("special")).toBe(true);
    expect(roles.has("emblem")).toBe(true);
    expect(roles.has("consumable")).toBe(true);
  });

  it("passes the item completeness validator", () => {
    const result = validateCinderwellItems(loadItemPack());
    expect(result.issues).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("rejects a pack with a duplicate item id", () => {
    const pack = structuredClone(CINDERWELL_ITEM_PACK);
    const first = pack.items[0];
    const second = pack.items[1];
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    if (first === undefined || second === undefined) {
      return;
    }
    const broken = {
      ...pack,
      items: [{ ...second, id: first.id }, ...pack.items.slice(1)],
    };
    const result = validateCinderwellItems(broken);
    expect(result.ok).toBe(false);
  });
});

describe("cinderwell item handlers", () => {
  it("registers a content handler for every implemented item", () => {
    const coverage = itemHandlerCoverage();
    expect(coverage.itemCount).toBe(CINDERWELL_ITEM_CATALOGUE.length);
    expect(coverage.implementedHandlerCount).toBe(CINDERWELL_ITEM_CATALOGUE.length);
    expect(coverage.unimplementedHandlerIds).toEqual([]);
  });

  it("applies every handler deterministically and produces a distinct behaviour fingerprint", () => {
    const fingerprints = new Set<string>();
    for (const item of CINDERWELL_ITEM_CATALOGUE) {
      const first = behaviourFingerprint(item.effectHandlerId, item.id);
      const second = behaviourFingerprint(item.effectHandlerId, item.id);
      expect(second).toBe(first);
      expect(item.description.length).toBeGreaterThan(0);
      if (!item.implemented) {
        expect(item.description.toLowerCase()).toContain("unimplemented");
      }
      fingerprints.add(first);
    }
    expect(fingerprints.size).toBe(CINDERWELL_ITEM_CATALOGUE.length);
  });

  it("emits at least one effect for each item on its primary trigger", () => {
    for (const item of CINDERWELL_ITEM_CATALOGUE) {
      const trigger =
        item.category === "consumable"
          ? "planning_use"
          : item.id === "cinderwell-glass-phylactery"
            ? "death"
            : "combat_start";
      const targetItemIds =
        item.id === "cinderwell-item-reforge" || item.id === "cinderwell-salvage-oil" || item.id === "cinderwell-master-kiln"
          ? ["cinderwell-twinkiln"]
          : item.id === "cinderwell-emblem-reforge"
            ? ["cinderwell-kilnborn-emblem"]
            : ["cinderwell-kilnedge", "cinderwell-platebark"];
      const result = applyItemEffect(
        item.effectHandlerId,
        fixtureInput({
          trigger,
          stacks: 0,
          targetItemIds,
        }),
      );
      expect(result.handlerId).toBe(item.effectHandlerId);
      if (item.id === "cinderwell-ash-reliquary") {
        expect(applyItemEffect(item.effectHandlerId, fixtureInput({ trigger: "combat_start" })).effects.length).toBeGreaterThan(
          0,
        );
        continue;
      }
      expect(result.effects.length).toBeGreaterThan(0);
    }
  });
});
