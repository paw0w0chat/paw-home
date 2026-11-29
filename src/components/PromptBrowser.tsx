"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { PromptCategory } from "@/lib/types";

export type PromptRow = {
  id: string;
  no: number;
  title: string;
  category: PromptCategory;
  persona?: string;
  body: string;
};

const CATS: (PromptCategory | "ALL")[] = ["ALL", "CHARACTER", "IMAGE", "SYSTEM"];
const CAT_LABEL: Record<string, string> = { ALL: "전체", CHARACTER: "CHARACTER", IMAGE: "IMAGE", SYSTEM: "SYSTEM" };
/** 상세 페이지의 "목록으로"가 검색 상태를 되살릴 수 있게 마지막 목록 주소를 남겨둔다 */
export const LIST_KEY = "paw:prompts-list";

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export function PromptBrowser({ rows }: { rows: PromptRow[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<PromptCategory | "ALL">("ALL");
  const [ready, setReady] = useState(false);

  // 주소의 ?q= &c= 로 시작 상태를 정한다 (뒤로 가기·공유 링크 대비)
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    setQ(sp.get("q") ?? "");
    const c = sp.get("c")?.toUpperCase();
    if (c && (CATS as string[]).includes(c)) setCat(c as PromptCategory);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const sp = new URLSearchParams();
    if (q.trim()) sp.set("q", q.trim());
    if (cat !== "ALL") sp.set("c", cat);
    const url = `/prompts${sp.toString() ? `?${sp}` : ""}`;
    window.history.replaceState(window.history.state, "", url);
    try {
      sessionStorage.setItem(LIST_KEY, url);
    } catch {}
  }, [q, cat, ready]);

  const hay = useMemo(() => rows.map((r) => norm(`${r.title} ${r.category} ${r.persona ?? ""} ${r.body}`)), [rows]);
  const terms = norm(q).split(" ").filter(Boolean);
  const shown = rows.filter((r, i) => (cat === "ALL" || r.category === cat) && terms.every((t) => hay[i].includes(t)));
  const countOf = (c: string) => (c === "ALL" ? rows.length : rows.filter((r) => r.category === c).length);

  return (
    <>
      <div className="prompt-tools">
        <label className="prompt-search">
          <span className="mono" aria-hidden="true">SEARCH</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="제목, 내용, 페르소나로 검색"
            aria-label="프롬프트 검색"
            autoComplete="off"
          />
          {q ? (
            <button type="button" onClick={() => setQ("")} aria-label="검색어 지우기">
              ×
            </button>
          ) : null}
        </label>
        <div className="chips" role="group" aria-label="카테고리">
          {CATS.map((c) => (
            <button type="button" key={c} aria-pressed={cat === c} onClick={() => setCat(c)}>
              {CAT_LABEL[c]} <span className="mono" style={{ fontSize: 11, fontWeight: 500, opacity: 0.7 }}>{countOf(c)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="post-meta mono" aria-live="polite">
        {terms.length || cat !== "ALL" ? `${shown.length} / ${rows.length} RESULTS` : `${rows.length} ENTRIES`}
      </div>

      {shown.length === 0 ? (
        <p className="empty">{rows.length === 0 ? "아직 공개된 프롬프트가 없어요." : "검색 결과가 없어요. 다른 낱말로 찾아보세요."}</p>
      ) : (
        <ol className="post-list">
          {shown.map((r) => (
            <li key={r.id}>
              <Link href={`/prompts/${r.id}`} className="post-row">
                <span className="post-no mono">{String(r.no).padStart(3, "0")}</span>
                <span className="post-cat mono">{r.category}</span>
                <span className="post-main">
                  <b>{r.title}</b>
                  <span>{r.body.replace(/\s+/g, " ").slice(0, 120)}</span>
                </span>
                {r.persona ? <span className="pill post-persona">{r.persona}</span> : null}
                <span className="post-go mono" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/** 상세 → 목록: 마지막으로 본 검색 상태의 목록으로 돌아간다 */
export function BackToList({ className = "btn-back" }: { className?: string }) {
  const [href, setHref] = useState("/prompts");
  useEffect(() => {
    try {
      const v = sessionStorage.getItem(LIST_KEY);
      if (v && v.startsWith("/prompts")) setHref(v);
    } catch {}
  }, []);
  return (
    <Link href={href} className={className}>
      ← 목록으로
    </Link>
  );
}
