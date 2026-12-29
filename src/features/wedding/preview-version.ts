/** Differs after any save, delete or reorder. */
export function previewVersion(wedding: { updatedAt: Date }, events: { updatedAt: Date }[]) {
  const latest = Math.max(wedding.updatedAt.getTime(), ...events.map((e) => e.updatedAt.getTime()));
  return `${latest}-${events.length}`;
}
