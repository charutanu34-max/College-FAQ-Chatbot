import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#181A1F]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono-tabular text-[0.875em] px-1.5 py-0.5 rounded bg-[#F4F3EF] text-[#1B3B6F]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function RichText({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];
  let listType: "ul" | "ol" | null = null;

  const flushList = (keyBase: number) => {
    if (listItems.length === 0 || !listType) return;
    if (listType === "ul") {
      blocks.push(
        <ul
          key={`ul-${keyBase}`}
          className="list-disc pl-5 space-y-1.5 text-[15px] leading-relaxed text-[#2D3139]"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    } else {
      blocks.push(
        <ol
          key={`ol-${keyBase}`}
          className="list-decimal pl-5 space-y-1.5 text-[15px] leading-relaxed text-[#2D3139]"
        >
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(index);
      return;
    }

    if (line.startsWith("### ") || line.startsWith("## ") || line.startsWith("# ")) {
      flushList(index);
      const clean = line.replace(/^#{1,3}\s+/, "");
      blocks.push(
        <p key={`h-${index}`} className="font-semibold text-[15px] text-[#181A1F] pt-1">
          {renderInline(clean)}
        </p>
      );
      return;
    }

    if (/^[-*•]\s+/.test(line)) {
      if (listType !== "ul") {
        flushList(index);
        listType = "ul";
      }
      listItems.push(line.replace(/^[-*•]\s+/, ""));
      return;
    }

    if (/^\d+\.\s+/.test(line)) {
      if (listType !== "ol") {
        flushList(index);
        listType = "ol";
      }
      listItems.push(line.replace(/^\d+\.\s+/, ""));
      return;
    }

    flushList(index);
    blocks.push(
      <p key={`p-${index}`} className="text-[15px] leading-relaxed text-[#2D3139]">
        {renderInline(line)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className="space-y-2.5">{blocks}</div>;
}
