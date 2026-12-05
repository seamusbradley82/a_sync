import { ArrowLeft, CheckSquare, Square, ShieldAlert, UserCheck, Eye } from 'lucide-react';
import type { OperativeAsset, StoryDispatch } from '../types/content';
import { EvidenceImage } from './EvidenceImage';
import { HtmlComment } from './HtmlComment';
import { MarkdownBody } from './MarkdownBody';

interface StoryDossierViewProps {
  story: StoryDispatch;
  selectedAsset: OperativeAsset | null;
  checkedClues: string[];
  acceptedMissionIds: string[];
  onToggleClue: (clue: string) => void;
  onToggleAcceptMission: (storyId: string) => void;
  onBack: () => void;
  onChooseAsset: () => void;
  onOpenRawSource: () => void;
}

export function StoryDossierView({
  story,
  selectedAsset,
  checkedClues,
  acceptedMissionIds,
  onToggleClue,
  onToggleAcceptMission,
  onBack,
  onChooseAsset,
  onOpenRawSource,
}: StoryDossierViewProps) {
  const isAccepted = acceptedMissionIds.includes(story.id);

  return (
    <article className="max-w-[1200px] mx-auto px-6 py-10">
      {/* Real HTML Comment Easter Egg injected directly inside the article DOM */}
      <HtmlComment text={story.hiddenComment} />

      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#173620]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 font-mono text-xs text-[#78ab87] hover:text-[#39ff72] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Leak Wire</span>
        </button>

        <div className="flex items-center gap-3 font-mono text-xs text-[#78ab87]">
          <span>{story.assignmentCode || 'WIRE DISPATCH'}</span>
          <span aria-hidden="true">·</span>
          <span>{story.sector}</span>
          <span aria-hidden="true">·</span>
          <span>{story.publishedAt}</span>
        </div>
      </div>

      {/* Editorial Headline Block */}
      <header className="pt-8 pb-8 border-b border-[#173620]">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs mb-4">
          <span className="text-[#39ff72] font-medium">{story.category}</span>
          <span className="text-[#275935]" aria-hidden="true">/</span>
          <span className="text-[#f5b041]">{story.payout || 'Unpriced Leak'}</span>
          <span className="text-[#275935]" aria-hidden="true">/</span>
          <span className="text-[#78ab87]">{story.readTime}</span>
        </div>

        <h1 className="font-display text-3xl md:text-5xl font-bold tracking-tight text-[#e6ffed] leading-[1.08] max-w-4xl text-balance phosphor-glow">
          {story.headline}
        </h1>

        <p className="mt-4 text-lg md:text-xl text-[#9ed9b0] leading-relaxed max-w-3xl">
          {story.deck}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="font-mono text-xs text-[#78ab87]">
            <span>Filed by {story.byline}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>Threat Assessment: <span className="text-[#ff4d6d]">{story.threatLevel || 'Unverified'}</span></span>
          </div>

          <button
            type="button"
            onClick={() => onToggleAcceptMission(story.id)}
            className={`px-5 py-2.5 font-mono text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isAccepted
                ? 'bg-[#39ff72] text-[#041106] hover:bg-[#5cff8b]'
                : 'border border-[#39ff72] text-[#39ff72] hover:bg-[#39ff72]/10'
            }`}
          >
            {isAccepted ? 'Assignment Active' : 'Accept Assignment'}
          </button>
        </div>
      </header>

      {/* Asymmetric Reading Canvas: 70% Narrative / 30% Operational Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-10 items-start">
        <div className="lg:col-span-8 space-y-8">
          {story.image ? (
            <EvidenceImage
              src={story.image}
              alt={story.imageCaption || story.headline}
              caption={story.imageCaption}
              aspectClass="aspect-[16/10]"
            />
          ) : null}

          <MarkdownBody content={story.body} dropcap />

          {/* Subtle Source Inspection Tip in-universe without spoiling the text */}
          <div className="pt-8 border-t border-[#173620] flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono text-xs text-[#78ab87]">
              Packet checksum verified. Unredacted margins are embedded in raw HTML source.
            </p>
            <button
              type="button"
              onClick={onOpenRawSource}
              className="inline-flex items-center gap-2 font-mono text-xs text-[#38bdf8] hover:text-[#7dd3fc] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Inspect Raw Packet</span>
            </button>
          </div>
        </div>

        {/* Operational Margin Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Contract & Cover Comparison */}
          <section className="bg-[#09130c] border border-[#173620] p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#173620] pb-3">
              <h2 className="font-display text-lg font-bold text-[#39ff72]">
                Contract Dossier
              </h2>
              <span className="font-mono text-xs text-[#f5b041] tabular-nums">
                {story.payout || 'TBD'}
              </span>
            </div>

            <dl className="space-y-4 text-sm">
              <div>
                <dt className="font-mono text-xs text-[#78ab87] mb-1">
                  Official Corporate Cover
                </dt>
                <dd className="text-[#c8f7d4] leading-relaxed">
                  {story.corporateCover || 'No public corporate statement issued.'}
                </dd>
              </div>
              <div className="pt-3 border-t border-[#173620]">
                <dt className="font-mono text-xs text-[#f5b041] mb-1">
                  @_Sync Field Observation
                </dt>
                <dd className="text-[#e6ffed] leading-relaxed">
                  {story.syncNote || 'Cross-reference physical street sightings before moving.'}
                </dd>
              </div>
              <div className="pt-3 border-t border-[#173620] flex items-center justify-between font-mono text-xs">
                <dt className="text-[#78ab87]">Risk Profile</dt>
                <dd className="text-[#ff4d6d] flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>{story.threatLevel || 'Elevated'}</span>
                </dd>
              </div>
            </dl>
          </section>

          {/* Interactive Investigation Clues */}
          {story.clues.length > 0 ? (
            <section className="bg-[#09130c] border border-[#173620] p-6">
              <h2 className="font-display text-lg font-bold text-[#39ff72] border-b border-[#173620] pb-3 mb-4">
                Investigation Leads
              </h2>
              <ul className="space-y-3">
                {story.clues.map((clue, idx) => {
                  const isChecked = checkedClues.includes(clue);
                  return (
                    <li key={idx}>
                      <button
                        type="button"
                        onClick={() => onToggleClue(clue)}
                        className="w-full text-left flex items-start gap-3 text-sm leading-relaxed cursor-pointer group"
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-[#39ff72] mt-0.5 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[#78ab87] group-hover:text-[#39ff72] mt-0.5 shrink-0" />
                        )}
                        <span
                          className={
                            isChecked
                              ? 'text-[#78ab87] line-through'
                              : 'text-[#c8f7d4] group-hover:text-[#e6ffed]'
                          }
                        >
                          {clue}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {/* Assigned Asset / Fixer Card */}
          <section className="bg-[#09130c] border border-[#173620] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#173620] pb-3">
              <h2 className="font-display text-lg font-bold text-[#39ff72]">
                Deployed Asset
              </h2>
              <UserCheck className="w-4 h-4 text-[#39ff72]" />
            </div>

            {selectedAsset ? (
              <div className="space-y-3">
                <div>
                  <p className="font-mono text-xs text-[#f5b041]">
                    {selectedAsset.classification}
                  </p>
                  <p className="font-display text-xl font-bold text-[#e6ffed] mt-0.5">
                    {selectedAsset.handle} — {selectedAsset.fullName}
                  </p>
                </div>
                <p className="text-sm text-[#9ed9b0] leading-relaxed">
                  {selectedAsset.hook}
                </p>
                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onChooseAsset}
                    className="px-4 py-2 border border-[#275935] text-xs font-mono text-[#c8f7d4] hover:border-[#39ff72] hover:text-[#39ff72] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Swap Asset
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleAcceptMission(story.id)}
                    className={`px-4 py-2 text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isAccepted
                        ? 'bg-[#173620] text-[#39ff72]'
                        : 'bg-[#39ff72] text-[#041106] hover:bg-[#5cff8b]'
                    }`}
                  >
                    {isAccepted ? 'Deployed' : 'Deploy Asset'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-[#9ed9b0] leading-relaxed">
                  No operative assigned yet. Select a pre-generated Asset or Fixer to unlock field hooks for this run.
                </p>
                <button
                  type="button"
                  onClick={onChooseAsset}
                  className="w-full px-4 py-2.5 bg-[#39ff72] text-[#041106] font-mono text-xs font-semibold hover:bg-[#5cff8b] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Select Operative Asset
                </button>
              </div>
            )}
          </section>
        </aside>
      </div>
    </article>
  );
}
