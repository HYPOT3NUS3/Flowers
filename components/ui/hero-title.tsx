import type { CSSProperties } from "react";

/**
 * Hero headline: the place name is set in italic as an accent, and the words rise one after another
 * on load. Plain HTML and CSS (app/globals.css, .hero-word), so it never waits for scripts.
 */
export function HeroTitle({ text, accent = "", className = "" }: { text: string; accent?: string; className?: string }) {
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
        if (!word.trim()) return " ";
        const Tag = italic ? "em" : "span";
        return <Tag key={index} className="hero-word" style={{ "--i": Math.floor(index / 2) } as CSSProperties}>{word}</Tag>;
      })}
    </h1>
  );
}
