import type { Metadata } from "next";
import type { FC, PropsWithChildren } from "react";

import Link from "next/link";

import { Logo } from "@/components/Logo";
import { LEARN_PARAM } from "@/constants/learning";
import { SOURCE_CODE_URL } from "@/constants/links";

import { TypingDemo } from "./TypingDemo";

export const metadata: Metadata = {
  title: "KeyDown: Learn a New Keyboard or Layout",
  description:
    "Free typing trainer for a new keyboard or layout: Moonlander, Voyager and other split keyboards, Colemak, Dvorak and more. Letters open one by one, and the text adapts to your mistakes.",
  alternates: {
    canonical: "https://keydown.io",
  },
};

const MainLandingPage: FC = () => (
  <div className="min-h-screen">
    <nav className="bg-base-200 border-base-content/10 sticky top-0 z-30 border-b">
      <div
        className={`${WIDTH} flex min-h-16 flex-wrap items-center justify-between gap-x-4`}
      >
        <Logo />
        <div className="flex items-center gap-1 text-sm">
          <Link href="#how" className={`${NAV_LINK} hidden md:block`}>
            How it works
          </Link>
          <Link href="#features" className={`${NAV_LINK} hidden md:block`}>
            Features
          </Link>
          <Link href="/leaderboard" className={`${NAV_LINK} hidden sm:block`}>
            Leaderboard
          </Link>
          <Link href="/profile/login" className={NAV_LINK}>
            Log in
          </Link>
          <Link href="/train" className="btn btn-primary btn-sm ml-2">
            Start typing
          </Link>
        </div>
      </div>
    </nav>

    <main>
      <header className={`${WIDTH} pt-14 pb-20 md:pt-20 md:pb-28`}>
        <div className="mb-10 grid items-end gap-6 md:mb-14 md:grid-cols-[1.35fr_1fr] md:gap-12">
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Learn your new keyboard or layout
          </h1>
          <div>
            <p className="text-base-content/70 mb-6 text-lg text-pretty">
              Start with six letters and real words. New letters open when you are ready,
              and the text always has more of what you miss.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href={LEARN_URL} className="btn btn-primary">
                Start with six letters
              </Link>
              <Link href="/train" className="btn btn-outline">
                I know all the keys
              </Link>
            </div>
          </div>
        </div>

        <TypingDemo />
      </header>

      <section
        id="how"
        className="border-base-content/10 scroll-mt-16 border-t py-20 md:py-28"
      >
        <div className={WIDTH}>
          <SectionHeader
            title="From six letters to full speed"
            text="You type real English words from the first minute. No account needed."
          />
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            <Step
              title="Start with six letters"
              text="The first texts use only E, T, A, O, I and N. The keyboard on the screen shows the next key and the finger for it."
            >
              <Keys letters="ETAOIN" />
            </Step>
            <Step
              title="Open new letters"
              text="The next letter opens when you type all the open ones fast and with few mistakes. About half of the words have the letter you need most."
            >
              <Keys letters="ETAOINS" locked="RHL" />
            </Step>
            <Step
              title="Get faster"
              text="When you know all the letters, KeyDown finds the letter combinations you miss or type slowly, and gives you more words with them."
            >
              <p className="font-mono">
                <Mark>th</Mark>ough<Mark>t</Mark> <Mark>th</Mark>rough ni<Mark>ght</Mark>
              </p>
            </Step>
          </div>
        </div>
      </section>

      <section className="bg-base-300 py-20 md:py-28">
        <div className={WIDTH}>
          <SectionHeader
            title="Random practice or targeted practice"
            text="With random words you spend most of the time on keys you already know. Here you keep missing “th” and “ght”, so the next text has more of them."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            <Sample title="Random words" isMuted>
              apple orange banana table green river stone plant house chair window light
            </Sample>
            <Sample title="KeyDown">
              <Mark>th</Mark>rough <Mark>th</Mark>e <Mark>th</Mark>ou<Mark>ght</Mark>ful
              ni
              <Mark>ght</Mark> she <Mark>th</Mark>rew <Mark>th</Mark>ree bri
              <Mark>ght</Mark> <Mark>th</Mark>reads across
            </Sample>
          </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-16 py-20 md:py-28">
        <div className={WIDTH}>
          <SectionHeader
            title="Made for the keyboard you just got"
            text="And for the months after, when you want your old speed back."
          />
          {FEATURE_GROUPS.map(({ title, features }) => (
            <div
              key={title}
              className="border-base-content/10 mt-12 grid gap-6 border-t pt-6 md:grid-cols-[1fr_3fr]"
            >
              <h3 className="text-lg font-semibold">{title}</h3>
              <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                {features.map(({ name, text }) => (
                  <div key={name}>
                    <dt className="mb-1 font-medium">{name}</dt>
                    <dd className="text-base-content/70 text-pretty">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>

      <section className="border-base-content/10 border-t py-20 md:py-28">
        <div
          className={`${WIDTH} flex flex-col items-start justify-between gap-8 md:flex-row md:items-end`}
        >
          <SectionHeader
            title="Your new keyboard is waiting"
            text="The first session takes about a minute. It is free."
          />
          <Link href={LEARN_URL} className="btn btn-primary btn-lg">
            Start typing
          </Link>
        </div>
      </section>
    </main>

    <footer className="border-base-content/10 border-t py-8">
      <div
        className={`${WIDTH} text-base-content/65 flex flex-col justify-between gap-4 text-sm md:flex-row`}
      >
        <span>© {CURRENT_YEAR} Eternity Cat, LLC</span>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/privacy" className="hover:text-base-content">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-base-content">
            Terms
          </Link>
          <a href="mailto:support@keydown.io" className="hover:text-base-content">
            Contact
          </a>
          <a
            href={SOURCE_CODE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-base-content"
          >
            Source code
          </a>
        </div>
      </div>
    </footer>
  </div>
);

export default MainLandingPage;

/* Opens the trainer in the mode that this page is about. */
const LEARN_URL = `/train?${LEARN_PARAM}`;

const CURRENT_YEAR = new Date().getFullYear();

const WIDTH = "mx-auto w-full max-w-6xl px-5 md:px-8";
const NAV_LINK =
  "text-base-content/70 hover:text-base-content rounded-md px-3 py-2 whitespace-nowrap";

interface IFeature {
  name: string;
  text: string;
}

interface IFeatureGroup {
  title: string;
  features: IFeature[];
}

const FEATURE_GROUPS: IFeatureGroup[] = [
  {
    title: "Your keyboard",
    features: [
      {
        name: "Split keyboard on the screen",
        text: "Standard, split or the real shape of Moonlander, Voyager, ErgoDox EZ and Planck EZ, for QWERTY, Colemak, Colemak-DH, Dvorak and Workman. Each layout keeps its own progress.",
      },
      {
        name: "Connect your ZSA keyboard (beta)",
        text: "See your own Oryx layout with all its layers, live. Works in Chrome and other browsers with WebHID.",
      },
    ],
  },
  {
    title: "What you type",
    features: [
      {
        name: "Text that adapts",
        text: "KeyDown remembers the combinations you miss and the ones you type slowly, and uses them in the next text.",
      },
      {
        name: "Numbers, punctuation and code symbols",
        text: "Practice the keys that moved to another layer. A symbol you miss comes back more often.",
      },
      {
        name: "Books, code and your own text",
        text: "Type a classic book and go on from the same place next time. Practice with code in six languages, or paste any text.",
      },
      {
        name: "Common words first",
        text: "Words are ranked by how often they appear in Google Books since 2000: more than 200 billion words of fiction and non-fiction.",
      },
    ],
  },
  {
    title: "Your progress",
    features: [
      {
        name: "Statistics",
        text: "Speed, accuracy and errors for each session, week, month and year. The keyboard shows which keys you miss most often.",
      },
      {
        name: "Daily streaks",
        text: "One session a day keeps your streak alive. See how many days in a row you have practiced.",
      },
      {
        name: "Leaderboard of improvement",
        text: "Ranked by how much faster you got this week, not by raw speed. Join only if you want to.",
      },
      {
        name: "Sharing and export",
        text: "Publish a read-only link to any session. Download your progress as CSV or JSON.",
      },
    ],
  },
];

interface ISectionHeaderProps {
  title: string;
  text: string;
}

const SectionHeader: FC<ISectionHeaderProps> = ({ title, text }) => (
  <div>
    <h2 className="mb-3 text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl">
      {title}
    </h2>
    <p className="text-base-content/70 max-w-2xl text-lg text-pretty">{text}</p>
  </div>
);

type TStepProps = PropsWithChildren<ISectionHeaderProps>;

const Step: FC<TStepProps> = ({ title, text, children }) => (
  <div>
    <div className="mb-5 flex h-10 items-center text-lg">{children}</div>
    <h3 className="mb-2 text-lg font-semibold">{title}</h3>
    <p className="text-base-content/70 text-pretty">{text}</p>
  </div>
);

interface IKeysProps {
  letters: string;
  /** Letters that are not open yet. */
  locked?: string;
}

const Keys: FC<IKeysProps> = ({ letters, locked = "" }) => (
  <div className="flex flex-wrap gap-1 text-sm" aria-hidden="true">
    {Array.from(letters, (letter, i) => (
      <span
        key={letter}
        className={`keycap h-8 w-6 sm:w-7 ${locked && i === letters.length - 1 ? "keycap-primary" : ""}`}
      >
        {letter}
      </span>
    ))}
    {Array.from(locked, (letter) => (
      <span key={letter} className="keycap keycap-locked h-8 w-6 sm:w-7">
        {letter}
      </span>
    ))}
  </div>
);

interface ISampleProps extends PropsWithChildren {
  title: string;
  isMuted?: boolean;
}

const Sample: FC<ISampleProps> = ({ title, isMuted = false, children }) => (
  <div className="rounded-box bg-base-200 p-6 md:p-8">
    <h3 className="text-base-content/70 mb-4 text-sm">{title}</h3>
    <p
      className={`font-mono text-lg leading-relaxed md:text-xl ${isMuted ? "text-base-content/60" : ""}`}
    >
      {children}
    </p>
  </div>
);

/** The part of a word that the text is there to practice. */
const Mark: FC<PropsWithChildren> = ({ children }) => (
  <span className="text-primary">{children}</span>
);
