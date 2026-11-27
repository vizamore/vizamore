import type { ReactNode } from "react";
import { Info } from "@vizamore/ui/icons";
import { PageIntro } from "@/components/site/page-intro";

export function LegalPage({
  href,
  title,
  updated,
  intro,
  sections,
}: {
  href: string;
  title: string;
  updated: string;
  intro: ReactNode;
  sections: { id: string; title: string; body: ReactNode }[];
}) {
  return (
    <>
      <PageIntro crumbs={[{ href, label: title }]} title={title} lead={intro}>
        <p className="mt-4 font-data text-sm font-semibold text-ink-600">Last updated {updated}</p>
        <p className="mt-5 flex max-w-2xl gap-2.5 rounded-md bg-warning-bg px-4 py-3 text-sm text-warning">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          Draft for review. Items in [brackets] are placeholders, and this text should be checked by a UAE-qualified lawyer before launch.
        </p>
      </PageIntro>
      <div className="container-vz grid gap-12 pb-24 lg:grid-cols-[16rem_1fr]">
        <nav aria-label="On this page" className="hidden lg:block">
          <ol className="sticky top-28 space-y-2.5 text-[0.95rem]">
            <li className="pb-1 text-sm font-bold text-ink-600">On this page</li>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-ink-700 hover:text-sky-700">
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="prose-vz">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-28">
              <h2>{s.title}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
