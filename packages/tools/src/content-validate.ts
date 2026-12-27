import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { DEFAULT_STUB_PACK_ID, validateContentPack } from "@cinderwell/content";
import { contentPackIdSchema } from "@cinderwell/protocol";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

function packPath(packId: string): string {
  return resolve(repoRoot, "assets/packs", packId, "pack.json");
}

async function main(): Promise<void> {
  const requested = process.argv[2] ?? DEFAULT_STUB_PACK_ID;
  const packId = contentPackIdSchema.parse(requested);
  const path = packPath(packId);
  const raw = JSON.parse(await readFile(path, "utf8")) as unknown;
  const result = validateContentPack(raw);

  if (!result.ok) {
    console.error(`Content pack '${packId}' failed validation:`);
    for (const issue of result.issues) {
      console.error(`- ${issue.path}: ${issue.message}`);
    }
    process.exit(1);
  }

  console.log(
    `Content pack '${packId}' is schema-valid (status: ${result.pack?.status ?? "unknown"}).`,
  );
  if (result.pack?.status === "stub") {
    console.log("This pack is a Wave 0 stub and is not a playable roster.");
  }
}

await main();
