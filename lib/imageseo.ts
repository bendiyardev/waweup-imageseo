// Image SEO analysis over page HTML only — no image bodies are downloaded and
// no computer vision runs. Pure functions.

import { extractPage, metaByProperty, resolveUrl } from "@/lib/html";

export type ImageRow = {
  src: string;
  resolved: string | null;
  alt: string | null; // null = attribute missing entirely
  width: string | null;
  height: string | null;
  srcset: boolean;
  sizes: boolean;
  loading: string | null;
  filenameIssue: "generic" | "opaque" | null;
};

export type ImageIssue = {
  id: string;
  level: "pass" | "warning" | "error" | "info";
  values: Record<string, string | number>;
};

export type ImageReport = {
  rows: ImageRow[];
  issues: ImageIssue[];
  ogImage: string | null;
  structuredDataImages: string[];
};

const GENERIC_NAMES =
  /^(img|image|photo|pic|picture|untitled|screenshot|scr|dsc|dscn|dcim|unnamed)[-_]?\d*$/i;

export function filenameOf(src: string): string {
  const clean = src.split(/[?#]/)[0];
  const last = clean.split("/").pop() ?? "";
  return last;
}

export function classifyFilename(src: string): "generic" | "opaque" | null {
  const file = filenameOf(src);
  if (file.length === 0) return null;
  const stem = file.replace(/\.[a-z0-9]+$/i, "");
  if (stem.length === 0) return null;
  if (GENERIC_NAMES.test(stem)) return "generic";
  // Long hex/base64-ish hashes with no separators tell users and engines nothing.
  if (/^[a-f0-9]{16,}$/i.test(stem) || (/^[A-Za-z0-9_-]{20,}$/.test(stem) && !/[-_]/.test(stem))) {
    return "opaque";
  }
  return null;
}

export function analyzeImages(html: string, finalUrl: string): ImageReport {
  const page = extractPage(html);
  const base = page.base ?? finalUrl;
  const issues: ImageIssue[] = [];

  const rows: ImageRow[] = page.images
    .filter((a) => a["src"] !== undefined || a["srcset"] !== undefined)
    .map((a) => {
      const src = a["src"] ?? "";
      return {
        src,
        resolved: src ? resolveUrl(src, base) : null,
        alt: a["alt"] !== undefined ? a["alt"] : null,
        width: a["width"] ?? null,
        height: a["height"] ?? null,
        srcset: a["srcset"] !== undefined,
        sizes: a["sizes"] !== undefined,
        loading: a["loading"] ?? null,
        filenameIssue: src ? classifyFilename(src) : null,
      };
    });

  const total = rows.length;
  if (total === 0) {
    issues.push({ id: "no_images", level: "info", values: {} });
  } else {
    const missingAlt = rows.filter((r) => r.alt === null).length;
    const emptyAlt = rows.filter((r) => r.alt === "").length;
    if (missingAlt === 0) {
      issues.push({ id: "alt_all", level: "pass", values: { total, emptyAlt } });
    } else {
      issues.push({
        id: "alt_missing",
        level: missingAlt > total / 2 ? "error" : "warning",
        values: { missing: missingAlt, total },
      });
    }
    if (emptyAlt > 0) {
      issues.push({ id: "alt_empty", level: "info", values: { count: emptyAlt } });
    }

    const noDims = rows.filter((r) => r.width === null || r.height === null).length;
    if (noDims > 0) {
      issues.push({ id: "no_dimensions", level: "warning", values: { count: noDims, total } });
    } else {
      issues.push({ id: "dimensions_ok", level: "pass", values: { total } });
    }

    const withSrcset = rows.filter((r) => r.srcset).length;
    if (withSrcset > 0) {
      issues.push({ id: "srcset_used", level: "pass", values: { count: withSrcset, total } });
      const srcsetNoSizes = rows.filter((r) => r.srcset && !r.sizes).length;
      if (srcsetNoSizes > 0) {
        issues.push({ id: "srcset_no_sizes", level: "info", values: { count: srcsetNoSizes } });
      }
    } else {
      issues.push({ id: "no_srcset", level: "info", values: {} });
    }

    const lazy = rows.filter((r) => r.loading === "lazy").length;
    if (lazy > 0) {
      issues.push({ id: "lazy_used", level: "pass", values: { count: lazy, total } });
    } else if (total > 3) {
      issues.push({ id: "no_lazy", level: "info", values: { total } });
    }

    const badNames = rows.filter((r) => r.filenameIssue !== null).length;
    if (badNames > 0) {
      issues.push({ id: "bad_filenames", level: "info", values: { count: badNames } });
    }
  }

  const ogImage = metaByProperty(page, "og:image");
  if (ogImage) {
    issues.push({ id: "og_image_ok", level: "pass", values: {} });
  } else {
    issues.push({ id: "og_image_missing", level: "warning", values: {} });
  }

  // Structured-data image references
  const structuredDataImages: string[] = [];
  for (const block of page.jsonLdBlocks) {
    try {
      const parsed = JSON.parse(block) as unknown;
      const collect = (node: unknown) => {
        if (Array.isArray(node)) {
          node.forEach(collect);
          return;
        }
        if (node && typeof node === "object") {
          for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
            if (key === "image" || key === "logo" || key === "thumbnailUrl") {
              if (typeof value === "string") structuredDataImages.push(value);
              else if (Array.isArray(value)) {
                for (const v of value) {
                  if (typeof v === "string") structuredDataImages.push(v);
                  else collect(v);
                }
              } else collect(value);
            } else if (key === "url" && structuredDataImages.length === 0) {
              // skip — plain url keys are not image references
            } else if (typeof value === "object" && value !== null) {
              collect(value);
            }
          }
        }
      };
      collect(parsed);
    } catch {
      // invalid JSON-LD ignored here (SEOScan covers it)
    }
  }
  if (structuredDataImages.length > 0) {
    issues.push({
      id: "sd_images",
      level: "info",
      values: { count: structuredDataImages.length },
    });
  }

  return { rows, issues, ogImage, structuredDataImages };
}
