import { readFile } from "node:fs/promises";

import {
  ContentPackLoadError,
  validateContentPack,
  type ContentPackLoader,
} from "@cinderwell/content";
import type { ContentPackId } from "@cinderwell/protocol";
import type { ContentPack } from "@cinderwell/content";

export function createFilesystemContentPackLoader(
  resolvePackPath: (packId: ContentPackId) => string,
): ContentPackLoader {
  return {
    validate: validateContentPack,
    async load(packId: ContentPackId): Promise<ContentPack> {
      const path = resolvePackPath(packId);
      let raw: unknown;
      try {
        raw = JSON.parse(await readFile(path, "utf8")) as unknown;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown read error";
        throw new ContentPackLoadError(`Failed to read content pack '${packId}'.`, [
          { path, message },
        ]);
      }
      const result = validateContentPack(raw);
      if (!result.ok || result.pack === null) {
        throw new ContentPackLoadError(
          `Content pack '${packId}' failed validation.`,
          result.issues,
        );
      }
      return result.pack;
    },
  };
}
