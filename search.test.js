import assert from "node:assert/strict";
import test from "node:test";
import { catalog } from "./catalog.js";
import { searchServices } from "./search.js";
import { register } from "./register.js";

test("wyszukuje lokalnie po kodzie i nazwie, rozróżniając źródło", () => {
  assert.ok(catalog.length > 400);
  assert.deepEqual(searchServices(catalog, "1100").results[0], {
    code: "1100",
    name: "PORADNIA KARDIOLOGICZNA",
    source: "CeZ",
  });
  assert.ok(searchServices(catalog, "kardiolog").results.some(({ code }) => code === "1100"));
  assert.ok(searchServices(catalog, "nAdCiSnIeNiA").results.some(({ code }) => code === "1104"));
  assert.ok(searchServices(catalog, "1010").results.some(({ source }) => source === "NFZ"));
  assert.deepEqual(searchServices(catalog, "   "), { results: [], total: 0 });
});

test("zachowuje zera na początku i liczbę wszystkich wyników", () => {
  const entries = [
    { code: "0010", name: "Żółć", source: "NFZ" },
    { code: "0010", name: "Żółć", source: "CeZ" },
  ];
  assert.equal(searchServices(entries, "0010", 1).total, 2);
  assert.equal(searchServices(entries, "zolc", 1).results.length, 1);
});

test("narzędzie i komenda OpenClaw zwracają wyniki bez sieci", async () => {
  let tool;
  let command;
  register({
    registerTool(value) { tool = value; },
    registerCommand(value) { command = value; },
    logger: {},
  });
  assert.equal(tool.name, "search_nfz_codes");
  assert.equal(command.name, "kod_nfz");
  assert.match((await tool.execute("1", { query: "1100" })).content[0].text, /PORADNIA KARDIOLOGICZNA/);
  assert.equal((await tool.execute("2", { query: "" })).details.total, 0);
  const limited = await tool.execute("3", { query: "poradnia", limit: 1 });
  assert.equal(limited.details.results.length, 1);
  assert.ok(limited.details.total > 1);
  assert.match((await command.handler({ args: "1100" })).text, /KARDIOLOGICZNA/);
  assert.match((await command.handler({})).text, /Użycie/);
});