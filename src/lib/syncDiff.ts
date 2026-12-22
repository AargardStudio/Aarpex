// Remote cleanup is only possible when a previously seen ID is missing.
export function hasRemovedIds(known: ReadonlySet<string> | undefined, kept: readonly (string | number)[]) {
  if (!known?.size) return false;
  const current = new Set(kept.map(String));
  for (const id of known) if (!current.has(id)) return true;
  return false;
}
