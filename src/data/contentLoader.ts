import { buildAssetFromMarkdown, buildStoryFromMarkdown } from '../lib/markdown';
import type { OperativeAsset, StoryDispatch, TickerPacket } from '../types/content';

const storyModules = import.meta.glob('/src/content/stories/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const assetModules = import.meta.glob('/src/content/assets/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const LOCAL_DRAFTS_KEY = 'sync_wire_local_markdown_drafts_v1';

export function loadRepoStories(): StoryDispatch[] {
  return Object.entries(storyModules)
    .map(([path, raw]) => buildStoryFromMarkdown(raw, path, false))
    .sort((a, b) => a.order - b.order);
}

export function loadLocalDraftStories(): StoryDispatch[] {
  try {
    const rawJson = localStorage.getItem(LOCAL_DRAFTS_KEY);
    if (!rawJson) return [];
    const drafts = JSON.parse(rawJson);
    if (!Array.isArray(drafts)) return [];
    return drafts.map((d: { id: string; rawMarkdown: string }) =>
      buildStoryFromMarkdown(d.rawMarkdown, d.id, true)
    );
  } catch {
    return [];
  }
}

export function saveLocalDraftStory(id: string, rawMarkdown: string): void {
  try {
    const rawJson = localStorage.getItem(LOCAL_DRAFTS_KEY);
    const drafts = rawJson
      ? (JSON.parse(rawJson) as Array<{ id: string; rawMarkdown: string }>)
      : [];
    const filtered = drafts.filter((d) => d.id !== id);
    filtered.unshift({ id, rawMarkdown });
    localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(filtered));
  } catch {
    // Ignore storage quota errors
  }
}

export function deleteLocalDraftStory(id: string): void {
  try {
    const rawJson = localStorage.getItem(LOCAL_DRAFTS_KEY);
    if (!rawJson) return;
    const drafts = JSON.parse(rawJson) as Array<{ id: string; rawMarkdown: string }>;
    const filtered = drafts.filter((d) => d.id !== id);
    localStorage.setItem(LOCAL_DRAFTS_KEY, JSON.stringify(filtered));
  } catch {
    // Ignore storage errors
  }
}

export function loadAllStories(): StoryDispatch[] {
  const drafts = loadLocalDraftStories();
  const repo = loadRepoStories();
  return [...drafts, ...repo].sort((a, b) => a.order - b.order);
}

export function loadAllAssets(): OperativeAsset[] {
  return Object.entries(assetModules)
    .map(([path, raw]) => buildAssetFromMarkdown(raw, path))
    .sort((a, b) => a.order - b.order);
}

export function getStorySourceFiles(): Array<{ path: string; raw: string }> {
  return Object.entries(storyModules)
    .map(([path, raw]) => ({ path, raw }))
    .sort((a, b) => a.path.localeCompare(b.path));
}

export function getAssetSourceFiles(): Array<{ path: string; raw: string }> {
  return Object.entries(assetModules)
    .map(([path, raw]) => ({ path, raw }))
    .sort((a, b) => a.path.localeCompare(b.path));
}

export const CLASSIFIED_TICKER_PACKETS: TickerPacket[] = [
  {
    id: 'pkt-1',
    tag: 'INTERCEPT_KV09',
    text: 'KURODA-VANCE VP H. VANCE AUTHORIZED LETHAL CONTAINMENT IN SECTOR 4 SUMPS — SUBJECT WEIGHS 11 KG',
    accent: 'amber',
  },
  {
    id: 'pkt-2',
    tag: 'MEMO_OMNIPHARM',
    text: 'RAIN PH DROPPED TO 2.9 NEAR HAB-BLOCK 6 — PR SCRIPT: "TANGY CITRUS ATMOSPHERIC REFRESH"',
    accent: 'phosphor',
  },
  {
    id: 'pkt-3',
    tag: 'RELAY_KESTREL',
    text: '40M UNENCRYPTED BOARDROOM AUDIO DUMPED TO PUBLIC VENDING TERMINALS BEFORE KILL-SWITCH TRIPPED',
    accent: 'cyan',
  },
  {
    id: 'pkt-4',
    tag: 'BOUNTY_ALERT',
    text: '50,000 CR ESCROW OPEN FOR "DUCHESS" COLLAR RECOVERY — DO NOT SCAN MICRO-LED WITHOUT FARADAY BAG',
    accent: 'alert',
  },
  {
    id: 'pkt-5',
    tag: 'TRANSIT_SEC',
    text: 'METRO LINE 7 SEALED BY PRIVATE CONTRACTOR SQUADS — COMMUTERS REROUTED PAST TUNNEL 7B',
    accent: 'phosphor',
  },
];
