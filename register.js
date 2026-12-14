import { catalog } from "./catalog.js";
import { searchServices } from "./search.js";

function format(query, found) {
  if (!found.total) return `Brak wyników dla: ${query}.`;
  const rows = found.results.map(
    (entry) =>
      `${entry.code} — ${entry.name} (${entry.source === "CeZ" ? "specjalność CeZ" : "świadczenie NFZ"})`,
  );
  const omitted = found.total - found.results.length;
  return [
    `Wyniki dla „${query}” (${found.total}):`,
    ...rows,
    ...(omitted ? [`Pominięto ${omitted} wyników. Doprecyzuj zapytanie.`] : []),
  ].join("\n");
}

export function register(api) {
  api.registerTool({
    name: "search_nfz_codes",
    label: "Wyszukaj kody NFZ i CeZ",
    description:
      "Search the bundled offline NFZ benefit and CeZ specialty catalog by code or name. The source distinguishes different code systems; results may be incomplete.",
    parameters: {
      type: "object",
      additionalProperties: false,
      properties: {
        query: {
          type: "string",
          description: "Code or part of a name, e.g. 1100 or kardiolog.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 100,
          description: "Maximum results (default 20).",
        },
      },
      required: ["query"],
    },
    async execute(_toolCallId, params) {
      const query =
        typeof params?.query === "string" ? params.query.trim() : "";
      if (!query)
        return {
          content: [{ type: "text", text: "Podaj kod lub nazwę." }],
          details: { results: [], total: 0 },
        };
      const found = searchServices(
        catalog,
        query,
        typeof params.limit === "number" ? params.limit : 20,
      );
      return {
        content: [{ type: "text", text: format(query, found) }],
        details: found,
      };
    },
  });
  api.registerCommand({
    name: "kod_nfz",
    description: "Wyszukaj kod lub nazwę, np. /kod_nfz 1100",
    acceptsArgs: true,
    async handler(ctx) {
      const query = ctx.args?.trim() ?? "";
      return {
        text: query
          ? format(query, searchServices(catalog, query, 20))
          : "Użycie: /kod_nfz <kod lub nazwa>",
      };
    },
  });
  api.logger.info?.("[kody-nfz] Zarejestrowano search_nfz_codes i /kod_nfz");
}
