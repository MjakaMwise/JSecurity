import { Fragment } from "react";
import type { ReactNode } from "react";

/** **bold** and [text](https://...). Everything else stays the text it is. */
const inline = (text: string): ReactNode[] =>
  text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/).map((part, i) => {
    const bold = /^\*\*([^*]+)\*\*$/.exec(part);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    const link = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>;
    return <Fragment key={i}>{part}</Fragment>;
  });

type Block = { kind: "h2" | "ul" | "p"; lines: string[] };

const toBlocks = (text: string): Block[] => {
  const blocks: Block[] = [];
  let open: Block | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const kind = /^#{1,6}\s/.test(line) ? "h2" : /^[-*]\s/.test(line) ? "ul" : "p";
    if (!line) {
      open = null;
      continue;
    }
    if (!open || open.kind !== kind || kind === "h2") {
      open = { kind, lines: [] };
      blocks.push(open);
    }
    open.lines.push(kind === "p" ? line : line.replace(/^(#{1,6}|[-*])\s+/, ""));
  }
  return blocks;
};

/**
 * Shows a text that somebody wrote in the admin area: paragraphs, ## headings, - lists, **bold** and links.
 * HTML in it is shown as plain text and never runs.
 */
const RichText = ({ text }: { text: string }) => (
  <article className="site-prose">
    {toBlocks(text).map(({ kind, lines }, i) => {
      if (kind === "h2") return <h2 key={i}>{inline(lines[0])}</h2>;
      if (kind === "ul") return <ul key={i}>{lines.map((line, n) => <li key={n}>{inline(line)}</li>)}</ul>;
      return (
        <p key={i}>
          {lines.map((line, n) => (
            <Fragment key={n}>
              {n > 0 && <br />}
              {inline(line)}
            </Fragment>
          ))}
        </p>
      );
    })}
  </article>
);

export default RichText;
