"use client";

import { WRAPPED_YEAR } from "@/lib/config";
import Link from "next/link";

import { GlassButton } from "@/components/ui/glass-button";
import { ScatteredBg } from "@/components/ui/scattered-bg";
import { TopModelCard } from "@/components/cards/top-model-card";
import { TotalMessagesCard } from "@/components/cards/total-messages-card";
import { TotalChatsCard } from "@/components/cards/total-chats-card";
import { TokenUsageCard } from "@/components/cards/token-usage-card";

export function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#f5f5f7] px-4 pb-12 pt-16 text-[#101010] dark:bg-[#191b1a] dark:text-[#f5f5f7] sm:px-6 sm:pb-16 sm:pt-20 lg:px-8 lg:pb-24 lg:pt-24">
      <ScatteredBg />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center">
        <div className="relative isolate w-full overflow-visible rounded-[36px] border border-white/50 bg-white/80 px-6 py-16 text-center shadow-xl shadow-black/1 dark:border-white/10 dark:bg-white/5 sm:px-10 sm:py-20">
          {/* Desktop decorative cards - only on large screens */}
          <div
            className="pointer-events-none absolute inset-0 -z-10 hidden lg:block"
            aria-hidden="true"
          >
            <div className="absolute -left-48 top-[-190px] rotate-[-10deg] scale-[0.44] transform-gpu">
              <TopModelCard modelName="GPT-5" />
            </div>
            <div className="absolute -right-52 top-[-140px] rotate-[12deg] scale-[0.44] transform-gpu">
              <TokenUsageCard
                tokenCount={4200000000}
                inputTokens={1845239120}
                outputTokens={2354760880}
              />
            </div>
            <div className="absolute -left-40 bottom-[-210px] rotate-[8deg] scale-[0.42] transform-gpu">
              <TotalChatsCard count={6769} />
            </div>
            <div className="absolute -right-48 bottom-[-200px] rotate-[-9deg] scale-[0.4] transform-gpu">
              <TotalMessagesCard
                count={69420}
                userMessageCount={33420}
                aiResponseCount={34670}
              />
            </div>
          </div>

          {/* Mobile + Tablet corner cards */}
          <div
            className="pointer-events-none absolute inset-0 -z-10 lg:hidden"
            aria-hidden="true"
          >
            {/* Top-left corner */}
            <div className="absolute left-0 top-0 -translate-x-[40%] -translate-y-[40%] rotate-[-20deg] scale-[0.18] transform-gpu md:scale-[0.24]">
              <TopModelCard modelName="GPT-5" />
            </div>
            {/* Top-right corner */}
            <div className="absolute right-0 top-0 translate-x-[40%] -translate-y-[40%] rotate-[20deg] scale-[0.18] transform-gpu md:scale-[0.24]">
              <TokenUsageCard
                tokenCount={4200000000}
                inputTokens={1845239120}
                outputTokens={2354760880}
              />
            </div>
            {/* Bottom-left corner */}
            <div className="absolute bottom-0 left-0 -translate-x-[40%] translate-y-[40%] rotate-[20deg] scale-[0.18] transform-gpu md:scale-[0.24]">
              <TotalChatsCard count={6769} />
            </div>
            {/* Bottom-right corner */}
            <div className="absolute bottom-0 right-0 translate-x-[40%] translate-y-[40%] rotate-[-20deg] scale-[0.18] transform-gpu md:scale-[0.24]">
              <TotalMessagesCard
                count={69420}
                userMessageCount={33420}
                aiResponseCount={34670}
              />
            </div>
          </div>

          <div className="mb-6 flex justify-center">
            <span className="rounded-full border border-black/5 bg-black/[0.04] px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-black/50 dark:border-white/10 dark:bg-white/[0.06] dark:text-white/40">
              THE {WRAPPED_YEAR} AI CHAT RECAP
            </span>
          </div>

          <h1 className="mx-auto max-w-3xl font-sigmar text-4xl leading-[1.1] tracking-tight text-gray-900 dark:text-white sm:text-5xl lg:text-6xl">
            Your AI Year,
            <br />
            <span className="text-[#74AA9C]">Unwrapped</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-[#444444] dark:text-[#b8b8b8] sm:text-lg">
            See how you used ChatGPT and Claude this year. Your stats, insights,
            and year in review.
          </p>

          <div className="mt-8 flex justify-center">
            <Link href="/wrapped" className="inline-flex">
              <GlassButton
                size="lg"
                className="border-black/10 bg-black/[0.06] shadow-lg shadow-black/5 transition-[transform,background-color,border-color,box-shadow] duration-200 hover:scale-[1.02] hover:border-black/20 hover:bg-black/[0.18] hover:shadow-xl hover:shadow-black/10 active:scale-[0.98] dark:border-white/10 dark:bg-white/[0.05] dark:shadow-white/5 dark:hover:border-white/15 dark:hover:bg-white/[0.08] dark:hover:shadow-white/5"
                contentClassName="font-semibold text-black dark:text-white"
              >
                Get Your Wrapped
              </GlassButton>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
