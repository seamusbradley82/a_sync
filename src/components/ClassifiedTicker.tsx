import type { TickerPacket } from '../types/content';

interface ClassifiedTickerProps {
  packets: TickerPacket[];
  onSelectPacket?: (packetId: string) => void;
}

export function ClassifiedTicker({ packets, onSelectPacket }: ClassifiedTickerProps) {
  const repeated = [...packets, ...packets];

  const getTagColor = (accent?: TickerPacket['accent']) => {
    switch (accent) {
      case 'amber':
        return 'text-[#f5b041]';
      case 'alert':
        return 'text-[#ff4d6d]';
      case 'cyan':
        return 'text-[#38bdf8]';
      default:
        return 'text-[#39ff72]';
    }
  };

  return (
    <div
      className="ticker-wrapper relative w-full overflow-hidden bg-[#071009] border-b border-[#173620] py-2"
      role="region"
      aria-label="Intercepted classified data stream"
    >
      <div className="ticker-track flex items-center gap-10 whitespace-nowrap font-mono text-xs">
        {repeated.map((packet, idx) => (
          <button
            key={`${packet.id}-${idx}`}
            type="button"
            onClick={() => onSelectPacket?.(packet.id)}
            className="inline-flex items-center gap-2.5 text-[#9ed9b0] hover:text-[#39ff72] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#39ff72] px-1"
          >
            <span className={`font-semibold tracking-wider ${getTagColor(packet.accent)}`}>
              [{packet.tag}]
            </span>
            <span>{packet.text}</span>
            <span className="text-[#275935] pl-4" aria-hidden="true">
              ///
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
