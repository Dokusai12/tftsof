import {
  AUGMENT_CATEGORIES,
  AUGMENT_TIERS,
  CINDERWELL_AUGMENT_CATALOGUE,
  CINDERWELL_AUGMENT_DESIGN_TARGETS,
  DEFAULT_AUGMENT_PLAYER_VIEW,
  applyAugment,
  augmentHandlerCoverage,
  augmentPackJson,
  hasAugmentHandler,
  validateCinderwellAugments,
  validateContentPack,
  CINDERWELL_AUGMENT_PACK,
} from "@cinderwell/content";
import { describe, expect, it } from "vitest";

describe("cinderwell augment validation", () => {
  it("accepts the schema-valid augment pack", () => {
    const result = validateContentPack(augmentPackJson());
    expect(result.ok).toBe(true);
    expect(result.pack?.augments).toHaveLength(CINDERWELL_AUGMENT_DESIGN_TARGETS.catalogueCount);
  });

  it("keeps augment ids unique", () => {
    const ids = CINDERWELL_AUGMENT_CATALOGUE.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("accepts only silver, gold, and prismatic tiers", () => {
    const validTiers = new Set<string>(AUGMENT_TIERS);
    for (const entry of CINDERWELL_AUGMENT_CATALOGUE) {
      expect(validTiers.has(entry.tier)).toBe(true);
    }
    expect(new Set(CINDERWELL_AUGMENT_CATALOGUE.map((entry) => entry.tier))).toEqual(
      new Set(AUGMENT_TIERS),
    );
  });

  it("covers economy, combat, items, levels, shops, and rule changes", () => {
    const categories = new Set(CINDERWELL_AUGMENT_CATALOGUE.map((entry) => entry.category));
    expect(categories).toEqual(new Set(AUGMENT_CATEGORIES));
    expect(CINDERWELL_AUGMENT_CATALOGUE.some((entry) => entry.changesMatchRules)).toBe(true);
  });

  it("gives every augment a typed handler id", () => {
    for (const entry of CINDERWELL_AUGMENT_CATALOGUE) {
      expect(entry.effectHandlerId.length).toBeGreaterThan(0);
      expect(entry.effectHandlerId).toMatch(/^[a-z][a-z0-9_.-]*$/);
    }
  });

  it("marks every augment implemented or explicitly unimplemented", () => {
    const coverage = augmentHandlerCoverage();
    expect(coverage.catalogueCount).toBe(346);
    expect(coverage.implementedCount + coverage.unimplementedCount).toBe(346);
    for (const entry of CINDERWELL_AUGMENT_CATALOGUE) {
      if (entry.implementation === "implemented") {
        expect(hasAugmentHandler(entry.effectHandlerId)).toBe(true);
        expect(entry.effects.length).toBeGreaterThan(0);
      } else {
        expect(entry.implementation).toBe("unimplemented");
        expect(entry.unimplementedReason?.length).toBeGreaterThan(0);
        expect(hasAugmentHandler(entry.effectHandlerId)).toBe(false);
      }
    }
  });

  it("passes the augment completeness validator", () => {
    const result = validateCinderwellAugments();
    expect(result.issues).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("rejects a catalogue with a duplicate augment id", () => {
    const first = CINDERWELL_AUGMENT_CATALOGUE[0];
    const second = CINDERWELL_AUGMENT_CATALOGUE[1];
    expect(first).toBeDefined();
    expect(second).toBeDefined();
    if (first === undefined || second === undefined) {
      return;
    }
    const broken = [{ ...second, id: first.id }, ...CINDERWELL_AUGMENT_CATALOGUE.slice(1)];
    const result = validateCinderwellAugments(broken);
    expect(result.ok).toBe(false);
  });

  it("rejects a catalogue with an invalid tier", () => {
    const first = CINDERWELL_AUGMENT_CATALOGUE[0];
    expect(first).toBeDefined();
    if (first === undefined) {
      return;
    }
    const broken = [
      { ...first, tier: "bronze" as typeof first.tier },
      ...CINDERWELL_AUGMENT_CATALOGUE.slice(1),
    ];
    const result = validateCinderwellAugments(broken);
    expect(result.ok).toBe(false);
  });
});

describe("cinderwell augment handlers", () => {
  it("applies every implemented handler deterministically", () => {
    for (const entry of CINDERWELL_AUGMENT_CATALOGUE) {
      if (entry.implementation !== "implemented") {
        continue;
      }
      const first = applyAugment(entry.effectHandlerId, DEFAULT_AUGMENT_PLAYER_VIEW);
      const second = applyAugment(entry.effectHandlerId, DEFAULT_AUGMENT_PLAYER_VIEW);
      expect(first.handlerId).toBe(entry.effectHandlerId);
      expect(first.augmentId).toBe(entry.id);
      expect(second).toEqual(first);
      expect(first.effects.length).toBeGreaterThan(0);
    }
  });

  it("does not apply unimplemented handlers", () => {
    const unimplemented = CINDERWELL_AUGMENT_CATALOGUE.find(
      (entry) => entry.implementation === "unimplemented",
    );
    expect(unimplemented).toBeDefined();
    if (unimplemented === undefined) {
      return;
    }
    expect(() => applyAugment(unimplemented.effectHandlerId)).toThrow(/No content augment handler/);
  });

  it("keeps pack definitions aligned with the companion catalogue", () => {
    expect(CINDERWELL_AUGMENT_PACK.augments.map((augment) => augment.id)).toEqual(
      CINDERWELL_AUGMENT_CATALOGUE.map((entry) => entry.id),
    );
  });
});
