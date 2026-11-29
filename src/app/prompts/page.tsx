import type { Metadata } from "next";
import { getPersonas, getPrompts } from "@/lib/content";
import { PromptBrowser, type PromptRow } from "@/components/PromptBrowser";

export const metadata: Metadata = { title: "PROMPTS" };
export const revalidate = 300;

export default async function PromptsPage() {
  const [prompts, personas] = await Promise.all([getPrompts(), getPersonas()]);
  const personaName = (id?: string) => personas.find((p) => p.id === id)?.nameKo;

  const rows: PromptRow[] = prompts.map((p, i) => ({
    id: p.id,
    no: i + 1,
    title: p.title,
    category: p.category,
    persona: personaName(p.personaId),
    body: p.body ?? "",
  }));

  return (
    <div className="container">
      <section className="page-title">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <span className="label" style={{ fontSize: 12 }}>CHARACTER · IMAGE · SYSTEM</span>
          <h1 className="display">PROMPTS</h1>
        </div>
        <div className="page-count">ENTRIES<span className="display">{String(prompts.length).padStart(2, "0")}</span></div>
      </section>

      <PromptBrowser rows={rows} />
    </div>
  );
}
