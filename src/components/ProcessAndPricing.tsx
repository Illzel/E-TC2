import { ArrowRight, Check, PhoneCall } from 'lucide-react';
import {
  DIVISIONS,
  type DivisionId,
  MONTHLY_SUBSCRIPTION_PLAN,
  PRICING_TIERS,
  PROCESS_STEPS,
  SITE_CONFIG,
} from '../config/site';

interface ProcessAndPricingProps {
  onSelectDivision: (division: DivisionId) => void;
  onSelectSubscription: () => void;
}

export function ProcessAndPricing({
  onSelectDivision,
  onSelectSubscription,
}: ProcessAndPricingProps) {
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
            Pay per division as needed, or bundle all four divisions under one $225/month
            all-access subscription with no hidden diagnostic traps.
          </p>
        </div>

        {/* Featured All-Access Monthly Subscription — All 4 Divisions ($225/mo) */}
        <div
          id="pricing-subscription"
          data-testid="all-access-subscription-card"
          className="mt-5 rounded-xl border border-[#238636] bg-[#161b22] p-5 sm:p-6"
        >
          <div className="flex flex-col justify-between gap-5 border-b border-[#30363d] pb-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-semibold tracking-[0.1em] text-[#3fb950] uppercase">
                {MONTHLY_SUBSCRIPTION_PLAN.kicker}
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#e6edf3] uppercase sm:text-3xl">
                {MONTHLY_SUBSCRIPTION_PLAN.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#8b949e] sm:text-sm">
                {MONTHLY_SUBSCRIPTION_PLAN.summary}
              </p>
            </div>

            <div className="shrink-0 md:text-right">
              <div className="flex items-baseline gap-1.5 md:justify-end">
                <span className="font-mono text-3xl font-bold tracking-tight text-[#e6edf3] tabular-nums sm:text-4xl">
                  {MONTHLY_SUBSCRIPTION_PLAN.price}
                </span>
                <span className="font-mono text-xs font-medium text-[#3fb950]">/ mo</span>
              </div>
              <p className="mt-0.5 font-mono text-[10px] tracking-wider text-[#8b949e] uppercase">
                {MONTHLY_SUBSCRIPTION_PLAN.billingCycle}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
            {MONTHLY_SUBSCRIPTION_PLAN.divisionCoverage.map((item) => {
              const division = DIVISIONS.find((d) => d.id === item.divisionId)!;
              return (
                <div
                  key={item.divisionId}
                  className="flex items-start gap-2.5 border-b border-[#30363d]/60 pb-3 last:border-b-0 sm:pb-3.5"
                >
                  <Check
                    className={`mt-0.5 h-4 w-4 shrink-0 ${division.textAccentClass}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-xs font-semibold text-[#e6edf3]">
                      <span className={`font-mono text-[10px] font-bold ${division.textAccentClass}`}>
                        {item.code}
                      </span>
                      <span aria-hidden="true" className="text-[#30363d]">
                        /
                      </span>
                      <span>{item.label}</span>
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#8b949e]">{item.included}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-col justify-between gap-4 border-t border-[#30363d] pt-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-[#8b949e]">
              <span>All 4 divisions included</span>
              <span aria-hidden="true">·</span>
              <span>Cancel anytime</span>
              <span aria-hidden="true">·</span>
              <span>Parts billed at exact cost</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={SITE_CONFIG.secretaryPhoneHref}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-[#30363d] bg-[#0d1117] px-3.5 py-2 font-mono text-xs font-medium whitespace-nowrap text-[#e6edf3] transition-colors hover:border-[#388bfd] hover:text-white"
              >
                <PhoneCall className="h-3.5 w-3.5 text-[#3fb950]" aria-hidden="true" />
                {SITE_CONFIG.secretaryPhoneDisplay}
              </a>
              <button
                type="button"
                data-testid="select-monthly-subscription-btn"
                onClick={onSelectSubscription}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-md bg-[#238636] px-4 py-2 font-display text-xs font-medium tracking-wider whitespace-nowrap text-white uppercase transition-colors hover:bg-[#2ea043]"
              >
                {MONTHLY_SUBSCRIPTION_PLAN.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <p className="mt-6 font-mono text-[11px] tracking-[0.1em] text-[#8b949e] uppercase">
          Or Pay Per Division (Single-Track Rates)
        </p>

        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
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
