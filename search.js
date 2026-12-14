// Codes are strings: numeric conversion would discard leading zeros.
export function normalize(value) {
  return String(value ?? "")
    .toLocaleLowerCase("pl")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchServices(catalog, query, limit = 50) {
  const phrase = normalize(query);
  if (!phrase) return { results: [], total: 0 };

  const words = phrase.split(" ");
  const matches = [];
  for (const entry of catalog) {
    const name = normalize(entry.name);
    const code = normalize(entry.code);
    if (!words.every((word) => code.includes(word) || name.includes(word))) {
      continue;
    }
    const rank =
      code === phrase
        ? 0
        : code.startsWith(phrase)
          ? 1
          : name === phrase
            ? 2
            : name.startsWith(phrase)
              ? 3
              : 4;
    matches.push({ entry, rank });
  }
  matches.sort(
    (a, b) =>
      a.rank - b.rank ||
      a.entry.code.localeCompare(b.entry.code, "pl") ||
      a.entry.name.localeCompare(b.entry.name, "pl") ||
      a.entry.source.localeCompare(b.entry.source, "pl"),
  );
  const safeLimit = Number.isFinite(limit)
    ? Math.max(1, Math.min(100, Math.floor(limit)))
    : 50;
  return {
    results: matches.slice(0, safeLimit).map(({ entry }) => entry),
    total: matches.length,
  };
}
