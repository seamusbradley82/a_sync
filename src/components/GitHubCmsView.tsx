import { useState } from 'react';
import { Check, Copy, Download, FileText, Plus, Trash2 } from 'lucide-react';
import {
  getAssetSourceFiles,
  getStorySourceFiles,
} from '../data/contentLoader';
import type { StoryCategory, StoryDispatch } from '../types/content';

interface GitHubCmsViewProps {
  localDrafts: StoryDispatch[];
  onSaveDraft: (id: string, rawMarkdown: string) => void;
  onDeleteDraft: (id: string) => void;
  onOpenStory: (storyId: string) => void;
}

export function GitHubCmsView({
  localDrafts,
  onSaveDraft,
  onDeleteDraft,
  onOpenStory,
}: GitHubCmsViewProps) {
  const storyFiles = getStorySourceFiles();
  const assetFiles = getAssetSourceFiles();

  const [selectedSourcePath, setSelectedSourcePath] = useState<string>(
    storyFiles[0]?.path || ''
  );
  const [copiedSource, setCopiedSource] = useState(false);

  // New Dispatch Builder State
  const [headline, setHeadline] = useState('');
  const [deck, setDeck] = useState('');
  const [category, setCategory] = useState<StoryCategory>('Active Contract');
  const [sector, setSector] = useState('Sector 5 · Freight Yard');
  const [payout, setPayout] = useState('25,000 CR');
  const [threatLevel, setThreatLevel] = useState('Corporate Patrols');
  const [corporateCover, setCorporateCover] = useState('');
  const [syncNote, setSyncNote] = useState('');
  const [cluesText, setCluesText] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [hiddenComment, setHiddenComment] = useState('');
  const [copiedGenerated, setCopiedGenerated] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const allSourceFiles = [...storyFiles, ...assetFiles];
  const activeSource =
    allSourceFiles.find((f) => f.path === selectedSourcePath) || storyFiles[0];

  const slugify = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `dispatch-${Date.now()}`;

  const generateMarkdownString = () => {
    const cleanHeadline = headline.trim() || 'New Underground Leak Dispatch';
    const slug = slugify(cleanHeadline);
    const id = `mission-${slug.slice(0, 24)}`;
    const cluesArray = cluesText
      .split('\n')
      .map((c) => c.trim())
      .filter(Boolean);

    const cluesYaml =
      cluesArray.length > 0
        ? cluesArray.map((c) => `  - "${c.replace(/"/g, '\\"')}"`).join('\n')
        : '  - "Verify local street cameras before approaching target zone."';

    const hiddenBlock = hiddenComment.trim()
      ? `\n\n<!-- HIDDEN: @_SYNC_UNREDACTED // GM SECRET:\n${hiddenComment.trim()} -->`
      : '';

    return `---
id: ${id}
slug: ${slug}
order: 2
tier: feature
category: ${category}
headline: "${cleanHeadline.replace(/"/g, '\\"')}"
deck: "${(deck.trim() || 'Intercepted corporate traffic reveals a deeper operational cover-up.').replace(/"/g, '\\"')}"
publishedAt: "2089.12.06 · 00:15 UTC"
byline: "@_SYNC"
readTime: "3 min briefing"
sector: "${sector.trim() || 'Sector 4'}"
assignmentCode: "NEW WIRE"
payout: "${payout.trim() || 'TBD'}"
threatLevel: "${threatLevel.trim() || 'Unverified'}"
corporateCover: "${(corporateCover.trim() || 'Routine infrastructure maintenance.').replace(/"/g, '\\"')}"
syncNote: "${(syncNote.trim() || 'Watch the exit corridors before touching the payload.').replace(/"/g, '\\"')}"
clues:
${cluesYaml}
---

${bodyText.trim() || 'Write the public sensationalist dispatch here. Include leaked memos, street witnesses, and contradictory corporate statements.'}${hiddenBlock}
`;
  };

  const handleCopySource = async () => {
    if (!activeSource) return;
    await navigator.clipboard.writeText(activeSource.raw);
    setCopiedSource(true);
    window.setTimeout(() => setCopiedSource(false), 1800);
  };

  const handleCopyGenerated = async () => {
    const md = generateMarkdownString();
    await navigator.clipboard.writeText(md);
    setCopiedGenerated(true);
    setStatusMessage('Markdown copied. Paste into src/content/stories/ on GitHub.');
    window.setTimeout(() => setCopiedGenerated(false), 2000);
  };

  const handleDownloadGenerated = () => {
    const md = generateMarkdownString();
    const filename = `06-${slugify(headline || 'new-dispatch')}.md`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    setStatusMessage(`Downloaded ${filename} for GitHub commit.`);
  };

  const handlePublishLocalDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const md = generateMarkdownString();
    const id = `draft-${Date.now()}`;
    onSaveDraft(id, md);
    setStatusMessage('Added to live wire feed in this browser. Also download .md to save permanently to GitHub.');
    setHeadline('');
    setDeck('');
    setCorporateCover('');
    setSyncNote('');
    setCluesText('');
    setBodyText('');
    setHiddenComment('');
  };

  return (
    <section className="max-w-[1200px] mx-auto px-6 py-12 space-y-12">
      <header className="pb-8 border-b border-[#173620] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="font-mono text-xs text-[#38bdf8] mb-2">
            Static GitHub Markdown CMS
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#e6ffed] phosphor-glow">
            Mission &amp; Dispatch Publishing Guide
          </h1>
        </div>
        <p className="text-sm md:text-base text-[#9ed9b0] max-w-xl leading-relaxed">
          Every story and operative asset on this site is compiled automatically from plain <code className="font-mono text-xs text-[#38bdf8]">.md</code> files inside <code className="font-mono text-xs text-[#38bdf8]">src/content/</code>. Commit a new file on GitHub to publish a mission, or test a live draft below.
        </p>
      </header>

      {/* Builder + Live Repo Tree */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Interactive Markdown Generator */}
        <form
          onSubmit={handlePublishLocalDraft}
          className="lg:col-span-7 bg-[#09130c] border border-[#173620] p-6 md:p-8 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#173620] pb-4">
            <h2 className="font-display text-2xl font-bold text-[#39ff72]">
              Create New Mission / Story Markdown
            </h2>
            <span className="font-mono text-xs text-[#78ab87]">
              src/content/stories/*.md
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block font-mono text-xs text-[#9ed9b0] mb-1.5">
                Sensationalist Headline
              </label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. BioSovereign Cold-Truck Overturns on Expressway; Cargo Crawls Away"
                className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm text-[#e6ffed] placeholder:text-[#78ab87]/50 focus:outline-none focus:border-[#39ff72]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[#9ed9b0] mb-1.5">
                Subhead / Deck
              </label>
              <input
                type="text"
                value={deck}
                onChange={(e) => setDeck(e.target.value)}
                placeholder="Short summary of the corporate spin versus what street sensors recorded."
                className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm text-[#e6ffed] placeholder:text-[#78ab87]/50 focus:outline-none focus:border-[#39ff72]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs text-[#9ed9b0] mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as StoryCategory)}
                  className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm text-[#e6ffed] focus:outline-none focus:border-[#39ff72]"
                >
                  <option value="Active Contract">Active Contract</option>
                  <option value="Corporate Espionage">Corporate Espionage</option>
                  <option value="Urban Decay">Urban Decay</option>
                  <option value="Signal Leak">Signal Leak</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-xs text-[#9ed9b0] mb-1.5">
                  District / Sector
                </label>
                <input
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm text-[#e6ffed] focus:outline-none focus:border-[#39ff72]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs text-[#9ed9b0] mb-1.5">
                  Bounty / Payout
                </label>
                <input
                  type="text"
                  value={payout}
                  onChange={(e) => setPayout(e.target.value)}
                  className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm text-[#e6ffed] focus:outline-none focus:border-[#39ff72]"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-[#9ed9b0] mb-1.5">
                  Threat Profile
                </label>
                <input
                  type="text"
                  value={threatLevel}
                  onChange={(e) => setThreatLevel(e.target.value)}
                  className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm text-[#e6ffed] focus:outline-none focus:border-[#39ff72]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs text-[#9ed9b0] mb-1.5">
                  Corporate Cover Story
                </label>
                <input
                  type="text"
                  value={corporateCover}
                  onChange={(e) => setCorporateCover(e.target.value)}
                  placeholder="What the PR memo claims..."
                  className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm text-[#e6ffed] placeholder:text-[#78ab87]/50 focus:outline-none focus:border-[#39ff72]"
                />
              </div>
              <div>
                <label className="block font-mono text-xs text-[#f5b041] mb-1.5">
                  @_Sync Field Observation
                </label>
                <input
                  type="text"
                  value={syncNote}
                  onChange={(e) => setSyncNote(e.target.value)}
                  placeholder="Why the official story doesn't add up..."
                  className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm text-[#e6ffed] placeholder:text-[#78ab87]/50 focus:outline-none focus:border-[#39ff72]"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs text-[#9ed9b0] mb-1.5">
                Investigation Clues (one per line)
              </label>
              <textarea
                rows={2}
                value={cluesText}
                onChange={(e) => setCluesText(e.target.value)}
                placeholder="Witnesses saw thermal-shielded crates&#10;Driver badge traced to Sub-Level 3"
                className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm text-[#e6ffed] placeholder:text-[#78ab87]/50 focus:outline-none focus:border-[#39ff72]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[#9ed9b0] mb-1.5">
                Public Article Body (Markdown)
              </label>
              <textarea
                rows={4}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                placeholder="Write the leaked dispatch prose here..."
                className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm text-[#e6ffed] placeholder:text-[#78ab87]/50 focus:outline-none focus:border-[#39ff72]"
              />
            </div>

            <div>
              <label className="block font-mono text-xs text-[#38bdf8] mb-1.5">
                Hidden HTML Comment Easter Egg (Injected into DOM &lt;!-- ... --&gt;)
              </label>
              <textarea
                rows={3}
                value={hiddenComment}
                onChange={(e) => setHiddenComment(e.target.value)}
                placeholder="The real secret behind this post for players who inspect page source..."
                className="w-full bg-[#050a06] border border-[#275935] px-3.5 py-2.5 text-sm font-mono text-[#38bdf8] placeholder:text-[#78ab87]/50 focus:outline-none focus:border-[#38bdf8]"
              />
            </div>
          </div>

          {statusMessage ? (
            <p className="font-mono text-xs text-[#39ff72] bg-[#050a06] border border-[#173620] px-3 py-2">
              {statusMessage}
            </p>
          ) : null}

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#39ff72] text-[#041106] font-mono text-xs font-semibold hover:bg-[#5cff8b] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Test in Local Feed</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadGenerated}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#39ff72] text-[#39ff72] font-mono text-xs hover:bg-[#39ff72]/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>Download .md</span>
            </button>

            <button
              type="button"
              onClick={handleCopyGenerated}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#275935] text-[#c8f7d4] font-mono text-xs hover:border-[#39ff72] transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedGenerated ? (
                <Check className="w-4 h-4 text-[#39ff72]" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>{copiedGenerated ? 'Copied' : 'Copy Markdown'}</span>
            </button>
          </div>
        </form>

        {/* Right: Existing Repo Files & Local Drafts */}
        <div className="lg:col-span-5 space-y-6">
          {localDrafts.length > 0 ? (
            <div className="bg-[#09130c] border border-[#f5b041]/50 p-6 space-y-4">
              <h3 className="font-display text-lg font-bold text-[#f5b041]">
                Browser Test Drafts ({localDrafts.length})
              </h3>
              <ul className="space-y-3">
                {localDrafts.map((draft) => (
                  <li
                    key={draft.id}
                    className="flex items-center justify-between gap-3 border-t border-[#173620] pt-3"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenStory(draft.id)}
                      className="text-left text-sm text-[#e6ffed] hover:text-[#39ff72] truncate cursor-pointer"
                    >
                      {draft.headline}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteDraft(draft.id)}
                      aria-label={`Delete draft ${draft.headline}`}
                      className="text-[#ff4d6d] hover:text-[#ff758f] p-1 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="bg-[#09130c] border border-[#173620] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#173620] pb-3">
              <h3 className="font-display text-lg font-bold text-[#39ff72]">
                Repository Markdown Files
              </h3>
              <span className="font-mono text-xs text-[#78ab87] tabular-nums">
                {allSourceFiles.length} files
              </span>
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {allSourceFiles.map((file) => {
                const active = file.path === activeSource?.path;
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedSourcePath(file.path)}
                    className={`w-full text-left flex items-center gap-2 px-3 py-2 font-mono text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#173620] text-[#39ff72]'
                        : 'text-[#9ed9b0] hover:bg-[#0d1b11]'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{file.path.replace(/^\//, '')}</span>
                  </button>
                );
              })}
            </div>

            {activeSource ? (
              <div className="pt-3 border-t border-[#173620] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#78ab87] truncate">
                    {activeSource.path}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySource}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-[#39ff72] hover:underline cursor-pointer shrink-0"
                  >
                    {copiedSource ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedSource ? 'Copied' : 'Copy Template'}</span>
                  </button>
                </div>
                <pre className="bg-[#050a06] border border-[#173620] p-4 font-mono text-[11px] leading-relaxed text-[#9ed9b0] overflow-x-auto max-h-80 overflow-y-auto">
                  {activeSource.raw}
                </pre>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
