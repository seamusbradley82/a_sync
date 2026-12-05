import { useEffect, useRef } from 'react';

interface HtmlCommentProps {
  text: string;
}

/**
 * Injects an authentic DOM Comment node (<!-- ... -->) into the rendered HTML tree
 * so players inspecting page elements in DevTools discover unredacted mission truths.
 */
export function HtmlComment({ text }: HtmlCommentProps) {
  const hostRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const anchor = hostRef.current;
    const parent = anchor?.parentNode;
    if (!anchor || !parent || !text.trim()) return;

    const commentNode = document.createComment(` ${text.trim()} `);
    parent.insertBefore(commentNode, anchor);

    return () => {
      if (commentNode.parentNode === parent) {
        parent.removeChild(commentNode);
      }
    };
  }, [text]);

  return <span ref={hostRef} className="hidden" aria-hidden="true" />;
}
