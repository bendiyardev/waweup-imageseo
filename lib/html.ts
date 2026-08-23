// Dependency-free HTML extraction for SEO analysis. A quote-aware tag scanner
// (not a full DOM) — robust enough for meta/link/anchor/image extraction while
// staying tiny. Pure functions — fully unit-testable.

export type Attrs = Record<string, string>;

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function decodeEntities(input: string): string {
  return input.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, body: string) => {
    if (body.startsWith("#x") || body.startsWith("#X")) {
      const code = parseInt(body.slice(2), 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    if (body.startsWith("#")) {
      const code = parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return NAMED_ENTITIES[body.toLowerCase()] ?? m;
  });
}

export function stripComments(html: string): string {
  return html.replace(/<!--[\s\S]*?-->/g, "");
}

export function parseAttrs(tagBody: string): Attrs {
  const attrs: Attrs = {};
  const re =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(tagBody)) !== null) {
    const key = m[1].toLowerCase();
    if (key in attrs) continue;
    attrs[key] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "");
  }
  return attrs;
}

type RawTag = { attrs: Attrs; start: number; end: number };

/** Scan for opening tags of `name`, respecting quoted attribute values. */
export function scanTags(html: string, name: string): RawTag[] {
  const out: RawTag[] = [];
  const lower = html.toLowerCase();
  const needle = `<${name.toLowerCase()}`;
  let i = 0;
  for (;;) {
    const start = lower.indexOf(needle, i);
    if (start === -1) break;
    const after = lower[start + needle.length];
    if (after !== undefined && !/[\s/>]/.test(after)) {
      i = start + needle.length;
      continue;
    }
    // Scan to the closing '>' outside quotes.
    let j = start + needle.length;
    let quote: string | null = null;
    while (j < html.length) {
      const ch = html[j];
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === ">") {
        break;
      }
      j++;
    }
    const body = html.slice(start + needle.length, j).replace(/\/$/, "");
    out.push({ attrs: parseAttrs(body), start, end: j + 1 });
    i = j + 1;
  }
  return out;
}

export function findTags(html: string, name: string): Attrs[] {
  return scanTags(html, name).map((t) => t.attrs);
}

export type TagWithContent = { attrs: Attrs; content: string };

export function findTagsWithContent(
  html: string,
  name: string
): TagWithContent[] {
  const out: TagWithContent[] = [];
  const lower = html.toLowerCase();
  const closing = `</${name.toLowerCase()}`;
  for (const tag of scanTags(html, name)) {
    const closeIdx = lower.indexOf(closing, tag.end);
    if (closeIdx === -1) continue;
    out.push({
      attrs: tag.attrs,
      content: html.slice(tag.end, closeIdx),
    });
  }
  return out;
}

export function textContent(fragment: string): string {
  return decodeEntities(fragment.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

export type MetaTag = {
  name: string | null;
  property: string | null;
  httpEquiv: string | null;
  content: string;
};

export type LinkTag = {
  rel: string;
  href: string;
  hreflang: string | null;
  attrs: Attrs;
};

export type AnchorTag = {
  href: string;
  text: string;
  rel: string | null;
  attrs: Attrs;
};

export type PageData = {
  title: string | null;
  metas: MetaTag[];
  links: LinkTag[];
  anchors: AnchorTag[];
  images: Attrs[];
  headings: Record<"h1" | "h2" | "h3" | "h4" | "h5" | "h6", string[]>;
  jsonLdBlocks: string[];
  base: string | null;
};

export function extractPage(rawHtml: string): PageData {
  const html = stripComments(rawHtml);

  const titleTag = findTagsWithContent(html, "title")[0];
  const title = titleTag ? textContent(titleTag.content) : null;

  const metas: MetaTag[] = findTags(html, "meta").map((a) => ({
    name: a["name"]?.toLowerCase() ?? null,
    property: a["property"]?.toLowerCase() ?? null,
    httpEquiv: a["http-equiv"]?.toLowerCase() ?? null,
    content: a["content"] ?? "",
  }));

  const links: LinkTag[] = findTags(html, "link")
    .filter((a) => a["rel"])
    .map((a) => ({
      rel: a["rel"].toLowerCase().trim(),
      href: a["href"] ?? "",
      hreflang: a["hreflang"] ?? null,
      attrs: a,
    }));

  const anchors: AnchorTag[] = findTagsWithContent(html, "a")
    .filter((t) => t.attrs["href"] !== undefined)
    .map((t) => ({
      href: t.attrs["href"],
      text: textContent(t.content).slice(0, 200),
      rel: t.attrs["rel"]?.toLowerCase() ?? null,
      attrs: t.attrs,
    }));

  const images = findTags(html, "img");

  const headings = {
    h1: [] as string[],
    h2: [] as string[],
    h3: [] as string[],
    h4: [] as string[],
    h5: [] as string[],
    h6: [] as string[],
  };
  for (const level of ["h1", "h2", "h3", "h4", "h5", "h6"] as const) {
    headings[level] = findTagsWithContent(html, level).map((t) =>
      textContent(t.content).slice(0, 300)
    );
  }

  const jsonLdBlocks = findTagsWithContent(html, "script")
    .filter(
      (t) => (t.attrs["type"] ?? "").toLowerCase().trim() === "application/ld+json"
    )
    .map((t) => t.content.trim());

  const baseTag = findTags(html, "base").find((a) => a["href"]);
  const base = baseTag ? baseTag["href"] : null;

  return { title, metas, links, anchors, images, headings, jsonLdBlocks, base };
}

export function metaByName(page: PageData, name: string): string | null {
  const m = page.metas.find((x) => x.name === name.toLowerCase());
  return m ? m.content : null;
}

export function metaByProperty(page: PageData, prop: string): string | null {
  const m = page.metas.find((x) => x.property === prop.toLowerCase());
  return m ? m.content : null;
}

export function linksByRel(page: PageData, rel: string): LinkTag[] {
  return page.links.filter((l) =>
    l.rel.split(/\s+/).includes(rel.toLowerCase())
  );
}

export function resolveUrl(href: string, base: string): string | null {
  try {
    return new URL(href, base).toString();
  } catch {
    return null;
  }
}

export function isInternalLink(href: string, baseUrl: string): boolean | null {
  const resolved = resolveUrl(href, baseUrl);
  if (resolved === null) return null;
  try {
    const a = new URL(resolved);
    const b = new URL(baseUrl);
    if (a.protocol !== "http:" && a.protocol !== "https:") return null;
    const strip = (h: string) => h.replace(/^www\./, "");
    return strip(a.hostname) === strip(b.hostname);
  } catch {
    return null;
  }
}
