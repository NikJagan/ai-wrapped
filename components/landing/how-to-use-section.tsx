"use client";

import { cn } from "@/lib/utils";
import StackingCards, {
  StackingCardItem,
} from "@/components/ui/stacking-cards";
import { OpenAIMascot } from "@/components/ui/openai-mascot";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { ScatteredBg } from "../ui/scattered-bg";

const steps = [
  {
    step: "Step 1",
    title: "Export Your Chat Data",
    description:
      "ChatGPT: Profile → Settings → Data Controls → 'Export data'. Claude: Settings → Privacy → 'Export data'. Do one or both.",
    imageDark: "https://ik.imagekit.io/chatgptwrapped/step-1-dark.png",
    imageLight: "https://ik.imagekit.io/chatgptwrapped/step-1-light.png",
    gradient: "from-sky-400/20 to-blue-600/20",
    accentColor: "bg-blue-500",
    mascotColor: "#3b82f6",
  },
  {
    step: "Step 2",
    title: "Download Data From Email",
    description:
      "Check your email for the download link. Download the ZIP, unzip it, and find conversations.json inside (big ChatGPT exports may split it into conversations-000.json, -001 and so on).",
    imageDark: "https://ik.imagekit.io/chatgptwrapped/step-2-dark.png",
    imageLight: "https://ik.imagekit.io/chatgptwrapped/step-2-light.png",
    gradient: "from-orange-500/10 to-amber-500/10",
    accentColor: "bg-orange-500",
    mascotColor: "#f97316",
  },
  {
    step: "Step 3",
    title: "Upload and Get Your Wrapped",
    description:
      "Upload your conversations.json files. Drop your ChatGPT and Claude files together to get one combined Wrapped.",
    imageDark: "https://ik.imagekit.io/chatgptwrapped/step-3-dark.png",
    imageLight: "https://ik.imagekit.io/chatgptwrapped/step-3-light.png",
    gradient: "from-green-500/10 to-teal-500/10",
    accentColor: "bg-teal-500",
    mascotColor: "#14b8a6",
  },
];

export function HowToUseSection() {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Handle hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Determine which theme to use (resolvedTheme handles 'system' preference)
  const currentTheme = mounted ? resolvedTheme || theme : "dark";

  return (
    <section className="relative bg-[#f5f5f7] dark:bg-[#191b1a] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <ScatteredBg />
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-10 text-center sm:mb-12 lg:mb-16">
          <span className="font-mono mb-4 inline-block rounded-full border border-black/5 dark:border-white/10 bg-black/[0.04] dark:bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-black/50 dark:text-white/60">
            How it works
          </span>
          <h2 className="font-bbh text-4xl tracking-tight text-[#111111] dark:text-[#f5f5f7] sm:text-5xl lg:text-6xl">
            Three Simple Steps
          </h2>
          <p className="font-sigmar mx-auto mt-4 max-w-2xl text-lg text-[#444444] dark:text-[#a1a1a6]">
            Get your AI Wrapped in minutes
          </p>
        </div>

        {/* Stacking Cards */}
        <StackingCards totalCards={steps.length} scaleMultiplier={0.05}>
          {/* Step Cards */}
          {steps.map(
            (
              {
                step,
                title,
                description,
                imageDark,
                imageLight,
                gradient,
                accentColor,
                mascotColor,
              },
              index
            ) => (
              <StackingCardItem key={index} index={index} className="h-[700px]">
                <div className="mx-auto flex h-[85%] w-11/12 items-center justify-center">
                  <div
                    className={cn(
                      "group relative h-full w-full overflow-hidden rounded-3xl border border-black/5 dark:border-white/10 bg-gradient-to-br shadow-2xl transition-all duration-500",
                      gradient,
                      "bg-white dark:bg-[#1c1c1e]"
                    )}
                  >
                    {/* Card Content */}
                    <div className="flex h-full flex-col p-8 sm:p-12 lg:flex-row lg:items-center lg:gap-12">
                      {/* Left Side - Text Content */}
                      <div className="flex flex-1 flex-col justify-center space-y-6 lg:pr-8">
                        {/* Step Badge */}
                        <div className="flex items-center gap-3">
                          <div
                            className={cn("h-1 w-12 rounded-full", accentColor)}
                          />
                          <span className="text-sm font-bold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-400">
                            {step}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="font-bbh text-3xl leading-tight text-[#111111] dark:text-[#f5f5f7] sm:text-4xl lg:text-5xl">
                          {title}
                        </h3>

                        {/* Description */}
                        <p className="text-lg leading-relaxed text-gray-600 dark:text-gray-300 sm:text-xl">
                          {description}
                        </p>

                        {/* Step Number (Large) - Hidden on mobile */}
                        <div className="hidden pt-4 lg:block">
                          <span className="text-8xl font-bold text-black dark:text-white/90 sm:text-9xl">
                            {index + 1}
                          </span>
                        </div>
                      </div>

                      {/* Right Side - Image/Visual */}
                      <div className="relative mt-4 flex flex-1 items-center justify-center lg:mt-0">
                        <div className="relative h-[300px] w-full max-w-lg overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#191b1a] shadow-xl sm:h-[400px]">
                          {/* Image Container with Gradient Border Effect */}
                          <div className="absolute inset-0 bg-[#f5f5f7] dark:bg-[#191b1a]" />
                          <div className="relative flex h-full items-center justify-center p-8">
                            <div className="relative h-full w-full">
                              <img
                                src={
                                  currentTheme === "light"
                                    ? imageLight
                                    : imageDark
                                }
                                alt={title}
                                className="h-full w-full object-contain scale-105"
                              />
                            </div>
                          </div>

                          {/* OpenAI Mascot Corner Accent */}
                          <div className="absolute right-2 top-2 opacity-20">
                            <OpenAIMascot
                              fillColor={mascotColor}
                              width={80}
                              height={75}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </StackingCardItem>
            )
          )}
        </StackingCards>
      </div>
    </section>
  );
}
