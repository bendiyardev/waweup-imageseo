import { readBodyLimited, safeFetch, SafeFetchError } from "@/lib/safe-fetch";
import { clientIp, rateLimit, rateLimitResponse } from "@/lib/rate-limit";

const MAX_HTML_BYTES = 2 * 1024 * 1024; // 2 MB

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const target = url.searchParams.get("url") ?? "";

  const limit = await rateLimit("imageseo", clientIp(req), 10, 60);
  if (!limit.ok) return rateLimitResponse(limit);

  try {
    const { response, finalUrl, hops } = await safeFetch(target, {
      maxRedirects: 5,
      timeoutMs: 12000,
    });
    const contentType = response.headers.get("content-type") ?? "";
    if (
      response.status === 200 &&
      !/text\/html|application\/xhtml\+xml/i.test(contentType)
    ) {
      await response.body?.cancel().catch(() => undefined);
      return Response.json({ error: "not_html", contentType }, { status: 422 });
    }
    const { text, truncated } = await readBodyLimited(response, MAX_HTML_BYTES);
    return Response.json(
      {
        finalUrl,
        status: response.status,
        redirects: hops.length - 1,
        headers: {
          "content-type": contentType,
          "x-robots-tag": response.headers.get("x-robots-tag"),
          link: response.headers.get("link"),
        },
        html: text,
        truncated,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof SafeFetchError) {
      return Response.json({ error: err.code }, { status: 400 });
    }
    return Response.json({ error: "fetch_failed" }, { status: 502 });
  }
}
