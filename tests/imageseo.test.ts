import { describe, expect, it } from "vitest";
import {
  analyzeImages,
  classifyFilename,
  filenameOf,
} from "@/lib/imageseo";

const URL_ = "https://example.com/page";

describe("filename helpers", () => {
  it("extracts filenames", () => {
    expect(filenameOf("/img/red-shoes.jpg?v=2")).toBe("red-shoes.jpg");
    expect(filenameOf("https://cdn.example/a/b/photo.png#x")).toBe("photo.png");
  });

  it("classifies generic and opaque names", () => {
    expect(classifyFilename("/IMG_1234.jpg")).toBe("generic");
    expect(classifyFilename("/dsc0042.jpg")).toBe("generic");
    expect(classifyFilename("/9f8e7d6c5b4a39281706f5e4d3c2b1a0.webp")).toBe("opaque");
    expect(classifyFilename("/red-running-shoes.jpg")).toBeNull();
  });
});

describe("analyzeImages", () => {
  it("reports full alt coverage and dimensions", () => {
    const html = `<html><head><meta property="og:image" content="https://example.com/og.png"></head><body>
      <img src="/a.jpg" alt="A" width="100" height="80">
      <img src="/b.jpg" alt="" width="50" height="50">
    </body></html>`;
    const r = analyzeImages(html, URL_);
    expect(r.issues.some((i) => i.id === "alt_all")).toBe(true);
    expect(r.issues.some((i) => i.id === "alt_empty")).toBe(true);
    expect(r.issues.some((i) => i.id === "dimensions_ok")).toBe(true);
    expect(r.issues.some((i) => i.id === "og_image_ok")).toBe(true);
  });

  it("flags missing alt and dimensions", () => {
    const html = `<html><body><img src="/a.jpg"><img src="/b.jpg" alt="B"></body></html>`;
    const r = analyzeImages(html, URL_);
    const missing = r.issues.find((i) => i.id === "alt_missing")!;
    expect(missing.values["missing"]).toBe(1);
    expect(r.issues.some((i) => i.id === "no_dimensions")).toBe(true);
    expect(r.issues.some((i) => i.id === "og_image_missing")).toBe(true);
  });

  it("detects srcset, sizes and lazy loading", () => {
    const html = `<html><body>
      <img src="/a.jpg" alt="a" srcset="/a-2x.jpg 2x" loading="lazy" width="1" height="1">
      <img src="/b.jpg" alt="b" srcset="/b-2x.jpg 2x" sizes="100vw" width="1" height="1">
    </body></html>`;
    const r = analyzeImages(html, URL_);
    expect(r.issues.some((i) => i.id === "srcset_used")).toBe(true);
    expect(
      r.issues.find((i) => i.id === "srcset_no_sizes")?.values["count"]
    ).toBe(1);
    expect(r.issues.some((i) => i.id === "lazy_used")).toBe(true);
  });

  it("collects structured-data image references", () => {
    const html = `<html><head><script type="application/ld+json">
      {"@context":"https://schema.org","@type":"Article","image":["https://example.com/1.jpg"],"publisher":{"@type":"Organization","logo":{"@type":"ImageObject","url":"https://example.com/logo.png"}}}
    </script></head><body><img src="/x.jpg" alt="x" width="1" height="1"></body></html>`;
    const r = analyzeImages(html, URL_);
    expect(r.structuredDataImages).toContain("https://example.com/1.jpg");
    expect(r.issues.some((i) => i.id === "sd_images")).toBe(true);
  });

  it("handles pages without images", () => {
    const r = analyzeImages("<html><body><p>text</p></body></html>", URL_);
    expect(r.issues.some((i) => i.id === "no_images")).toBe(true);
  });
});
