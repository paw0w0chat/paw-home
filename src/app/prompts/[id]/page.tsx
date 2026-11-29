import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPersonas, getPrompt, getPrompts } from "@/lib/content";
import { CopyButton } from "@/components/CopyButton";
import { BackToList } from "@/components/PromptBrowser";

// 관리자 저장 시 즉시 갱신되고, 그 외에는 5분마다 다시 읽는다
export const revalidate = 300;

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getPrompts()).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getPrompt((await params).id);
  return { title: p ? `${p.title} · PROMPTS` : "PROMPTS" };
}

export default async function PromptDetailPage({ params }: Props) {
  const { id } = await params;
  const [prompt, all, personas] = await Promise.all([getPrompt(id), getPrompts(), getPersonas()]);
  if (!prompt) notFound();

  const no = all.findIndex((p) => p.id === prompt.id) + 1;
  const persona = personas.find((p) => p.id === prompt.personaId);

  return (
    <div className="container">
      <nav className="post-nav" aria-label="프롬프트 이동">
        <BackToList />
        <span className="mono muted" style={{ fontSize: 12 }}>
          PROMPT No. {String(no || 0).padStart(3, "0")}
        </span>
      </nav>

      <header className="post-head">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <span className="tag tag-solid">{prompt.category}</span>
          {persona ? (
            <Link href={`/personas/${persona.id}`} className="pill" style={{ textDecoration: "none" }}>
              {persona.nameKo} →
            </Link>
          ) : null}
        </div>
        <h1>{prompt.title}</h1>
      </header>

      <article className="sheet prompt-sheet">
        <div className="sheet-head">
          <span>PROMPT</span>
          <CopyButton text={prompt.body} label="COPY PROMPT" />
        </div>
        <pre>{prompt.body}</pre>
      </article>

      <div className="post-foot">
        <BackToList />
        <CopyButton text={prompt.body} label="복사하기" />
      </div>
    </div>
  );
}
