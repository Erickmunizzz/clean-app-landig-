import { chooseLocale, normaliseMarket } from "./market-localisation.mjs";

const textAttributes = Object.freeze(["alt", "aria-label", "placeholder", "title"]);
const ignoreText = "script,style,template,noscript,svg,i,video,audio,code,[data-market-picker] option,[data-keep-english]";
const collate = (value) => value.replace(/\s+/gu, " ").trim();

export function marketLanguage(market, preferredLocale) {
  return chooseLocale(normaliseMarket(market) ?? "GB", preferredLocale);
}

export function createCatalogue(source, entries) {
  if (!Array.isArray(entries) || entries.length !== source.length) {
    throw new TypeError("Locale catalogue must have one entry per source string");
  }
  const catalogue = new Map();
  for (const [index, item] of source.entries()) {
    const target = entries[index];
    if (typeof target !== "string" || !target.trim()) {
      throw new TypeError(`Missing message ${item.id}`);
    }
    catalogue.set(item.text, target);
  }
  return catalogue;
}

/** Save canonical English input once. Do not rewrite markup, routes, form values, IDs or user data. */
export function collectHomeMessages(doc, source) {
  const keys = new Set(source.map((item) => item.text));
  const text = [];
  const attributes = [];
  const body = doc.body;
  const walker = doc.createTreeWalker(body, 4); // NodeFilter.SHOW_TEXT
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement || node.parentElement.closest(ignoreText)) continue;
    const original = node.nodeValue ?? "";
    const key = collate(original);
    if (keys.has(key)) text.push({ node, key, original });
  }

  for (const element of body.querySelectorAll("[alt],[aria-label],[placeholder],[title]")) {
    if (element.closest(ignoreText)) continue;
    for (const attribute of textAttributes) {
      const original = element.getAttribute(attribute);
      if (original === null) continue;
      const key = collate(original);
      if (keys.has(key)) attributes.push({ element, attribute, key, original });
    }
  }

  return { text, attributes };
}

export function applyHomeMessages(items, catalogue) {
  for (const { node, key, original } of items.text) {
    const translation = catalogue?.get(key);
    if (!translation) { node.nodeValue = original; continue; }
    const leading = original.match(/^\s*/u)?.[0] ?? "";
    const trailing = original.match(/\s*$/u)?.[0] ?? "";
    node.nodeValue = leading + translation + trailing;
  }

  for (const { element, attribute, key, original } of items.attributes) {
    element.setAttribute(attribute, catalogue?.get(key) ?? original);
  }
}
