import type { ContentPack } from "../schemas/pack.js";
import { contentPackSchema } from "../schemas/pack.js";

export interface ContentValidationIssue {
  readonly path: string;
  readonly message: string;
}

export interface ContentValidationResult {
  readonly ok: boolean;
  readonly pack: ContentPack | null;
  readonly issues: readonly ContentValidationIssue[];
}

function uniqueIds(ids: readonly string[], label: string): ContentValidationIssue[] {
  const seen = new Set<string>();
  const issues: ContentValidationIssue[] = [];
  for (const id of ids) {
    if (seen.has(id)) {
      issues.push({ path: label, message: `Duplicate ${label} id '${id}'.` });
    }
    seen.add(id);
  }
  return issues;
}

export function validateContentPack(raw: unknown): ContentValidationResult {
  const parsed = contentPackSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      pack: null,
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join(".") || "(root)",
        message: issue.message,
      })),
    };
  }

  const pack = parsed.data;
  const issues: ContentValidationIssue[] = [
    ...uniqueIds(
      pack.champions.map((champion) => champion.id),
      "champion",
    ),
    ...uniqueIds(
      pack.traits.map((trait) => trait.id),
      "trait",
    ),
    ...uniqueIds(
      pack.items.map((item) => item.id),
      "item",
    ),
    ...uniqueIds(
      pack.augments.map((augment) => augment.id),
      "augment",
    ),
    ...uniqueIds(
      pack.encounters.map((encounter) => encounter.id),
      "encounter",
    ),
  ];

  const traitIds = new Set(pack.traits.map((trait) => trait.id));
  for (const champion of pack.champions) {
    for (const traitId of champion.traitIds) {
      if (!traitIds.has(traitId)) {
        issues.push({
          path: `champions.${champion.id}.traitIds`,
          message: `Champion '${champion.id}' references unknown trait '${traitId}'.`,
        });
      }
    }
  }

  if (issues.length > 0) {
    return { ok: false, pack: null, issues };
  }

  return { ok: true, pack, issues: [] };
}
