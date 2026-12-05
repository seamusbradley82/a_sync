import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Monitor } from 'lucide-react';
import { AssetsRosterSection } from './components/AssetsRosterSection';
import { ClassifiedTicker } from './components/ClassifiedTicker';
import { EvidenceImage } from './components/EvidenceImage';
import { GitHubCmsView } from './components/GitHubCmsView';
import { HtmlComment } from './components/HtmlComment';
import { RawSourceModal } from './components/RawSourceModal';
import { StoryDossierView } from './components/StoryDossierView';
import { SyncMonogram } from './components/SyncMonogram';
import {
  CLASSIFIED_TICKER_PACKETS,
  deleteLocalDraftStory,
  loadAllAssets,
  loadAllStories,
  loadLocalDraftStories,
  saveLocalDraftStory,
} from './data/contentLoader';
import type { StoryCategory, StoryDispatch } from './types/content';

type AppView = 'wire' | 'dossier' | 'cms';
type CategoryFilter = 'All' | StoryCategory;

const SELECTED_ASSET_KEY = 'sync_wire_selected_asset_v1';
const ACCEPTED_MISSIONS_KEY = 'sync_wire_accepted_missions_v1';
const CHECKED_CLUES_KEY = 'sync_wire_checked_clues_v1';

export default function App() {
  const [stories, setStories] = useState<StoryDispatch[]>(() => loadAllStories());
  const [localDrafts, setLocalDrafts] = useState<StoryDispatch[]>(() =>
    loadLocalDraftStories()
  );
  const assets = useMemo(() => loadAllAssets(), []);

  const [view, setView] = useState<AppView>('wire');
  const [activeStoryId, setActiveStoryId] = useState<string>(
    () => stories[0]?.id ?? 'assignment-01-duchess'
  );
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [crtFullOverlay, setCrtFullOverlay] = useState(true);
  const [rawSourceStory, setRawSourceStory] = useState<StoryDispatch | null>(
    null
  );

  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SELECTED_ASSET_KEY);
    } catch {
      return null;
    }
  });

  const [acceptedMissionIds, setAcceptedMissionIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(ACCEPTED_MISSIONS_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  });

  const [checkedClues, setCheckedClues] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(CHECKED_CLUES_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      if (selectedAssetId) {
        localStorage.setItem(SELECTED_ASSET_KEY, selectedAssetId);
      } else {
        localStorage.removeItem(SELECTED_ASSET_KEY);
      }
    } catch {
      // Ignore storage failures
    }
  }, [selectedAssetId]);

  useEffect(() => {
    try {
      localStorage.setItem(
        ACCEPTED_MISSIONS_KEY,
        JSON.stringify(acceptedMissionIds)
      );
    } catch {
      // Ignore storage failures
    }
  }, [acceptedMissionIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKED_CLUES_KEY, JSON.stringify(checkedClues));
    } catch {
      // Ignore storage failures
    }
  }, [checkedClues]);

  const selectedAsset = useMemo(
    () => assets.find((a) => a.id === selectedAssetId) ?? null,
    [assets, selectedAssetId]
  );

  const activeStory = useMemo(
    () => stories.find((s) => s.id === activeStoryId) ?? stories[0],
    [stories, activeStoryId]
  );

  const leadStory = useMemo(
    () => stories.find((s) => s.tier === 'lead') ?? stories[0],
    [stories]
  );

  const filteredRemainingStories = useMemo(() => {
    const rest = stories.filter((s) => s.id !== leadStory?.id);
    if (categoryFilter === 'All') return rest;
    return stories.filter((s) => s.category === categoryFilter);
  }, [stories, leadStory, categoryFilter]);

  const featureStories = useMemo(() => {
    if (categoryFilter !== 'All') return [];
    return filteredRemainingStories.filter((s) => s.tier === 'feature').slice(0, 2);
  }, [filteredRemainingStories, categoryFilter]);

  const archiveStories = useMemo(() => {
    if (categoryFilter !== 'All') return filteredRemainingStories;
    const featureIds = new Set(featureStories.map((s) => s.id));
    return filteredRemainingStories.filter((s) => !featureIds.has(s.id));
  }, [filteredRemainingStories, featureStories, categoryFilter]);

  const openStory = (storyId: string) => {
    setActiveStoryId(storyId);
    setView('dossier');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToAssets = () => {
    if (view !== 'wire') {
      setView('wire');
      window.setTimeout(() => {
        document
          .getElementById('assets-roster')
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document
        .getElementById('assets-roster')
        ?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleTickerPacketClick = (packetId: string) => {
    if (packetId === 'pkt-1' || packetId === 'pkt-4') {
      openStory('assignment-01-duchess');
    } else if (packetId === 'pkt-2') {
      openStory('omnipharm-coolant-rain');
    } else if (packetId === 'pkt-3') {
      openStory('kestrel-orbital-blackout');
    } else if (packetId === 'pkt-5') {
      openStory('metro-line-seven-lockdown');
    }
  };

  const handleToggleClue = (clue: string) => {
    setCheckedClues((prev) =>
      prev.includes(clue) ? prev.filter((c) => c !== clue) : [...prev, clue]
    );
  };

  const handleToggleAcceptMission = (storyId: string) => {
    setAcceptedMissionIds((prev) =>
      prev.includes(storyId)
        ? prev.filter((id) => id !== storyId)
        : [...prev, storyId]
    );
  };

  const handleSelectAsset = (assetId: string) => {
    setSelectedAssetId((prev) => (prev === assetId ? null : assetId));
  };

  const handleSaveDraft = (id: string, rawMarkdown: string) => {
    saveLocalDraftStory(id, rawMarkdown);
    setLocalDrafts(loadLocalDraftStories());
    setStories(loadAllStories());
  };

  const handleDeleteDraft = (id: string) => {
    deleteLocalDraftStory(id);
    setLocalDrafts(loadLocalDraftStories());
    setStories(loadAllStories());
  };

  const categories: CategoryFilter[] = [
    'All',
    'Active Contract',
    'Corporate Espionage',
    'Urban Decay',
    'Signal Leak',
  ];

  return (
    <div className="min-h-screen bg-[#050a06] text-[#c8f7d4] crt-flicker relative">
      {/* CRT Scanline & Vignette Overlay */}
      <div
        className={crtFullOverlay ? 'crt-overlay' : 'crt-overlay-reduced'}
        aria-hidden="true"
      />

      {/* Global Header: Strict 3-Zone Single-Row Contract */}
      <header className="sticky top-0 z-30 bg-[#050a06]/95 backdrop-blur-sm border-b border-[#173620]">
        <div className="max-w-[1200px] mx-auto px-6 py-4 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark + Glitching Monogram */}
          <button
            type="button"
            onClick={() => {
              setView('wire');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 font-display text-lg md:text-xl font-bold tracking-tight text-[#39ff72] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#39ff72]"
          >
            <span>@_SYNC</span>
            <SyncMonogram className="text-sm md:text-base" />
          </button>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#9ed9b0]"
          >
            <button
              type="button"
              onClick={() => {
                setView('wire');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-[#39ff72] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'wire' ? 'text-[#39ff72] underline' : ''
              }`}
            >
              Dispatches
            </button>
            <button
              type="button"
              onClick={() => openStory(leadStory.id)}
              className={`hover:text-[#f5b041] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'dossier' && activeStory?.id === leadStory?.id
                  ? 'text-[#f5b041] underline'
                  : ''
              }`}
            >
              Assignment 01
            </button>
            <button
              type="button"
              onClick={jumpToAssets}
              className="hover:text-[#39ff72] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Assets &amp; Fixers
            </button>
            <button
              type="button"
              onClick={() => {
                setView('cms');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-[#38bdf8] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'cms' ? 'text-[#38bdf8] underline' : ''
              }`}
            >
              GitHub CMS
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action Button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={jumpToAssets}
              className="px-4 py-2 font-mono text-xs font-semibold bg-[#39ff72] text-[#041106] hover:bg-[#5cff8b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {selectedAsset ? `Asset: ${selectedAsset.handle}` : 'Select Asset'}
            </button>
          </div>
        </div>
      </header>

      {/* Scrolling Classified Stolen Data Ticker */}
      <ClassifiedTicker
        packets={CLASSIFIED_TICKER_PACKETS}
        onSelectPacket={handleTickerPacketClick}
      />

      {/* Mobile Secondary Nav (only visible below md breakpoint) */}
      <div className="md:hidden border-b border-[#173620] bg-[#071009] px-4 py-2.5 flex items-center gap-4 overflow-x-auto font-mono text-xs text-[#9ed9b0]">
        <button
          type="button"
          onClick={() => setView('wire')}
          className="whitespace-nowrap shrink-0 hover:text-[#39ff72]"
        >
          Dispatches
        </button>
        <button
          type="button"
          onClick={() => openStory(leadStory.id)}
          className="whitespace-nowrap shrink-0 text-[#f5b041]"
        >
          Assignment 01
        </button>
        <button
          type="button"
          onClick={jumpToAssets}
          className="whitespace-nowrap shrink-0 hover:text-[#39ff72]"
        >
          Assets &amp; Fixers
        </button>
        <button
          type="button"
          onClick={() => setView('cms')}
          className="whitespace-nowrap shrink-0 text-[#38bdf8]"
        >
          GitHub CMS
        </button>
      </div>

      {/* Main Route Content */}
      <main>
        {view === 'dossier' && activeStory ? (
          <StoryDossierView
            story={activeStory}
            selectedAsset={selectedAsset}
            checkedClues={checkedClues}
            acceptedMissionIds={acceptedMissionIds}
            onToggleClue={handleToggleClue}
            onToggleAcceptMission={handleToggleAcceptMission}
            onBack={() => setView('wire')}
            onChooseAsset={jumpToAssets}
            onOpenRawSource={() => setRawSourceStory(activeStory)}
          />
        ) : null}

        {view === 'cms' ? (
          <GitHubCmsView
            localDrafts={localDrafts}
            onSaveDraft={handleSaveDraft}
            onDeleteDraft={handleDeleteDraft}
            onOpenStory={openStory}
          />
        ) : null}

        {view === 'wire' ? (
          <>
            {/* Editorial Utility Ribbon & Category Filters */}
            <section className="max-w-[1200px] mx-auto px-6 pt-8 pb-6 border-b border-[#173620] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#78ab87]">
                <span>Encrypted Underground Broadsheet</span>
                <span aria-hidden="true">·</span>
                <span>Edition 2089.12.05</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setCrtFullOverlay((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-[#9ed9b0] hover:text-[#39ff72] transition-colors cursor-pointer"
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>
                    CRT Scanlines: {crtFullOverlay ? 'Full' : 'Reduced'}
                  </span>
                </button>
              </div>

              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Filter dispatches by category"
              >
                {categories.map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#173620] text-[#39ff72]'
                          : 'text-[#78ab87] hover:text-[#c8f7d4]'
                      }`}
                    >
                      {cat === 'All' ? 'All Dispatches' : cat}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Tier 1: Lead Story (Missing Executive "Purebred" Hound / Assignment 01) */}
            {leadStory && categoryFilter === 'All' ? (
              <section className="max-w-[1200px] mx-auto px-6 py-10 border-b border-[#173620]">
                <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  <HtmlComment text={leadStory.hiddenComment} />

                  <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                        <span className="text-[#f5b041] font-semibold">
                          {leadStory.assignmentCode || 'PRIORITY CONTRACT'}
                        </span>
                        <span className="text-[#275935]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#78ab87]">{leadStory.sector}</span>
                        <span className="text-[#275935]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#39ff72] tabular-nums">
                          {leadStory.payout}
                        </span>
                        {acceptedMissionIds.includes(leadStory.id) ? (
                          <>
                            <span className="text-[#275935]" aria-hidden="true">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#39ff72]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Active</span>
                            </span>
                          </>
                        ) : null}
                      </div>

                      <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold tracking-tight text-[#e6ffed] leading-[1.08] text-balance phosphor-glow">
                        <button
                          type="button"
                          onClick={() => openStory(leadStory.id)}
                          className="text-left hover:text-[#39ff72] transition-colors cursor-pointer"
                        >
                          {leadStory.headline}
                        </button>
                      </h1>

                      <p className="text-base md:text-lg text-[#c8f7d4] leading-relaxed max-w-2xl">
                        {leadStory.deck}
                      </p>

                      <div className="pt-4 border-t border-[#173620] grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                        <div>
                          <p className="font-mono text-xs text-[#78ab87] mb-1">
                            Corporate Bounty Claim
                          </p>
                          <p className="text-[#9ed9b0] leading-relaxed">
                            {leadStory.corporateCover}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-xs text-[#f5b041] mb-1">
                            @_Sync Intercept Note
                          </p>
                          <p className="text-[#e6ffed] leading-relaxed">
                            {leadStory.syncNote}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => openStory(leadStory.id)}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#f5b041] text-[#050a06] font-mono text-xs font-semibold hover:bg-[#f7c065] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Investigate Assignment</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={jumpToAssets}
                        className="px-4 py-2.5 border border-[#275935] text-[#c8f7d4] hover:border-[#39ff72] hover:text-[#39ff72] font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {selectedAsset
                          ? `Equipped: ${selectedAsset.handle}`
                          : 'Assign Operative'}
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-5 flex flex-col">
                    <button
                      type="button"
                      onClick={() => openStory(leadStory.id)}
                      className="w-full text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#39ff72]"
                    >
                      <EvidenceImage
                        src={leadStory.image}
                        alt={leadStory.imageCaption || leadStory.headline}
                        caption={leadStory.imageCaption}
                        aspectClass="aspect-[4/3] lg:aspect-[5/4]"
                      />
                    </button>
                  </div>
                </article>
              </section>
            ) : null}

            {/* Tier 2: Secondary Feature Stories */}
            {featureStories.length > 0 ? (
              <section className="max-w-[1200px] mx-auto px-6 py-10 border-b border-[#173620]">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  {featureStories.map((story) => (
                    <article
                      key={story.id}
                      className="flex flex-col justify-between space-y-5"
                    >
                      <HtmlComment text={story.hiddenComment} />

                      <div className="space-y-4">
                        <button
                          type="button"
                          onClick={() => openStory(story.id)}
                          className="w-full text-left block cursor-pointer group"
                        >
                          <EvidenceImage
                            src={story.image}
                            alt={story.imageCaption || story.headline}
                            caption={story.imageCaption}
                            aspectClass="aspect-[16/9]"
                          />
                        </button>

                        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#78ab87]">
                          <span className="text-[#39ff72]">{story.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{story.sector}</span>
                          <span aria-hidden="true">·</span>
                          <span>{story.readTime}</span>
                        </div>

                        <h2 className="font-display text-2xl md:text-[1.7rem] font-bold tracking-tight text-[#e6ffed] leading-[1.15] text-balance">
                          <button
                            type="button"
                            onClick={() => openStory(story.id)}
                            className="text-left hover:text-[#39ff72] transition-colors cursor-pointer"
                          >
                            {story.headline}
                          </button>
                        </h2>

                        <p className="text-sm md:text-base text-[#9ed9b0] leading-relaxed">
                          {story.deck}
                        </p>
                      </div>

                      <div className="pt-2 flex items-center justify-between border-t border-[#173620] font-mono text-xs">
                        <span className="text-[#78ab87]">{story.publishedAt}</span>
                        <button
                          type="button"
                          onClick={() => openStory(story.id)}
                          className="inline-flex items-center gap-1.5 text-[#39ff72] hover:underline cursor-pointer"
                        >
                          <span>Read Dispatch</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Tier 3: Wire Archive & Filtered Dispatches */}
            <section className="max-w-[1200px] mx-auto px-6 py-10">
              <div className="flex items-center justify-between pb-4 border-b border-[#173620]">
                <h2 className="font-display text-xl font-bold text-[#39ff72]">
                  {categoryFilter === 'All'
                    ? 'Recent Street Wire & Intercepts'
                    : `${categoryFilter} Dispatches`}
                </h2>
                <span className="font-mono text-xs text-[#78ab87] tabular-nums">
                  {archiveStories.length} files
                </span>
              </div>

              {archiveStories.length === 0 ? (
                <p className="py-8 font-mono text-sm text-[#78ab87]">
                  No dispatches found under this classification.
                </p>
              ) : (
                <div className="divide-y divide-[#173620]">
                  {archiveStories.map((story) => (
                    <article
                      key={story.id}
                      className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
                    >
                      <HtmlComment text={story.hiddenComment} />

                      <div className="md:col-span-3 font-mono text-xs space-y-1">
                        <p className="text-[#39ff72]">
                          {story.assignmentCode || story.category}
                          {story.isLocalDraft ? ' · Draft' : ''}
                        </p>
                        <p className="text-[#78ab87]">{story.sector}</p>
                        <p className="text-[#78ab87]">{story.publishedAt}</p>
                      </div>

                      <div className="md:col-span-7 space-y-2">
                        <h3 className="font-display text-xl font-bold text-[#e6ffed] leading-snug">
                          <button
                            type="button"
                            onClick={() => openStory(story.id)}
                            className="text-left hover:text-[#39ff72] transition-colors cursor-pointer"
                          >
                            {story.headline}
                          </button>
                        </h3>
                        <p className="text-sm text-[#9ed9b0] leading-relaxed">
                          {story.deck}
                        </p>
                      </div>

                      <div className="md:col-span-2 flex md:justify-end">
                        <button
                          type="button"
                          onClick={() => openStory(story.id)}
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-[#f5b041] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>Open File</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Pre-Generated Playable Characters (Assets & Fixers) */}
            <AssetsRosterSection
              assets={assets}
              selectedAssetId={selectedAssetId}
              onSelectAsset={handleSelectAsset}
            />
          </>
        ) : null}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#173620] bg-[#040805]">
        <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs text-[#78ab87]">
          <div className="flex items-center gap-3">
            <span className="text-[#39ff72]">@_SYNC</span>
            <SyncMonogram />
            <span>Distributed Static Wire · Sector 4 Relay</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setView('cms')}
              className="hover:text-[#39ff72] transition-colors cursor-pointer"
            >
              Markdown Source Guide
            </button>
            <button
              type="button"
              onClick={() => setRawSourceStory(activeStory || leadStory)}
              className="hover:text-[#38bdf8] transition-colors cursor-pointer"
            >
              Inspect Packet Source
            </button>
          </div>
        </div>
      </footer>

      <RawSourceModal
        story={rawSourceStory}
        onClose={() => setRawSourceStory(null)}
      />
    </div>
  );
}
