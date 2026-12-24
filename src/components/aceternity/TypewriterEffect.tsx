import { useEffect, useState } from "react";

interface TypewriterEffectProps {
  words: { text: string; className?: string }[];
  className?: string;
  cursorClassName?: string;
}

const TypewriterEffect = ({ words, className = "", cursorClassName = "" }: TypewriterEffectProps) => {
  const length = words.map((w) => w.text).join(" ").length;
  const [typed, setTyped] = useState(0);
  const done = typed >= length;

  useEffect(() => {
    if (done) return;
    const timeout = setTimeout(() => setTyped(typed + 1), 50);
    return () => clearTimeout(timeout);
  }, [typed, done]);

  const cursor = (
    <span className="relative">
      <span
        className={`absolute left-1 top-1/2 -translate-y-1/2 w-[3px] h-[1em] ${cursorClassName} ${done ? "animate-pulse" : ""}`}
        style={{ background: "#00D4FF" }}
      />
    </span>
  );

  // The whole text is there from the start and only invisible, so nothing below it moves while it is typed.
  let start = 0;
  return (
    <span className={className}>
      {words.map((word, i) => {
        const shown = Math.min(Math.max(typed - start, 0), word.text.length);
        const isTyping = typed >= start && typed <= start + word.text.length;
        start += word.text.length + 1; // +1 for the space
        return (
          <span key={i}>
            <span className={word.className}>
              {word.text.slice(0, shown)}
              {isTyping && cursor}
              {shown < word.text.length && <span className="opacity-0">{word.text.slice(shown)}</span>}
            </span>
            {i < words.length - 1 && " "}
          </span>
        );
      })}
    </span>
  );
};

export default TypewriterEffect;
