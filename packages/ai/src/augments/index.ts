/** Augment, draft, and encounter offers are not present in the Wave 1 engine slice. */
export const AI_AUGMENTS_STATUS = "deferred_engine_unimplemented" as const;

export function shouldSkipSelectionCommands(): boolean {
  return true;
}
