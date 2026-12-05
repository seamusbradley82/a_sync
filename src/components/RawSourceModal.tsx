import { X } from 'lucide-react';
import type { StoryDispatch } from '../types/content';

interface RawSourceModalProps {
  story: StoryDispatch | null;
  onClose: () => void;
}

export function RawSourceModal({ story, onClose }: RawSourceModalProps) {
  if (!story) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 md:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Raw HTML packet buffer"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#050a06] border border-[#39ff72] p-6 md:p-8 space-y-5 max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#173620] pb-4">
          <div>
            <p className="font-mono text-xs text-[#38bdf8]">
              DOM Inspector Buffer · {story.slug}.html
            </p>
            <h2 className="font-display text-xl font-bold text-[#e6ffed] mt-1">
              Unredacted HTML Source Comment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close source buffer"
            className="p-2 text-[#78ab87] hover:text-[#39ff72] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-[#9ed9b0]">
          This exact comment node is embedded live inside the rendered HTML DOM of this article for anyone inspecting DevTools or page source.
        </p>

        <pre className="bg-[#09130c] border border-[#173620] p-5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#38bdf8]">
{`<article data-dispatch="${story.id}">
  <!--
${story.hiddenComment
  .split('\n')
  .map((line) => `    ${line}`)
  .join('\n')}
  -->
  <h1>${story.headline}</h1>
  ...
</article>`}
        </pre>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#39ff72] text-[#041106] font-mono text-xs font-semibold hover:bg-[#5cff8b] cursor-pointer"
          >
            Close Buffer
          </button>
        </div>
      </div>
    </div>
  );
}
