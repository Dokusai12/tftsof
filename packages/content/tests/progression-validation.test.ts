import {
  CINDERWELL_PROGRESSION,
  CINDERWELL_ROSTER_DESIGN_TARGETS,
  CINDERWELL_ROSTER_PACK,
  validateCinderwellProgression,
  validateCinderwellRoster,
  validateContentPack,
} from "@cinderwell/content";
import { describe, expect, it } from "vitest";

describe("Cinderwell progression content", () => {
  it("covers every unlockable roster champion with an original labelled quest", () => {
    const result = validateCinderwellProgression();
    expect(result.issues).toEqual([]);
    expect(result.ok).toBe(true);
    expect(CINDERWELL_PROGRESSION.unlockQuests).toHaveLength(
      CINDERWELL_ROSTER_DESIGN_TARGETS.unlockableChampionCount,
    );
    expect(CINDERWELL_PROGRESSION.unlockQuests.every((quest) => quest.numbersStatus === "assumption")).toBe(
      true,
    );
  });

  it("puts opening, PvE, loot, and quest encounters on the roster pack", () => {
    const pack = validateContentPack(CINDERWELL_ROSTER_PACK);
    expect(pack.ok).toBe(true);
    expect(CINDERWELL_ROSTER_PACK.encounters.length).toBeGreaterThan(0);
    expect(CINDERWELL_ROSTER_PACK.encounters.some((encounter) => encounter.kind === "opening")).toBe(true);
    expect(CINDERWELL_ROSTER_PACK.encounters.some((encounter) => encounter.kind === "pve")).toBe(true);
    expect(CINDERWELL_ROSTER_PACK.encounters.some((encounter) => encounter.kind === "loot")).toBe(true);
    expect(CINDERWELL_ROSTER_PACK.encounters.some((encounter) => encounter.kind === "quest")).toBe(true);
    expect(validateCinderwellRoster().ok).toBe(true);
  });

  it("defines distinct PvE enemy types and shared-draft rules", () => {
    expect(CINDERWELL_PROGRESSION.pveEnemyTypes.length).toBeGreaterThanOrEqual(4);
    expect(new Set(CINDERWELL_PROGRESSION.pveEnemyTypes.map((enemy) => enemy.id)).size).toBe(
      CINDERWELL_PROGRESSION.pveEnemyTypes.length,
    );
    expect(CINDERWELL_PROGRESSION.draftRules.offerCount).toBeGreaterThanOrEqual(8);
    expect(CINDERWELL_PROGRESSION.setQuests.length).toBeGreaterThanOrEqual(4);
  });
});
