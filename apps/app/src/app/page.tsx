import type { Metadata } from "next";

import Image from "next/image";
import Link from "next/link";
import {
  IconActivity,
  IconArrowDown,
  IconChartBar,
  IconDownload,
  IconFlame,
  IconLayoutGrid,
  IconShare,
  IconTrendingUp,
  IconTrophy,
} from "@tabler/icons-react";

import { SOURCE_CODE_URL } from "@/constants/links";

import { Reveal } from "./Reveal";
import { TypingDemo } from "./TypingDemo";

export const metadata: Metadata = {
  title: "KeyDown — Adaptive Typing Trainer",
  description:
    "Free adaptive typing trainer that analyzes your mistakes and generates text targeting your weak spots. Built on real English word frequency data.",
  alternates: {
    canonical: "https://keydown.io",
  },
};

export default function MainLandingPage() {
  const w = "container mx-auto max-w-[1100px] px-5";

  return (
    <div className="bg-base-200 text-base-content min-h-screen">
      {/* ═══ NAV ═══ */}
      <nav className="navbar bg-base-200/75 border-base-content/30 fixed top-0 right-0 left-0 z-50 border-b px-5 backdrop-blur-xl">
        <div className={`${w} flex w-full items-center justify-between`}>
          <Link
            href="/"
            className="text-base-content flex items-center gap-2.5 text-lg font-bold no-underline"
          >
            <Logo /> KeyDown
          </Link>
          <div className="hidden items-center gap-1 md:flex">
            <Link href="#how" className="btn btn-ghost btn-sm text-base-content">
              How it works
            </Link>
            <Link href="#features" className="btn btn-ghost btn-sm text-base-content">
              Features
            </Link>
            <Link href="/leaderboard" className="btn btn-ghost btn-sm text-base-content">
              Leaderboard
            </Link>
            <Link href="/train" className="btn btn-primary btn-sm ml-2 font-semibold">
              Start typing
            </Link>
          </div>
        </div>
      </nav>

      {/* ═══ HERO ═══ */}
      <section className="relative overflow-hidden pt-36 pb-16 md:pt-44 md:pb-24">
        <div className="bg-primary/6 pointer-events-none absolute -top-48 left-1/2 h-125 w-175 -translate-x-1/2 rounded-full blur-3xl" />
        <div className={`${w} relative text-center`}>
          {/* badge */}
          <div className="badge badge-lg badge-outline border-primary/50 bg-primary/6 text-primary animate-fade-down mb-8 inline-flex items-center gap-2">
            <span className="bg-primary h-1.5 w-1.5 animate-pulse rounded-full" />
            Adaptive typing trainer
          </div>

          <h1 className="text-base-content animate-fade-down animation-delay-100 mb-6 text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl md:text-7xl">
            Practice the keys
            <br />
            you <span className="text-primary">actually miss</span>
          </h1>

          <p className="text-base-content/50 animate-fade-down animation-delay-200 mx-auto mb-10 max-w-xl text-base leading-relaxed md:text-xl">
            KeyDown analyzes your mistakes in real time and generates text weighted toward
            your weak n-grams. Not random words — targeted practice.
          </p>

          <div className="animate-fade-down animation-delay-300 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/train"
              className="btn btn-primary btn-lg shadow-primary/15 font-semibold shadow-lg"
            >
              Start typing — it&apos;s free
            </Link>
            <Link href="#how" className="btn btn-outline btn-lg font-medium">
              See how it works
              <IconArrowDown size={18} className="ml-1" />
            </Link>
          </div>

          {/* demo */}
          <div className="animate-fade-up animation-delay-500 mt-16">
            <TypingDemo />
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <Reveal id="how" className="py-20 md:py-28">
        <div className={w}>
          <SectionHeader
            label="How it works"
            title="Three steps to faster fingers"
            desc="No lessons. No drills. Just type natural English — KeyDown handles the rest."
          />
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            <StepCard
              num="1"
              title="Type naturally"
              desc="Practice with real words from a billion-word corpus — the same language you read, write, and speak every day."
            >
              the system will provide
              <br />
              additional words for each
              <br />
              particular combination…
            </StepCard>

            <StepCard
              num="2"
              title="We find your weak spots"
              desc={
                <>
                  Every keystroke is analyzed. KeyDown tracks which n-grams — letter
                  combos like <Keycap>th</Keycap> <Keycap>ght</Keycap>{" "}
                  <Keycap>tion</Keycap> — cause errors.
                </>
              }
            >
              <span className="text-error bg-error/10 rounded-sm px-1">th</span> → 82%
              accuracy
              <br />
              <span className="text-error bg-error/10 rounded-sm px-1">ght</span> → 76%
              accuracy
              <br />
              <span className="text-primary font-semibold">ing</span> → 98% accuracy
            </StepCard>

            <StepCard
              num="3"
              title="Text adapts to you"
              desc="The next sentence is weighted toward words containing your weakest n-grams. You practice what you need, not what you already know."
            >
              <span className="text-primary font-semibold">th</span>ough
              <span className="text-primary font-semibold">t</span> ·{" "}
              <span className="text-primary font-semibold">th</span>rough · ni
              <span className="text-primary font-semibold">ght</span>
              <br />s<span className="text-primary font-semibold">tr</span>eng
              <span className="text-primary font-semibold">th</span> ·{" "}
              <span className="text-primary font-semibold">th</span>rea
              <span className="text-primary font-semibold">t</span> · li
              <span className="text-primary font-semibold">ght</span>
            </StepCard>
          </div>
        </div>
      </Reveal>

      {/* ═══ THE DIFFERENCE ═══ */}
      <Reveal
        id={undefined}
        className="bg-base-300 border-base-content/30 border-y py-20 md:py-28"
      >
        <div className={w}>
          <SectionHeader
            label="The difference"
            title="Random practice vs. targeted practice"
            desc="Most typing trainers give you random words. You spend 80% of your time on keys you already know."
          />
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* other trainers */}
            <div className="card bg-base-200 border-base-content/30 border">
              <div className="card-body p-8">
                <p className="text-base-content/50 mb-3 text-xs font-semibold tracking-widest uppercase">
                  Other trainers
                </p>
                <h3 className="text-base-content/50 mb-3 text-xl font-semibold">
                  Random words, random order
                </h3>
                <p className="text-base-content/50 mb-6 text-sm leading-relaxed">
                  Every session is the same difficulty. No memory of your mistakes. No
                  adaptation.
                </p>
                <div className="bg-base-300 text-base-content/30 rounded-lg p-5 text-sm leading-[1.9]">
                  apple orange banana table
                  <br />
                  green river stone plant
                  <br />
                  house chair window light
                </div>
              </div>
            </div>

            {/* keydown */}
            <div className="card bg-base-200 border-primary border-2 shadow-[0_0_40px_oklch(69.6%_0.17_162.48/0.06)]">
              <div className="card-body p-8">
                <p className="text-primary mb-3 text-xs font-semibold tracking-widest uppercase">
                  KeyDown
                </p>
                <h3 className="text-base-content mb-3 text-xl font-semibold">
                  Your mistakes shape your practice
                </h3>
                <p className="text-base-content/50 mb-6 text-sm leading-relaxed">
                  If you fumble &quot;th&quot; and &quot;ght&quot;, the next sentence is
                  packed with words that drill those combos.
                </p>
                <div className="bg-base-300 text-base-content/50 rounded-lg p-5 text-sm leading-[1.9]">
                  <span className="text-primary border-primary/50 border-b border-dashed font-semibold">
                    through
                  </span>{" "}
                  the{" "}
                  <span className="text-primary border-primary/50 border-b border-dashed font-semibold">
                    thought
                  </span>
                  ful
                  <br />
                  ni
                  <span className="text-primary border-primary/50 border-b border-dashed font-semibold">
                    ght
                  </span>{" "}
                  she{" "}
                  <span className="text-primary border-primary/50 border-b border-dashed font-semibold">
                    th
                  </span>
                  rew{" "}
                  <span className="text-primary border-primary/50 border-b border-dashed font-semibold">
                    th
                  </span>
                  ree
                  <br />
                  <span className="text-primary border-primary/50 border-b border-dashed font-semibold">
                    bright
                  </span>{" "}
                  <span className="text-primary border-primary/50 border-b border-dashed font-semibold">
                    th
                  </span>
                  reads across
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>

      {/* ═══ FEATURES ═══ */}
      <Reveal id="features" className="py-20 md:py-28">
        <div className={w}>
          <SectionHeader
            label="Features"
            title="Built for people who care about typing"
            desc="Whether you're learning a new layout or sharpening your daily speed."
          />
          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
            <FeatureCard
              icon={<IconActivity size={22} />}
              title="Adaptive engine"
              desc="Real-time n-gram analysis adjusts text generation on the fly. Your practice evolves as your skills do."
            />
            <FeatureCard
              icon={<IconChartBar size={22} />}
              title="Session & weekly stats"
              desc="WPM, accuracy, error distribution — per session and across your week. See progress at a glance."
            />
            <FeatureCard
              icon={<IconFlame size={22} />}
              title="Daily streaks"
              desc="One session a day keeps your streak alive. See how many days in a row you have practiced."
            />
            <FeatureCard
              icon={<IconTrophy size={22} />}
              title="Leaderboard of improvement"
              desc="Ranked by how much faster you got this week, not by raw speed. Join only if you want to."
            />
            <FeatureCard
              icon={<IconShare size={22} />}
              title="Shareable sessions"
              desc="Publish a read-only link to any session and show your speed, accuracy, and heatmap to anyone."
            />
            <FeatureCard
              icon={<IconLayoutGrid size={22} />}
              title="Per-key heatmaps"
              desc="Visualize exactly which keys trip you up most. See error density across your entire keyboard."
            />
            <FeatureCard
              icon={<IconTrendingUp size={22} />}
              title="Long-term trends"
              desc="Monthly and yearly progress charts. N-gram error trends over time. Speed-vs-accuracy scatter plots."
            />
            <FeatureCard
              icon={<IconDownload size={22} />}
              title="Export & reports"
              desc="Download your progress as CSV or JSON. Perfect for tracking team performance or personal milestones."
            />
          </div>
        </div>
      </Reveal>

      {/* ═══ CORPUS BANNER ═══ */}
      <Reveal as="div" className="border-base-content/30 bg-base-300 border-y py-14">
        <div className={`${w} text-center`}>
          <p className="text-base-content/50 mx-auto max-w-2xl text-base leading-relaxed">
            Practice words come from the{" "}
            <span className="text-base-content font-semibold">
              Corpus of Contemporary American English
            </span>{" "}
            — <span className="text-primary font-semibold">1 billion words</span> across
            fiction, magazines, newspapers, and academic texts. Not random letter soup.
            Real language, frequency-ranked.
          </p>
        </div>
      </Reveal>

      {/* ═══ FINAL CTA ═══ */}
      <section className="relative overflow-hidden py-28 text-center md:py-36">
        <div className="bg-primary/6 pointer-events-none absolute bottom-0 left-1/2 h-100 w-150 -translate-x-1/2 rounded-full blur-3xl" />
        <div className={`${w} relative`}>
          <h2 className="text-base-content mb-4 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Stop practicing what you
            <br />
            already know
          </h2>
          <p className="text-base-content/50 mb-8 text-lg">
            Join KeyDown and start improving where it matters.
          </p>
          <Link
            href="/train"
            className="btn btn-primary btn-lg shadow-primary/15 px-10 text-lg font-semibold shadow-lg"
          >
            Start typing — it&apos;s free
          </Link>
        </div>
      </section>

      {/* ═══ FOOTER ═══ */}
      <footer className="border-base-content/30 border-t py-8">
        <div
          className={`${w} flex flex-col items-center justify-between gap-4 md:flex-row`}
        >
          <span className="text-base-content/50 text-xs">
            © {CURRENT_YEAR} Eternity Cat, LLC
          </span>
          <div className="flex gap-5">
            <Link
              href="/privacy"
              className="text-base-content/50 hover:text-base-content text-xs transition-colors"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-base-content/50 hover:text-base-content text-xs transition-colors"
            >
              Terms
            </Link>
            <a
              href="mailto:support@keydown.io"
              className="text-base-content/50 hover:text-base-content text-xs transition-colors"
            >
              Contact
            </a>
            <a
              href={SOURCE_CODE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-base-content/50 hover:text-base-content text-xs transition-colors"
            >
              Source code
            </a>
          </div>
        </div>
      </footer>

      {/* ─── Keyframe animations ─── */}
      <style>{`
        @keyframes fadeDown {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

const CURRENT_YEAR = new Date().getFullYear();

// ─── Logo ───
function Logo({ size = 28 }) {
  return <Image src="/images/logo.svg" width={size} height={size} alt="KeyDown logo" />;
}

// ─── Keycap badge ───
function Keycap({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="border-base-content/30 bg-base-300/60 inline-flex h-7 min-w-8 items-center justify-center rounded-md border px-2 text-xs font-semibold"
      style={{
        borderBottomWidth: "3px",
        borderBottomColor: "oklch(69.6% 0.17 162.48 / 30%)",
      }}
    >
      {children}
    </span>
  );
}

// ─── Section header ───
function SectionHeader({
  label,
  title,
  desc,
  center,
}: {
  label: string;
  title: string;
  desc?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "text-center" : ""}>
      <p className="text-primary mb-3 text-xs font-semibold tracking-[0.12em] uppercase">
        {label}
      </p>
      <h2 className="text-base-content mb-3 text-3xl font-bold tracking-tight md:text-4xl">
        {title}
      </h2>
      {desc && (
        <p
          className={`text-base-content/50 text-base leading-relaxed md:text-lg ${center ? "mx-auto max-w-xl" : "max-w-lg"}`}
        >
          {desc}
        </p>
      )}
    </div>
  );
}

// ─── Step card ───
function StepCard({
  num,
  title,
  desc,
  children,
}: {
  num: string;
  title: string;
  desc: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="card bg-base-300 border-base-content/30 hover:border-primary/50 border transition-all duration-300 hover:shadow-lg hover:shadow-black/15">
      <div className="card-body p-7">
        <div className="badge badge-primary badge-outline badge-lg mb-3 font-bold">
          {num}
        </div>
        <h3 className="card-title text-base-content text-lg">{title}</h3>
        <p className="text-base-content/50 text-sm leading-relaxed">{desc}</p>
        <div className="bg-base-200 text-base-content/50 mt-4 rounded-lg p-4 text-xs leading-[1.9]">
          {children}
        </div>
      </div>
    </div>
  );
}

// ─── Feature card ───
function FeatureCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="card bg-base-300 border-base-content/30 hover:border-primary/50 border transition-all duration-300">
      <div className="card-body p-7">
        <div className="bg-primary/10 text-primary mb-3 flex h-11 w-11 items-center justify-center rounded-xl">
          {icon}
        </div>
        <h3 className="card-title text-base-content text-base">{title}</h3>
        <p className="text-base-content/50 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
