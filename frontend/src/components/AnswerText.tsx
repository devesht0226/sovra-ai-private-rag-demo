"use client";

/** Renders **bold** segments from API markdown-ish strings */
export function AnswerText({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-200">
      {lines.map((line, i) => (
        <p key={i} className={line.startsWith("- ") ? "ml-1" : ""}>
          <LineParts line={line} />
        </p>
      ))}
    </div>
  );
}

function LineParts({ line }: { line: string }) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, j) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={j} className="text-white font-semibold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
          return (
            <em key={j} className="text-sovra-muted not-italic text-xs">
              {part.slice(1, -1)}
            </em>
          );
        }
        return <span key={j}>{part}</span>;
      })}
    </>
  );
}
