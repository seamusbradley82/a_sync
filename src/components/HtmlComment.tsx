import { useEffect, useRef } from 'react';

interface HtmlCommentProps {
  text: string;
}

/**
 * Injects an authentic DOM Comment node (<!-- ... -->) inside a non-visual span
 * so players inspecting page elements in DevTools discover unredacted mission truths
 * without mutating parent React-managed sibling trees.
 */
export function HtmlComment({ text }: HtmlCommentProps) {
  const hostRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = hostRef.current;
    if (!container || !text.trim()) return;

    const commentNode = document.createComment(` ${text.trim()} `);
    container.replaceChildren(commentNode);

    return () => {
      container.replaceChildren();
    };
  }, [text]);

  return <span ref={hostRef} className="hidden" aria-hidden="true" />;
}
