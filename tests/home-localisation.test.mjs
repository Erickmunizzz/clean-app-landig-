import { strict as assert } from "node:assert";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";
import { applyHomeMessages, createCatalogue, marketLanguage } from "../src/lib/home-localisation.mjs";

const folder = new URL("../src/content/landing-locales/", import.meta.url);
const source = JSON.parse(await readFile(new URL("home.en.json", folder)));
const packs = (await readdir(folder)).filter(name => name.startsWith("home.") && name !== "home.en.json");

test("home catalogues contain one non-empty translation per source string", async () => {
  assert.equal(source.length, 288);
  assert(source.every(({ id }, i) => id === i + 1));
  for (const name of packs) {
    const messages = JSON.parse(await readFile(new URL(name, folder)));
    assert.equal(createCatalogue(source, messages).size, source.length, name);
  }
  assert.throws(() => createCatalogue(source, []), /one entry/);
});

test("regional locale is consistent including Swiss French and Italian", () => {
  assert.equal(marketLanguage("US"), "en-US");
  assert.equal(marketLanguage("CH", "fr-CH"), "fr-CH");
  assert.equal(marketLanguage("CH", "it-IT"), "it-CH");
  assert.equal(marketLanguage("DK"), "da-DK");
});

test("translations change text and labels without changing other attributes and restore English", () => {
  const node = { nodeValue: " Planos " };
  const attributes = new Map([["href", "/terms"], ["title", "Plans"]]);
  const element = { setAttribute: (key, value) => attributes.set(key, value) };
  const collected = {
    text: [{ node, key: "Plans", original: " Plans " }],
    attributes: [{ element, attribute: "title", key: "Plans", original: "Plans" }],
  };
  const es = new Map([["Plans", "Planes"]]);
  applyHomeMessages(collected, es);
  assert.equal(node.nodeValue, " Planes ");
  assert.equal(attributes.get("title"), "Planes");
  assert.equal(attributes.get("href"), "/terms");
  applyHomeMessages(collected, null);
  assert.equal(node.nodeValue, " Plans ");
  assert.equal(attributes.get("title"), "Plans");
});
