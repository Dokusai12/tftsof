/** Item commands stay unused while the engine rejects them as unimplemented content. */
export const AI_ITEMS_STATUS = "deferred_engine_unimplemented" as const;

export function shouldSkipItemCommands(): boolean {
  return true;
}
