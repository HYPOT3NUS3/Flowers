import type { CSSProperties } from "react";

/**
 * Hero headline: the place name is set in italic as an accent, and the words rise one after another
 * on load. `breakBeforeAccent` starts the place name on its own line (two-line headline).
 * Plain HTML and CSS (app/globals.css, .hero-word), so it never waits for scripts.
 */
export function HeroTitle({ text, accent = "", breakBeforeAccent = false, className = "" }: { text: string; accent?: string; breakBeforeAccent?: boolean; className?: string }) {
  const at = accent ? text.indexOf(accent) : -1;
  const parts = at < 0 ? [{ text, accent: false }] : [
    { text: text.slice(0, at), accent: false },
    { text: accent, accent: true },
    { text: text.slice(at + accent.length), accent: false }
  ];
  const pieces = parts.flatMap((part) => part.text.split(/(\s+)/).filter(Boolean).map((word) => ({ word, accent: part.accent })));
  return (
    <h1 className={className}>
      {pieces.map(({ word, accent: italic }, index) => {
        if (!word.trim()) return breakBeforeAccent && pieces[index + 1]?.accent && !pieces[index - 1]?.accent ? <br key={index} /> : " ";
        const Tag = italic ? "em" : "span";
        return <Tag key={index} className="hero-word" style={{ "--i": Math.floor(index / 2) } as CSSProperties}>{word}</Tag>;
      })}
    </h1>
  );
}
