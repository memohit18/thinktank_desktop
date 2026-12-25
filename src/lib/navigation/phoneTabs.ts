/** Reorders and renames nav items to follow the keys of `labels`. */
export function toPhoneTabs<T extends { id: string }>(
  items: readonly T[],
  labels: Partial<Record<T['id'], string>>,
) {
  const order = Object.keys(labels);
  return items
    .filter((item) => item.id in labels)
    .map((item) => ({ ...item, label: labels[item.id as T['id']] as string }))
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}
