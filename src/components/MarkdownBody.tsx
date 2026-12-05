import type { ReactNode } from 'react';

interface MarkdownBodyProps {
  content: string;
  dropcap?: boolean;
}

function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[REDACTED\])/g);
  return tokens.map((token, i) => {
    if (token === '[REDACTED]') {
      return (
        <span
          key={i}
          className="inline-block bg-[#173620] text-[#39ff72] font-mono text-xs px-1.5 py-0.5 tracking-wider"
          title="Scrubbed by @_Sync relay"
        >
          [REDACTED]
        </span>
      );
    }
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-[#e6ffed]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return (
        <em key={i} className="italic text-[#a7e3b9]">
          {token.slice(1, -1)}
        </em>
      );
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code
          key={i}
          className="font-mono text-[0.9em] text-[#38bdf8] bg-[#0b1810] border border-[#173620] px-1.5 py-0.5"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return token;
  });
}

export function MarkdownBody({ content, dropcap = false }: MarkdownBodyProps) {
  const blocks = content
    .split(/\n\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  let usedFirstParagraph = false;

  return (
    <div className="space-y-5 max-w-[68ch] text-[15px] md:text-base leading-[1.72] text-[#c8f7d4]">
      {blocks.map((block, idx) => {
        if (block.startsWith('### ')) {
          return (
            <h3
              key={idx}
              className="font-display text-xl md:text-2xl font-bold tracking-tight text-[#39ff72] pt-3"
            >
              {block.slice(4)}
            </h3>
          );
        }

        if (block.startsWith('## ')) {
          return (
            <h2
              key={idx}
              className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[#39ff72] pt-4"
            >
              {block.slice(3)}
            </h2>
          );
        }

        if (block.startsWith('> ')) {
          const quoteText = block
            .split('\n')
            .map((line) => line.replace(/^>\s?/, ''))
            .join(' ');
          return (
            <blockquote
              key={idx}
              className="my-6 py-4 border-y border-[#275935] text-lg md:text-xl font-medium italic text-[#f5b041] leading-relaxed"
            >
              {renderInline(quoteText)}
            </blockquote>
          );
        }

        if (block.split('\n').every((l) => l.trim().startsWith('- '))) {
          const items = block
            .split('\n')
            .map((l) => l.trim().slice(2).trim());
          return (
            <ul key={idx} className="space-y-2.5 pl-4 border-t border-b border-[#173620] py-4">
              {items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-3">
                  <span className="font-mono text-xs text-[#39ff72] mt-1.5 shrink-0">
                    &gt;
                  </span>
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        const applyDropcap = dropcap && !usedFirstParagraph;
        if (applyDropcap) {
          usedFirstParagraph = true;
        }

        return (
          <p
            key={idx}
            className={applyDropcap ? 'editorial-dropcap' : undefined}
          >
            {renderInline(block.replace(/\n/g, ' '))}
          </p>
        );
      })}
    </div>
  );
}
