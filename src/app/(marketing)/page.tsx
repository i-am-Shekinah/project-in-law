import Link from "next/link";
import {
  ArrowRight,
  Award,
  Check,
  Crown,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Wine,
} from "lucide-react";
import { COMPANIONS } from "@/data/companions";
import { FAQ_ITEMS } from "@/data/faq";
import { TIER_LIST } from "@/data/packages";
import { TESTIMONIALS } from "@/data/testimonials";
import { formatNGN } from "@/lib/formatters";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { CompanionCard } from "@/components/companions/CompanionCard";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";

const TRUST_STATS = [
  {
    value: "1,200+",
    label: "Aunties Silenced",
    note: "Fictional seasonal projection",
  },
  {
    value: "98%",
    label: "Parental Approval",
    note: "Imaginary living-room satisfaction",
  },
  {
    value: "100%",
    label: "Fictional Happiness",
    note: "Zero real charges or obligations",
  },
  {
    value: "0",
    label: "Actual Weddings",
    note: "Strictly satirical entertainment",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Choose Your Gentleman",
    description:
      "Browse twelve curated fictional companions across four tiers—from emotionally economical Nonchalant coders to intimidatingly wealthy CEOs.",
  },
  {
    step: "02",
    title: "Customise Your Experience",
    description:
      "Select the Christmas occasion, traditional or formal dress code, elder-greeting protocol, and optional add-ons like Fake Engagement Rumours.",
  },
  {
    step: "03",
    title: "Secure Your Christmas Happiness",
    description:
      "Confirm your simulated itinerary with zero payment required, print a souvenir receipt, and manage everything from your demo Client Portal.",
  },
];

const WHY_CHOOSE_US = [
  {
    icon: ShieldCheck,
    title: "Auntie-Proof Backstories",
    description:
      "Every gentleman arrives with a pre-rehearsed fictional career, respectful greetings, and zero awkward hesitation around inquisitive relatives.",
  },
  {
    icon: Wine,
    title: "Calibrated Home Training",
    description:
      "From praising Mummy's jollof rice to discussing infrastructure yields with Daddy, etiquette is tailored to your exact family dynamic.",
  },
  {
    icon: Crown,
    title: "Four Distinct Prestige Tiers",
    description:
      "Whether your gathering requires quiet ₦5,000/hour indifference or ₦1,000,000/hour billionaire dominance, we scale to the room.",
  },
  {
    icon: HeartHandshake,
    title: "100% Satirical & Risk-Free",
    description:
      "No real payments, no real matchmaking, and no actual strangers turning up at your gate. Pure Nigerian holiday comedy.",
  },
];

export default function HomePage() {
  const featuredCompanions = COMPANIONS.filter((c) => c.featured);

  return (
    <div>
      {/* 3. Hero */}
      <section className="relative overflow-hidden border-b border-beige-muted bg-emerald-deep text-ivory">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(197,164,109,0.16),transparent_55%)]"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="relative z-10 space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-emerald-rich/80 px-3.5 py-1.5 text-xs font-medium tracking-wider text-champagne uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Christmas 2026 Edition • Fictional Concierge</span>
            </div>

            <h1 className="font-serif text-4xl font-bold leading-[1.12] tracking-tight text-ivory sm:text-5xl lg:text-6xl">
              This Christmas, give your relatives something to talk about.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-ivory/85 sm:text-lg">
              Tired of explaining why you&apos;re still single? Let us introduce you
              to the gentleman your mother has been praying for.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <Link
                href="/book"
                className={cn(
                  buttonVariants({ variant: "gold", size: "lg" }),
                  "w-full sm:w-auto"
                )}
              >
                <span>Find My Christmas Boyfriend</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/companions"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "w-full border-champagne/50 bg-transparent text-ivory hover:bg-emerald-rich hover:text-champagne sm:w-auto"
                )}
              >
                Explore Our Gentlemen
              </Link>
            </div>

            <p className="text-xs text-ivory/65">
              “Your family deserves answers. You deserve peace.” — Satirical frontend experience; no real bookings or payments.
            </p>
          </div>

          <div className="relative lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-champagne/40 bg-emerald-rich shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-christmas.webp"
                alt="Editorial portrait of a tailored gentleman in deep emerald velvet for Christmas 2026"
                className="h-full w-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-deep/90 via-emerald-deep/35 to-transparent p-5">
                <div className="flex items-center justify-between gap-2 text-xs text-ivory">
                  <span className="font-serif text-sm font-semibold text-champagne">
                    The Festive Executive Collection
                  </span>
                  <span className="rounded-full border border-champagne/40 bg-emerald-deep/80 px-2.5 py-0.5">
                    Lagos • Ibadan • Abuja
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Trust Indicators (Satirical) */}
      <section
        aria-label="Satirical agency statistics"
        className="border-b border-beige-muted bg-white py-10"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {TRUST_STATS.map((stat) => (
              <div key={stat.label} className="space-y-1 border-l-2 border-champagne/60 pl-4">
                <p className="font-serif text-3xl font-bold text-emerald-deep sm:text-4xl">
                  {stat.value}
                </p>
                <p className="text-sm font-semibold text-charcoal">{stat.label}</p>
                <p className="text-xs text-muted-foreground">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Featured Companions */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Badge variant="gold">Curated Across All Four Tiers</Badge>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-emerald-deep sm:text-4xl">
              Featured Christmas Gentlemen
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              Select a fictional personality calibrating precisely how impressed—or quiet—you want your aunties to be this December.
            </p>
          </div>
          <Link
            href="/companions"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-deep hover:text-burgundy transition-colors"
          >
            <span>View all 12 companions</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredCompanions.map((companion) => (
            <CompanionCard key={companion.id} companion={companion} />
          ))}
        </div>
      </section>

      {/* 6. How It Works */}
      <section
        id="how-it-works"
        className="scroll-mt-20 border-y border-beige-muted bg-neutral-soft/60 py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center space-y-3">
            <Badge variant="ivory">Three Effortless Steps</Badge>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-emerald-deep sm:text-4xl">
              How Our Fictional Concierge Works
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Because sometimes, all you need is a man in a suit and a convincing backstory.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-xl border border-beige-muted bg-white p-7 shadow-xs"
              >
                <span className="font-serif text-4xl font-bold text-champagne/80">
                  {item.step}
                </span>
                <h3 className="mt-4 font-serif text-xl font-semibold text-emerald-deep">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-charcoal/85">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Why Choose Us */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-5">
            <Badge variant="burgundy">December Survival Strategy</Badge>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-emerald-deep sm:text-4xl">
              Your happiness is our business. Your auntie&apos;s silence is our specialty.
            </h2>
            <p className="text-sm leading-relaxed text-charcoal/85 sm:text-base">
              Designed with the visual poise of a private concierge and the humour of a Lagos group chat, GOD NO GO SHAME US™ turns festive interrogation into comedy gold.
            </p>
            <div className="pt-2">
              <Link
                href="/portal"
                className={cn(buttonVariants({ variant: "outline", size: "default" }))}
              >
                Preview Demo Client Portal
              </Link>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {WHY_CHOOSE_US.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-beige-muted bg-white p-6 shadow-xs"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-deep text-champagne">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-semibold text-emerald-deep">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Testimonials */}
      <section className="border-y border-champagne/25 bg-emerald-deep py-16 text-ivory lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <Badge variant="gold-dark">Satirical Field Reports</Badge>
              <h2 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                Whispers From Fictional Living Rooms
              </h2>
            </div>
            <p className="text-xs text-ivory/70">
              All testimonials below are fictional comedic copy, not real customer reviews.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-champagne/30 bg-emerald-rich/80 p-6"
              >
                <p className="font-serif text-base italic leading-relaxed text-ivory/95">
                  “{item.quote}”
                </p>
                <footer className="mt-6 border-t border-ivory/15 pt-4 text-xs">
                  <p className="font-semibold text-champagne">
                    — {item.author}, {item.location}
                  </p>
                  <p className="text-ivory/65">{item.tierLabel} (Fictional)</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Pricing Overview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-2xl text-center space-y-3">
          <Badge variant="ivory">Exaggerated Fictional Tariffs</Badge>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-emerald-deep sm:text-4xl">
            Four Tiers of Imaginary Prestige
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Transparent fictional hourly rates in Nigerian Naira. Zero real money ever changes hands.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {TIER_LIST.map((tier) => {
            const isCeo = tier.id === "ceo";
            return (
              <div
                key={tier.id}
                className={cn(
                  "flex flex-col justify-between rounded-xl border p-6 transition-shadow hover:shadow-md",
                  isCeo
                    ? "border-champagne bg-emerald-deep text-ivory"
                    : "border-beige-muted bg-white text-charcoal"
                )}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "text-xs font-semibold uppercase tracking-widest",
                        isCeo ? "text-champagne" : "text-muted-foreground"
                      )}
                    >
                      {tier.badgeLabel}
                    </span>
                    {isCeo ? (
                      <Award className="h-4 w-4 text-champagne" aria-hidden="true" />
                    ) : null}
                  </div>
                  <h3
                    className={cn(
                      "font-serif text-xl font-bold",
                      isCeo ? "text-ivory" : "text-emerald-deep"
                    )}
                  >
                    {tier.name}
                  </h3>
                  <p
                    className={cn(
                      "font-serif text-2xl font-bold tabular-nums",
                      isCeo ? "text-champagne" : "text-emerald-deep"
                    )}
                  >
                    {formatNGN(tier.hourlyRate)}
                    <span
                      className={cn(
                        "text-xs font-normal",
                        isCeo ? "text-ivory/70" : "text-muted-foreground"
                      )}
                    >
                      /hour
                    </span>
                  </p>
                  <p
                    className={cn(
                      "text-xs leading-relaxed",
                      isCeo ? "text-ivory/80" : "text-muted-foreground"
                    )}
                  >
                    {tier.description}
                  </p>
                  <ul className="space-y-2 pt-2 border-t border-current/15 text-xs">
                    {tier.specialities.map((spec) => (
                      <li key={spec} className="flex items-start gap-2">
                        <Check
                          className={cn(
                            "mt-0.5 h-3.5 w-3.5 shrink-0",
                            isCeo ? "text-champagne" : "text-emerald-deep"
                          )}
                          aria-hidden="true"
                        />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/companions?tier=${tier.id}`}
                  className={cn(
                    buttonVariants({
                      variant: isCeo ? "gold" : "outline",
                      size: "sm",
                    }),
                    "mt-6 w-full"
                  )}
                >
                  Browse {tier.shortName}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. FAQ Preview */}
      <section className="border-t border-beige-muted bg-neutral-soft/50 py-16 lg:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <Badge variant="ivory">Before You Prepare the Jollof</Badge>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-emerald-deep">
                Frequently Asked Questions
              </h2>
            </div>
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-deep hover:underline"
            >
              <span>View all 10 questions</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <FaqAccordion items={FAQ_ITEMS.slice(0, 4)} />
        </div>
      </section>

      {/* 11. Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-champagne/50 bg-emerald-deep px-6 py-12 text-center text-ivory shadow-xl sm:px-12 sm:py-16">
          <div className="mx-auto max-w-2xl space-y-5">
            <Badge variant="gold-dark">Christmas 2026 Reservations Open (Simulated)</Badge>
            <h2 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
              Silence that nosy auntie this Christmas.
            </h2>
            <p className="text-sm leading-relaxed text-ivory/80 sm:text-base">
              Tired of explaining why you&apos;re still single? We&apos;ve got you, dear. Configure your fictional gentleman in under two minutes.
            </p>
            <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
              <Link
                href="/book"
                className={cn(buttonVariants({ variant: "gold", size: "lg" }))}
              >
                <span>Start Booking Wizard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/portal"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "border-champagne/50 bg-transparent text-ivory hover:bg-emerald-rich hover:text-champagne"
                )}
              >
                Open Demo Client Portal
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
