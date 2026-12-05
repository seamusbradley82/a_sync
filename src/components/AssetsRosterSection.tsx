import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Shield } from 'lucide-react';
import type { OperativeAsset } from '../types/content';
import { EvidenceImage } from './EvidenceImage';
import { HtmlComment } from './HtmlComment';
import { MarkdownBody } from './MarkdownBody';

interface AssetsRosterSectionProps {
  assets: OperativeAsset[];
  selectedAssetId: string | null;
  onSelectAsset: (assetId: string) => void;
}

function WireframeFixerPortrait({ handle }: { handle: string }) {
  return (
    <div className="w-full aspect-[3/4] bg-[#07110a] border border-[#173620] flex flex-col items-center justify-between p-6 text-center relative overflow-hidden">
      <div className="w-full flex items-center justify-between font-mono text-[11px] text-[#78ab87]">
        <span>BIOMETRIC_SCRUB</span>
        <span className="text-[#f5b041]">[NO_OPTIC]</span>
      </div>

      {/* Custom inline SVG wireframe silhouette for slot #4 without external/extra image call */}
      <svg
        viewBox="0 0 180 220"
        className="w-40 h-48 text-[#39ff72]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        aria-hidden="true"
      >
        <circle cx="90" cy="68" r="32" strokeDasharray="4 3" opacity="0.85" />
        <path d="M58 68 C58 46, 122 46, 122 68" opacity="0.6" />
        <line x1="72" y1="66" x2="84" y2="66" stroke="#f5b041" strokeWidth="2" />
        <line x1="96" y1="66" x2="108" y2="66" stroke="#f5b041" strokeWidth="2" />
        <path d="M36 188 C38 134, 60 118, 90 118 C120 118, 142 134, 144 188" opacity="0.8" />
        <path d="M68 118 L90 156 L112 118" stroke="#38bdf8" opacity="0.7" />
        <line x1="20" y1="30" x2="160" y2="30" opacity="0.2" />
        <line x1="20" y1="110" x2="160" y2="110" opacity="0.2" />
        <line x1="20" y1="190" x2="160" y2="190" opacity="0.2" />
      </svg>

      <div className="w-full border-t border-[#173620] pt-3 font-mono text-xs text-[#9ed9b0]">
        <span>CHANNEL: {handle}</span>
      </div>
    </div>
  );
}

export function AssetsRosterSection({
  assets,
  selectedAssetId,
  onSelectAsset,
}: AssetsRosterSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(assets[0]?.id ?? null);

  return (
    <section
      id="assets-roster"
      className="max-w-[1200px] mx-auto px-6 py-14 border-t border-[#173620]"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#173620]">
        <div>
          <p className="font-mono text-xs text-[#f5b041] mb-2">
            Pre-Generated Campaign Operatives
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#e6ffed] text-balance phosphor-glow">
            Assets &amp; Fixers Roster
          </h2>
        </div>
        <p className="text-sm md:text-base text-[#9ed9b0] max-w-xl leading-relaxed">
          Select an available street asset or corporate defector to run your first assignment. Selecting an operative binds their loadout and street hook directly to your active contract dossier.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10">
        {assets.map((asset) => {
          const isSelected = asset.id === selectedAssetId;
          const isExpanded = asset.id === expandedId;

          return (
            <article
              key={asset.id}
              className={`flex flex-col justify-between bg-[#09130c] border transition-colors p-6 ${
                isSelected ? 'border-[#39ff72]' : 'border-[#173620]'
              }`}
            >
              {/* Hidden DOM comment Easter egg for each pre-gen asset */}
              <HtmlComment text={asset.hiddenComment} />

              <div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                  <div className="sm:col-span-5">
                    {asset.portrait ? (
                      <EvidenceImage
                        src={asset.portrait}
                        alt={`${asset.handle} — ${asset.fullName}`}
                        aspectClass="aspect-[3/4]"
                      />
                    ) : (
                      <WireframeFixerPortrait handle={asset.handle} />
                    )}
                  </div>

                  <div className="sm:col-span-7 space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-xs">
                        <span className="text-[#f5b041]">{asset.classification}</span>
                        {isSelected ? (
                          <span className="text-[#39ff72] font-semibold">Active</span>
                        ) : null}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#e6ffed] mt-1">
                        {asset.handle}
                      </h3>
                      <p className="font-mono text-xs text-[#78ab87] mt-0.5">
                        {asset.fullName} · {asset.factionTie}
                      </p>
                    </div>

                    <p className="text-sm text-[#c8f7d4] leading-relaxed">
                      {asset.summary}
                    </p>

                    {/* Tabular Stats Grid */}
                    <dl className="grid grid-cols-4 gap-2 pt-3 border-t border-[#173620] font-mono tabular-nums">
                      <div>
                        <dt className="text-[11px] text-[#78ab87]">REF</dt>
                        <dd className="text-base font-semibold text-[#39ff72]">
                          {asset.stats.reflex}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-[#78ab87]">TECH</dt>
                        <dd className="text-base font-semibold text-[#39ff72]">
                          {asset.stats.tech}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-[#78ab87]">NERVE</dt>
                        <dd className="text-base font-semibold text-[#39ff72]">
                          {asset.stats.nerve}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-[#78ab87]">STREET</dt>
                        <dd className="text-base font-semibold text-[#39ff72]">
                          {asset.stats.street}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Expandable Loadout & Street Hook */}
                {isExpanded ? (
                  <div className="mt-6 pt-5 border-t border-[#173620] space-y-4">
                    <div>
                      <h4 className="font-mono text-xs text-[#78ab87] mb-2">
                        Issued Hardware &amp; Gear
                      </h4>
                      <ul className="space-y-1.5 text-sm text-[#c8f7d4]">
                        {asset.loadout.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2.5">
                            <span className="font-mono text-xs text-[#39ff72] mt-1">
                              +
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-[#173620]">
                      <h4 className="font-mono text-xs text-[#f5b041] mb-1.5">
                        Assignment 01 Hook
                      </h4>
                      <p className="text-sm text-[#e6ffed] leading-relaxed">
                        {asset.hook}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#173620]">
                      <MarkdownBody content={asset.body} />
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Action Row */}
              <div className="mt-6 pt-4 border-t border-[#173620] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId((prev) => (prev === asset.id ? null : asset.id))
                  }
                  className="inline-flex items-center gap-1.5 font-mono text-xs text-[#78ab87] hover:text-[#39ff72] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      <span>Hide Loadout</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      <span>Inspect Loadout &amp; Bio</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onSelectAsset(asset.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#39ff72] text-[#041106]'
                      : 'border border-[#39ff72] text-[#39ff72] hover:bg-[#39ff72]/10'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Selected Asset</span>
                    </>
                  ) : (
                    <>
                      <Shield className="w-3.5 h-3.5" />
                      <span>Select Asset</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
