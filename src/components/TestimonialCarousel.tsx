import { useState } from 'react';
import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import { DIVISIONS, type DivisionId, TESTIMONIALS } from '../config/site';
import { getNextIndex, getPrevIndex } from '../utils/carousel';

interface TestimonialCarouselProps {
  onSelectDivision: (division: DivisionId) => void;
}

export function TestimonialCarousel({ onSelectDivision }: TestimonialCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const activeItem = TESTIMONIALS[activeIndex] ?? TESTIMONIALS[0];
  const activeDivision = DIVISIONS.find((d) => d.id === activeItem.divisionId)!;

  function handlePrev() {
    setActiveIndex((prev) => getPrevIndex(prev, TESTIMONIALS.length));
  }

  function handleNext() {
    setActiveIndex((prev) => getNextIndex(prev, TESTIMONIALS.length));
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="border-t border-[#30363d] py-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.12em] text-[#3fb950] uppercase">
            Live Verification · Client Outcomes
          </p>
          <h2
            id="testimonials-heading"
            className="mt-1 font-display text-2xl font-bold tracking-tight text-[#e6edf3] uppercase sm:text-3xl"
          >
            Verified Results Across All Four Divisions
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[#8b949e] tabular-nums">
            0{activeIndex + 1} / 0{TESTIMONIALS.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous testimonial"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#30363d] bg-[#161b22] text-[#e6edf3] transition-colors hover:border-[#8b949e]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next testimonial"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#30363d] bg-[#161b22] text-[#e6edf3] transition-colors hover:border-[#8b949e]"
            >
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        <article
          aria-live="polite"
          data-testid="active-testimonial-card"
          className="flex flex-col justify-between rounded-xl border border-[#238636]/70 bg-[#238636]/[0.06] p-5 sm:p-6 xl:col-span-7"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#30363d] pb-4">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${activeDivision.tagClass}`}
                >
                  {activeDivision.code}
                </span>
                <span className="font-mono text-xs text-[#e6edf3]">
                  {activeDivision.shortLabel}
                </span>
              </div>

              <div className="text-right">
                <p className="font-mono text-xl font-bold tracking-tight text-[#e6edf3] tabular-nums">
                  {activeItem.metric}
                </p>
                <p className="font-mono text-[10px] text-[#8b949e] uppercase">
                  {activeItem.metricLabel}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-3">
              <Quote
                className={`mt-1 h-4 w-4 shrink-0 ${activeDivision.textAccentClass}`}
                aria-hidden="true"
              />
              <blockquote className="text-sm leading-relaxed text-[#e6edf3] sm:text-base">
                &ldquo;{activeItem.quote}&rdquo;
              </blockquote>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#30363d] pt-4">
            <div>
              <p className="text-sm font-bold text-[#e6edf3]">{activeItem.clientName}</p>
              <p className="mt-0.5 font-mono text-[11px] text-[#8b949e]">
                {activeItem.clientRole} · {activeItem.location}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectDivision(activeItem.divisionId)}
              className={`inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-md px-3.5 py-2 font-display text-xs font-medium tracking-wider whitespace-nowrap uppercase transition-colors ${activeDivision.buttonAccentClass}`}
            >
              Start {activeDivision.shortLabel}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>

        <div
          role="tablist"
          aria-label="Select division testimonial"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:col-span-5 xl:grid-cols-1"
        >
          {TESTIMONIALS.map((item, idx) => {
            const divMeta = DIVISIONS.find((d) => d.id === item.divisionId)!;
            const isSelected = idx === activeIndex;

            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`flex cursor-pointer flex-col justify-center gap-1.5 rounded-xl border p-3.5 text-left transition-colors duration-150 ${
                  isSelected
                    ? 'border-[#238636] bg-[#161b22]'
                    : `border-[#30363d] bg-[#161b22]/60 hover:bg-[#161b22] ${divMeta.borderHoverClass}`
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="flex items-center gap-2 whitespace-nowrap">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${divMeta.indicatorDotClass}`}
                      aria-hidden="true"
                    />
                    <span className={`font-mono text-[11px] font-semibold ${divMeta.textAccentClass}`}>
                      {divMeta.shortLabel}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-xs font-bold text-[#e6edf3] tabular-nums">
                    {item.metric}
                  </span>
                </div>

                <div className="flex w-full items-baseline justify-between gap-2">
                  <span className="min-w-0 truncate text-xs text-[#e6edf3]/90">
                    {item.clientName}
                    <span className="text-[#8b949e]"> · {item.clientRole}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-[#8b949e]">
                    {item.metricLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
