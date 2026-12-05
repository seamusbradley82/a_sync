import type { OperativeAsset, StoryCategory, StoryDispatch, StoryTier } from '../types/content';

interface ParsedMarkdown {
  data: Record<string, string | string[] | number | boolean>;
  body: string;
  extractedHiddenComment: string;
}

/**
 * Lightweight, zero-dependency frontmatter + hidden comment extractor
 * designed for static GitHub Markdown files loaded via Vite's ?raw glob.
 */
export function parseMarkdownDocument(raw: string): ParsedMarkdown {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  const data: Record<string, string | string[] | number | boolean> = {};
  let body = normalized;

  if (normalized.startsWith('---\n')) {
    const endIdx = normalized.indexOf('\n---\n', 4);
    if (endIdx !== -1) {
      const frontmatterBlock = normalized.slice(4, endIdx);
      body = normalized.slice(endIdx + 5).trim();

      const lines = frontmatterBlock.split('\n');
      let activeArrayKey: string | null = null;

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;

        if (trimmed.startsWith('- ') && activeArrayKey) {
          const item = stripQuotes(trimmed.slice(2).trim());
          const current = data[activeArrayKey];
          if (Array.isArray(current)) {
            current.push(item);
          } else {
            data[activeArrayKey] = [item];
          }
          continue;
        }

        activeArrayKey = null;
        const colonIdx = line.indexOf(':');
        if (colonIdx === -1) continue;

        const key = line.slice(0, colonIdx).trim();
        const rawVal = line.slice(colonIdx + 1).trim();

        if (!rawVal) {
          activeArrayKey = key;
          data[key] = [];
          continue;
        }

        if (rawVal.startsWith('[') && rawVal.endsWith(']')) {
          const inner = rawVal.slice(1, -1).trim();
          data[key] = inner
            ? inner.split(',').map((s) => stripQuotes(s.trim()))
            : [];
        } else if (/^\d+$/.test(rawVal)) {
          data[key] = Number(rawVal);
        } else if (rawVal === 'true' || rawVal === 'false') {
          data[key] = rawVal === 'true';
        } else {
          data[key] = stripQuotes(rawVal);
        }
      }
    }
  }

  // Extract any <!-- HIDDEN: ... --> or <!-- ... --> block from Markdown body
  let extractedHiddenComment = '';
  const commentRegex = /<!--\s*(?:HIDDEN:\s*)?([\s\S]*?)-->/gi;
  body = body.replace(commentRegex, (_match, inner: string) => {
    const cleaned = inner.trim();
    if (cleaned) {
      extractedHiddenComment = extractedHiddenComment
        ? `${extractedHiddenComment}\n${cleaned}`
        : cleaned;
    }
    return '';
  }).trim();

  return { data, body, extractedHiddenComment };
}

function stripQuotes(val: string): string {
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    return val.slice(1, -1);
  }
  return val;
}

function asString(val: unknown, fallback = ''): string {
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  return fallback;
}

function asNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number') return val;
  if (typeof val === 'string' && !Number.isNaN(Number(val))) return Number(val);
  return fallback;
}

function asStringArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map((v) => String(v)).filter(Boolean);
  if (typeof val === 'string' && val.trim()) {
    return val.split('|').map((s) => s.trim()).filter(Boolean);
  }
  return [];
}

export function buildStoryFromMarkdown(
  raw: string,
  fileKey: string,
  isLocalDraft = false
): StoryDispatch {
  const { data, body, extractedHiddenComment } = parseMarkdownDocument(raw);
  const slug =
    asString(data.slug) ||
    fileKey.split('/').pop()?.replace(/\.md$/, '') ||
    `story-${Date.now()}`;

  const tierRaw = asString(data.tier, 'archive').toLowerCase();
  const tier: StoryTier =
    tierRaw === 'lead' || tierRaw === 'feature' ? tierRaw : 'archive';

  const catRaw = asString(data.category, 'Corporate Espionage');
  const validCategories: StoryCategory[] = [
    'Corporate Espionage',
    'Urban Decay',
    'Active Contract',
    'Signal Leak',
  ];
  const category: StoryCategory = validCategories.includes(catRaw as StoryCategory)
    ? (catRaw as StoryCategory)
    : 'Corporate Espionage';

  return {
    id: asString(data.id, slug),
    slug,
    order: asNumber(data.order, 99),
    tier,
    category,
    headline: asString(data.headline, 'Untitled Wire Dispatch'),
    deck: asString(data.deck, ''),
    publishedAt: asString(data.publishedAt, '2089.12.05'),
    byline: asString(data.byline, '@_SYNC'),
    readTime: asString(data.readTime, '3 min read'),
    sector: asString(data.sector, 'Sector 4'),
    image: asString(data.image) || undefined,
    imageCaption: asString(data.imageCaption) || undefined,
    assignmentCode: asString(data.assignmentCode) || undefined,
    payout: asString(data.payout) || undefined,
    threatLevel: asString(data.threatLevel) || undefined,
    corporateCover: asString(data.corporateCover) || undefined,
    syncNote: asString(data.syncNote) || undefined,
    clues: asStringArray(data.clues),
    hiddenComment:
      extractedHiddenComment ||
      asString(
        data.hiddenComment,
        '@_SYNC_NOTE: Metadata scrubbed. Verify packet checksum before deployment.'
      ),
    body,
    rawMarkdown: raw,
    isLocalDraft,
  };
}

export function buildAssetFromMarkdown(raw: string, fileKey: string): OperativeAsset {
  const { data, body, extractedHiddenComment } = parseMarkdownDocument(raw);
  const slug =
    asString(data.slug) ||
    fileKey.split('/').pop()?.replace(/\.md$/, '') ||
    `asset-${Date.now()}`;

  return {
    id: asString(data.id, slug),
    slug,
    order: asNumber(data.order, 99),
    handle: asString(data.handle, 'UNKNOWN'),
    fullName: asString(data.fullName, 'Redacted Operative'),
    classification: asString(data.classification, 'Street Asset'),
    factionTie: asString(data.factionTie, 'Independent'),
    availability: asString(data.availability, 'Ready for Deployment'),
    portrait: asString(data.portrait) || undefined,
    summary: asString(data.summary, ''),
    specialty: asString(data.specialty, 'General Recon'),
    stats: {
      reflex: asNumber(data.reflex, 6),
      tech: asNumber(data.tech, 6),
      nerve: asNumber(data.nerve, 6),
      street: asNumber(data.street, 6),
    },
    loadout: asStringArray(data.loadout),
    hook: asString(data.hook, ''),
    hiddenComment:
      extractedHiddenComment ||
      asString(
        data.hiddenComment,
        '@_SYNC_DOSSIER: Background telemetry scrubbed for street survivability.'
      ),
    body,
    rawMarkdown: raw,
  };
}
