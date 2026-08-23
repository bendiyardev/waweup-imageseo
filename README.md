# ImageSEO — imageseo.waweup.com

Inspect image SEO signals on a page — alt text coverage, width/height,
srcset/sizes, lazy loading, filenames, og:image and structured-data image
references. Part of the WaweUp tool family.

- HTML-only analysis: image bodies are never downloaded, no computer vision
- Alt coverage with decorative (empty alt) awareness
- CLS signal: missing width/height detection
- Generic/opaque filename detection (IMG_1234, long hashes)
- SSRF-protected, rate-limited server fetch; analysis runs client-side

## Environment

Optional shared Upstash Redis for rate limiting
(`KV_REST_API_URL` / `KV_REST_API_TOKEN`). Works without it.

## Development

```bash
pnpm install
pnpm dev
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

## Deployment

Deployed on Vercel as `waweup-imageseo` → https://imageseo.waweup.com
