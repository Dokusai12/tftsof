import type { ContentPackId } from "@cinderwell/protocol";

import type { ContentPack } from "../schemas/pack.js";
import { validateContentPack, type ContentValidationResult } from "../validation/validate-pack.js";

export interface ContentPackSource {
  readonly packId: ContentPackId;
  read(): Promise<unknown> | unknown;
}

export interface ContentPackLoader {
  load(packId: ContentPackId): Promise<ContentPack>;
  validate(raw: unknown): ContentValidationResult;
}

export class ContentPackLoadError extends Error {
  readonly issues: ContentValidationResult["issues"];

  constructor(message: string, issues: ContentValidationResult["issues"]) {
    super(message);
    this.name = "ContentPackLoadError";
    this.issues = issues;
  }
}

export function createMemoryContentPackLoader(
  sources: ReadonlyMap<string, unknown>,
): ContentPackLoader {
  return {
    validate: validateContentPack,
    async load(packId: ContentPackId): Promise<ContentPack> {
      if (!sources.has(packId)) {
        throw new ContentPackLoadError(`Unknown content pack '${packId}'.`, [
          { path: "packId", message: `Unknown content pack '${packId}'.` },
        ]);
      }
      const raw = sources.get(packId);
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
