export type StoryTier = 'lead' | 'feature' | 'archive';

export type StoryCategory =
  | 'Corporate Espionage'
  | 'Urban Decay'
  | 'Active Contract'
  | 'Signal Leak';

export interface StoryDispatch {
  id: string;
  slug: string;
  order: number;
  tier: StoryTier;
  category: StoryCategory;
  headline: string;
  deck: string;
  publishedAt: string;
  byline: string;
  readTime: string;
  sector: string;
  image?: string;
  imageCaption?: string;
  assignmentCode?: string;
  payout?: string;
  threatLevel?: string;
  corporateCover?: string;
  syncNote?: string;
  clues: string[];
  hiddenComment: string;
  body: string;
  rawMarkdown: string;
  isLocalDraft?: boolean;
}

export interface OperativeAsset {
  id: string;
  slug: string;
  order: number;
  handle: string;
  fullName: string;
  classification: string;
  factionTie: string;
  availability: string;
  portrait?: string;
  summary: string;
  specialty: string;
  stats: {
    reflex: number;
    tech: number;
    nerve: number;
    street: number;
  };
  loadout: string[];
  hook: string;
  hiddenComment: string;
  body: string;
  rawMarkdown: string;
}

export interface TickerPacket {
  id: string;
  tag: string;
  text: string;
  accent?: 'phosphor' | 'amber' | 'alert' | 'cyan';
}
