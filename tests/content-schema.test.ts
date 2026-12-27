import { validateContentPack } from "@cinderwell/content";
import { createMemoryContentPackLoader } from "@cinderwell/content";
import { contentPackIdSchema } from "@cinderwell/protocol";
import { invalidStubPath, loadJson, stubPackPath, validateStubPack } from "@cinderwell/testing";
import { describe, expect, it } from "vitest";

describe("content schema validation", () => {
  it("accepts the schema-valid Wave 0 stub pack", () => {
    const result = validateStubPack();
    expect(result.ok).toBe(true);
    expect(result.pack?.packId).toBe("cinderwell-core-stub");
    expect(result.pack?.status).toBe("stub");
  });

  it("rejects an invalid content stub", () => {
    const result = validateContentPack(loadJson(invalidStubPath()));
    expect(result.ok).toBe(false);
    expect(result.pack).toBeNull();
    expect(result.issues.length).toBeGreaterThan(0);
  });

  it("loads the stub pack through the content-pack loader", async () => {
    const packId = contentPackIdSchema.parse("cinderwell-core-stub");
    const loader = createMemoryContentPackLoader(
      new Map([[packId, loadJson(stubPackPath())]]),
    );
    const pack = await loader.load(packId);
    expect(pack.displayName).toContain("Cinderwell");
  });
});
