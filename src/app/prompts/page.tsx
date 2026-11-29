import type { Metadata } from "next";
import { getPrompts } from "@/lib/content";
import { PromptBrowser, type PromptRow } from "@/components/PromptBrowser";

export const metadata: Metadata = { title: "PROMPTS" };
export const revalidate = 300;

// 기본 분류. 관리자에서 새 분류를 만들면 그 뒤에 자동으로 붙는다.
const BASE_CATEGORIES = ["OOC", "IMAGE"];

export default async function PromptsPage() {
  const prompts = await getPrompts();

  const rows: PromptRow[] = prompts.map((p, i) => ({
    id: p.id,
    no: i + 1,
    title: p.title,
    category: String(p.category ?? "").trim() || "기타",
    body: p.body ?? "",
  }));
  const categories = [...new Set([...BASE_CATEGORIES, ...rows.map((r) => r.category)])];

  return (
    <div className="container">
      <section className="page-title">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span className="label" style={{ fontSize: 12 }}>{categories.join(" · ")} — SHARED BY PAWCAT</span>
          <h1 className="display">PROMPTS</h1>
        </div>
        <div className="page-count">ENTRIES<span className="display">{String(prompts.length).padStart(2, "0")}</span></div>
      </section>

      <PromptBrowser rows={rows} categories={categories} />
    </div>
  );
}
