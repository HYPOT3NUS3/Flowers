import type { LegalDoc } from "@/content/legal";

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <article className="container-shell py-10 md:py-16">
      <h1 className="page-title">{doc.title}</h1>
      <p className="mt-3 text-sm text-graphite">{doc.updated}</p>
      <p className="mt-8 max-w-[68ch] leading-7">{doc.intro}</p>
      <div className="mt-10 grid max-w-[68ch] gap-9">
        {doc.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="checkout-heading">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-3 leading-7 text-graphite">{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
