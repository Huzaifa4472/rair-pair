import { categories, products, type Product } from "@/lib/products";

export type ChatMessage = {
  role: "user" | "bot";
  text: string;
  productSlugs?: string[];
};

export type BotReply = {
  text: string;
  productSlugs?: string[];
};

export const initialBotMessage: ChatMessage = {
  role: "bot",
  text: "Hey! I'm the Rare Pair assistant. Ask me about sizing, shipping, authenticity — or ask if we've got a specific pair, category, or size in stock.",
};

const STOPWORDS = new Set([
  "the", "is", "are", "do", "you", "have", "has", "a", "an", "for", "of", "to",
  "in", "on", "that", "this", "looking", "want", "check", "exist", "existing",
  "model", "shoe", "shoes", "pair", "pairs", "product", "products", "got",
  "any", "there", "if", "and", "or", "with", "please", "hey", "hi", "hello",
  "us", "we", "your", "my", "i", "im", "need", "find", "it", "still", "guys",
  "show", "me", "some", "get",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function tokensMatch(a: string, b: string) {
  if (a === b) return true;
  // Only fuzzy-match (substring) on longer tokens — short words like "men"
  // are literal substrings of unrelated words like "wo-men", "ele-men-t", etc.
  if (a.length < 4 || b.length < 4) return false;
  return a.includes(b) || b.includes(a);
}

/** Product name fields already include the brand for most listings — avoid "Adidas Adidas X". */
export function productLabel(p: Product): string {
  return p.name.toLowerCase().startsWith(p.brand.toLowerCase())
    ? p.name
    : `${p.brand} ${p.name}`;
}

const GENDER_WORDS = new Set(["men", "mens", "man", "women", "womens", "woman", "ladies"]);
const CATEGORY_WORDS = new Set(categories.filter((c) => c !== "All").map((c) => c.toLowerCase()));

/** Pulls a size number out of phrasing like "size 42", "EU 44", "US 9.5". */
function extractRequestedSize(text: string): number | null {
  const match = text.match(/\b(?:size|eu|us)\s*(\d{1,2}(?:\.\d)?)\b/);
  return match ? Number(match[1]) : null;
}

/** A product's `size` field can list multiple values, e.g. "EU 42, 42.5". */
function parseSizeNumbers(sizeStr: string): number[] {
  const found = sizeStr.match(/\d+(?:\.\d+)?/g);
  return found ? found.map(Number) : [];
}

/**
 * Scores every product against the query tokens and returns the best match(es).
 * Gender/category/size tokens are excluded here — they're broad browse filters,
 * not signals of a specific model, and would otherwise false-match e.g. "women"
 * against "Adidas Women's Nario Move", or "21" against "Ultraboost 21" when the
 * user actually meant size 21.
 */
function findMatchingProducts(queryTokens: string[]): Product[] {
  if (queryTokens.length === 0) return [];

  const scored = products.map((p) => {
    const nameTokens = tokenize(`${p.brand} ${p.name}`);
    const extraTokens = tokenize(`${p.colorway} ${p.category}`);
    let score = 0;
    for (const t of queryTokens) {
      if (nameTokens.some((nt) => tokensMatch(nt, t))) score += 2;
      else if (extraTokens.some((et) => tokensMatch(et, t))) score += 1;
    }
    return { p, score };
  });

  const sorted = scored.filter((s) => s.score >= 2).sort((a, b) => b.score - a.score);
  if (sorted.length === 0) return [];

  const [top, ...rest] = sorted;
  const confidentSingleMatch = rest.length === 0 || top.score - rest[0].score >= 2;
  return confidentSingleMatch ? [top.p] : sorted.slice(0, 2).map((s) => s.p);
}

/**
 * Category, gender, and/or size browsing, e.g. "show me football shoes",
 * "got men's sneakers?", "women's running shoes", "do you have size 42".
 */
function findBrowseMatch(
  tokens: string[],
  requestedSize: number | null,
): { label: string; items: Product[] } | null {
  const category = categories.find((c) => c !== "All" && tokens.includes(c.toLowerCase())) ?? null;

  const wantsWomen = tokens.some((t) => t === "women" || t === "womens" || t === "woman" || t === "ladies");
  const wantsMen = !wantsWomen && tokens.some((t) => t === "men" || t === "mens" || t === "man");
  const gender = wantsWomen ? "Women" : wantsMen ? "Men" : null;

  if (!category && !gender && requestedSize === null) return null;

  const items = products.filter((p) => {
    const categoryOk = !category || p.category === category;
    const genderOk = !gender || p.gender === gender || p.gender === "Unisex";
    const sizeOk = requestedSize === null || parseSizeNumbers(p.size).includes(requestedSize);
    return categoryOk && genderOk && sizeOk;
  });

  const qualifier = [gender, category].filter(Boolean).join(" ");
  const label =
    requestedSize === null
      ? qualifier
      : qualifier
        ? `${qualifier} in size ${requestedSize}`
        : `size ${requestedSize}`;

  return { label, items };
}

const PRODUCT_INTENT_PHRASES = [
  "do you have",
  "have you got",
  "got any",
  "is there",
  "are there",
  "looking for",
  "in stock",
  "available",
  "do u have",
  "any stock",
  "sell",
  "selling",
];

function looksLikeProductLookup(text: string): boolean {
  return PRODUCT_INTENT_PHRASES.some((p) => text.includes(p));
}

/**
 * Local, rule-based responder standing in until a real model is wired up.
 * Swap the body of this function for a call to your API/model — the
 * ChatBot component just awaits whatever this returns.
 */
export async function getBotReply(input: string): Promise<BotReply> {
  const text = input.toLowerCase();
  const allTokens = tokenize(input);
  const requestedSize = extractRequestedSize(text);
  const sizeTokenFragments = requestedSize !== null ? String(requestedSize).split(".") : [];

  const productTokens = allTokens.filter(
    (t) => !GENDER_WORDS.has(t) && !CATEGORY_WORDS.has(t) && !sizeTokenFragments.includes(t),
  );

  const matches = findMatchingProducts(productTokens);
  if (matches.length === 1) {
    const p = matches[0];
    return {
      text: `Yes — we've got the ${productLabel(p)} (${p.colorway}). Here's the pair you're looking for:`,
      productSlugs: [p.slug],
    };
  }
  if (matches.length > 1) {
    const names = matches.map(productLabel).join(" and the ");
    return {
      text: `A couple of pairs match that: the ${names}. Here they are:`,
      productSlugs: matches.map((p) => p.slug),
    };
  }

  const browseMatch = findBrowseMatch(allTokens, requestedSize);
  if (browseMatch) {
    if (browseMatch.items.length === 0) {
      return {
        text: `We don't have any ${browseMatch.label} pairs listed right now — check the shop for what's currently available.`,
      };
    }
    const shown = browseMatch.items.slice(0, 3);
    const more = browseMatch.items.length - shown.length;
    return {
      text: `Here's what we've got in ${browseMatch.label} right now${
        more > 0 ? ` (plus ${more} more in the shop)` : ""
      }:`,
      productSlugs: shown.map((p) => p.slug),
    };
  }

  if (looksLikeProductLookup(text)) {
    return {
      text: "I can't find that one in stock right now — every pair is one-of-one, so it may already be sold. Browse the shop to see what's currently available.",
    };
  }

  if (text.includes("size") || text.includes("fit")) {
    return {
      text: "Tell me a size number (e.g. \"do you have size 42\") and I'll check what's in stock. Otherwise, sizes are listed in EU/US on each product page.",
    };
  }
  if (text.includes("ship") || text.includes("deliver")) {
    return {
      text: "We ship nationwide across Pakistan, and local pickup is available too. Delivery usually takes 2-5 business days depending on your city.",
    };
  }
  if (text.includes("return") || text.includes("refund") || text.includes("exchange")) {
    return {
      text: "Since every pair is one-of-a-kind and pre-owned, we don't offer standard returns — message us before you buy and we'll help confirm fit and condition first.",
    };
  }
  if (
    text.includes("original") ||
    text.includes("authentic") ||
    text.includes("fake") ||
    text.includes("real")
  ) {
    return {
      text: "Every pair is checked for authenticity before it's listed — stitching, materials, and box tags included.",
    };
  }
  if (
    text.includes("pay") ||
    text.includes("price") ||
    text.includes("cost") ||
    text.includes("pkr") ||
    text.includes("rs")
  ) {
    return {
      text: "Prices are listed in PKR on each product. We accept bank transfer and cash on delivery depending on location.",
    };
  }
  if (text.includes("hi") || text.includes("hello") || text.includes("hey") || text.includes("salam")) {
    return {
      text: "Hey there! What are you looking for — a specific brand, size, or style?",
    };
  }
  if (text.includes("thank")) {
    return { text: "Anytime! Let us know if anything else comes up." };
  }

  return {
    text: "Good question — for anything specific to a pair, drop a message in the form above or reach out on Instagram and we'll get back to you personally.",
  };
}
