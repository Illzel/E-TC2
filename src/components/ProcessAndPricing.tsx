import { ArrowRight, Check } from 'lucide-react';
import {
  DIVISIONS,
  type DivisionId,
  PRICING_TIERS,
  PROCESS_STEPS,
} from '../config/site';

interface ProcessAndPricingProps {
  onSelectDivision: (division: DivisionId) => void;
}

export function ProcessAndPricing({ onSelectDivision }: ProcessAndPricingProps) {
  return (
    <>
      <section id="how-it-works" className="border-t border-[#30363d] py-8">
        <div>
          <p className="font-mono text-[11px] tracking-[0.12em] text-[#8b949e] uppercase">
            Execution Protocol
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#e6edf3] uppercase sm:text-3xl">
            Three Steps From Bottleneck To Verified Delivery
          </h2>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {PROCESS_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-[#30363d] bg-[#161b22] p-5"
            >
              <p className="font-mono text-[11px] font-bold tracking-wider text-[#3fb950] uppercase tabular-nums">
                {item.step}
              </p>
              <h3 className="mt-2.5 font-display text-lg font-bold tracking-wide text-[#e6edf3] uppercase">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#8b949e]">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="border-t border-[#30363d] py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.12em] text-[#8b949e] uppercase">
              Transparent Rates &amp; Packages
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#e6edf3] uppercase sm:text-3xl">
              Upfront Pricing For Consumers, Creators &amp; Teams
            </h2>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-[#8b949e]">
            No hidden diagnostic traps. Confirm flat-rate or exact part costs before any bench work
            or production begins.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PRICING_TIERS.map((tier) => {
            const division = DIVISIONS.find((d) => d.id === tier.divisionId)!;

            return (
              <div
                key={tier.divisionId}
                className={`flex flex-col justify-between rounded-xl border border-[#30363d] bg-[#161b22] p-5 transition-colors duration-150 ${division.borderHoverClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${division.tagClass}`}
                    >
                      {division.code}
                    </span>
                    <span className="font-mono text-[11px] text-[#8b949e]">
                      {division.shortLabel}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold tracking-wide text-[#e6edf3] uppercase">
                    {tier.title}
                  </h3>

                  <div className="mt-3 border-b border-[#30363d] pb-3">
                    <p className="font-mono text-2xl font-bold tracking-tight text-[#e6edf3] tabular-nums">
                      {tier.price}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[#8b949e] uppercase">
                      {tier.unit}
                    </p>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#8b949e]">{tier.description}</p>

                  <ul className="mt-3.5 space-y-2">
                    {tier.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[#e6edf3]/90"
                      >
                        <Check
                          className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${division.textAccentClass}`}
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectDivision(tier.divisionId)}
                  className={`mt-5 inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-2 rounded-md px-4 py-2 font-display text-xs font-medium tracking-wider uppercase transition-colors ${division.buttonAccentClass}`}
                >
                  {tier.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
