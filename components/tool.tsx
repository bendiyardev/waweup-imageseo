"use client";

import { useCallback, useState } from "react";
import { useI18n } from "@/components/site-chrome";
import {
  analyzeImages,
  filenameOf,
  type ImageIssue,
  type ImageReport,
} from "@/lib/imageseo";
import type { DictKey } from "@/lib/dict";

type FetchResponse = {
  finalUrl?: string;
  html?: string;
  error?: string;
};

const LEVEL_CLS: Record<ImageIssue["level"], string> = {
  pass: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  warning:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  error:
    "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  info: "border-border bg-hover text-secondary",
};

function interpolate(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k: string) =>
    values[k] !== undefined ? String(values[k]) : `{${k}}`
  );
}

export default function Tool() {
  const { t } = useI18n();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<ImageReport | null>(null);

  const inspect = useCallback(async () => {
    let target = url.trim();
    if (target.length === 0) return;
    if (!/^https?:\/\//i.test(target)) target = `https://${target}`;
    setError(null);
    setLoading(true);
    setReport(null);
    try {
      const res = await fetch(`/api/fetch?url=${encodeURIComponent(target)}`, {
        signal: AbortSignal.timeout(45000),
        cache: "no-store",
      });
      if (res.status === 429) {
        setError(t("errRateLimited"));
        return;
      }
      const json = (await res.json()) as FetchResponse;
      if (res.status === 400) {
        setError(
          json.error === "private_ip" || json.error === "blocked_host"
            ? t("errBlocked")
            : t("errInvalid")
        );
        return;
      }
      if (res.status === 422) {
        setError(t("errNotHtml"));
        return;
      }
      if (!res.ok || json.html === undefined || json.finalUrl === undefined) {
        setError(t("errNetwork"));
        return;
      }
      setReport(analyzeImages(json.html, json.finalUrl));
    } catch {
      setError(t("errNetwork"));
    } finally {
      setLoading(false);
    }
  }, [url, t]);

  const inputCls =
    "h-10 w-full rounded-lg border border-border bg-card px-3 font-mono text-[13px] text-foreground outline-none transition-colors focus:border-muted";

  return (
    <div className="w-full rounded-2xl border border-border bg-card p-[18px] sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void inspect();
        }}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <div className="flex-1">
          <label className="text-[11px] font-medium uppercase tracking-wide text-muted">
            {t("urlLabel")}
          </label>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={t("urlPlaceholder")}
            className={`${inputCls} mt-1.5`}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            inputMode="url"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading || url.trim().length === 0}
            className="h-10 w-full rounded-lg bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50 sm:w-auto"
          >
            {loading ? t("checking") : t("check")}
          </button>
        </div>
      </form>

      {error ? (
        <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          {error}
        </p>
      ) : null}

      {report ? (
        <div className="mt-5 space-y-3">
          <div className="rounded-lg border border-border p-3">
            <h3 className="text-[11px] font-medium uppercase tracking-wide text-muted">
              {t("findingsTitle")}
            </h3>
            <div className="mt-2 space-y-1.5">
              {report.issues.map((issue, i) => (
                <p
                  key={`${issue.id}-${i}`}
                  className={`break-words rounded-md border px-2.5 py-1.5 text-[12px] leading-relaxed ${LEVEL_CLS[issue.level]}`}
                >
                  {interpolate(t(issue.id as DictKey), issue.values)}
                </p>
              ))}
            </div>
          </div>

          {report.rows.length > 0 ? (
            <div className="rounded-lg border border-border p-3">
              <h3 className="text-[11px] font-medium uppercase tracking-wide text-muted">
                {t("imagesTitle")} ({report.rows.length})
              </h3>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-[12px]">
                  <thead>
                    <tr className="text-[11px] uppercase tracking-wide text-muted">
                      <th className="pb-1 pr-3 font-medium">{t("colImage")}</th>
                      <th className="pb-1 pr-3 font-medium">{t("colAlt")}</th>
                      <th className="pb-1 pr-3 font-medium">{t("colDims")}</th>
                      <th className="pb-1 font-medium">{t("colFlags")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {report.rows.map((row, i) => (
                      <tr key={i} className="align-top">
                        <td className="max-w-[200px] break-all py-1.5 pr-3 font-mono text-foreground">
                          {filenameOf(row.src) || row.src}
                        </td>
                        <td className="max-w-[160px] break-words py-1.5 pr-3">
                          {row.alt === null ? (
                            <span className="rounded bg-red-50 px-1.5 py-0.5 text-[11px] font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
                              {t("altMissingBadge")}
                            </span>
                          ) : row.alt === "" ? (
                            <span className="rounded bg-hover px-1.5 py-0.5 text-[11px] text-muted">
                              {t("altEmptyBadge")}
                            </span>
                          ) : (
                            <span className="text-secondary">{row.alt}</span>
                          )}
                        </td>
                        <td className="whitespace-nowrap py-1.5 pr-3 font-mono text-secondary">
                          {row.width && row.height
                            ? `${row.width}×${row.height}`
                            : "—"}
                        </td>
                        <td className="py-1.5">
                          <span className="flex flex-wrap gap-1">
                            {row.srcset ? (
                              <span className="rounded bg-hover px-1.5 py-0.5 font-mono text-[10px] text-secondary">
                                srcset
                              </span>
                            ) : null}
                            {row.loading === "lazy" ? (
                              <span className="rounded bg-hover px-1.5 py-0.5 font-mono text-[10px] text-secondary">
                                lazy
                              </span>
                            ) : null}
                            {row.filenameIssue ? (
                              <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                {row.filenameIssue === "generic"
                                  ? t("genericName")
                                  : t("opaqueName")}
                              </span>
                            ) : null}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <p className="mt-4 text-[12px] leading-relaxed text-muted">
        {t("scopeNote")}
      </p>
    </div>
  );
}
