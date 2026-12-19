import { Glasses } from 'lucide-react';

const MARQUEE_ITEMS = [
  'Óculos de Grau',
  'Solares',
  'Laboratório Próprio',
  'Lentes Sob Medida',
  'Até 10x sem juros',
  'Timon – MA',
] as const;

/**
 * Sleek, continuously scrolling flagship optical store ribbon.
 * Duplicates the track cleanly for a seamless, gapless infinite loop.
 */
export function OpticalMarquee() {
  const renderTrack = (copyIndex: number) => (
    <div
      key={copyIndex}
      aria-hidden={copyIndex > 0 ? true : undefined}
      className="flex shrink-0 items-center gap-7 sm:gap-10 pr-7 sm:pr-10"
    >
      {MARQUEE_ITEMS.map((label) => (
        <span
          key={`${copyIndex}-${label}`}
          className="inline-flex items-center gap-7 sm:gap-10 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-[#F5EFE3] whitespace-nowrap"
        >
          <span className="inline-flex items-center gap-2.5">
            {label === 'Óculos de Grau' && (
              <Glasses className="w-3.5 h-3.5 text-[#D8C299] stroke-[1.6] shrink-0" aria-hidden="true" />
            )}
            <span>{label}</span>
          </span>
          <span
            aria-hidden="true"
            className="w-1 h-1 rounded-full bg-[#D8C299]/75 shrink-0"
          />
        </span>
      ))}
    </div>
  );

  return (
    <div className="oculare-marquee w-full overflow-hidden bg-[#1A332C] border-y border-[#132620] py-2.5 sm:py-3 select-none">
      <div className="flex w-max animate-oculare-marquee">
        {renderTrack(0)}
        {renderTrack(1)}
        {renderTrack(2)}
        {renderTrack(3)}
        {renderTrack(4)}
        {renderTrack(5)}
      </div>
    </div>
  );
}
