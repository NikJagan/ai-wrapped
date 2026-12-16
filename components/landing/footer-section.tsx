"use client";

import { WRAPPED_YEAR } from "@/lib/config";
import { XLogo, GithubLogo } from "@phosphor-icons/react";

export function Footer() {
  return (
    <div className="px-2 pb-1 sm:pb-2 md:pb-6 w-full bg-[#f5f5f7] dark:bg-[#191b1a]">
      <footer className="relative overflow-hidden bg-[#1a1a1a] dark:bg-[#1f1f1f] min-h-[260px] sm:min-h-[350px] md:h-[500px] px-4 sm:px-6 md:px-8 rounded-2xl md:rounded-3xl">
        <div className="flex flex-col items-center justify-start pt-4 sm:pt-6 md:pt-12 h-full">
          <div className="text-center mb-3 sm:mb-4 md:mb-4 w-full">
            <h1 className="text-white font-sigmar text-[80px] sm:text-[120px] md:text-[160px] lg:text-[200px] xl:text-[240px] 2xl:text-[280px] leading-none tracking-tight block opacity-90">
              Wrapped
            </h1>
          </div>

          <div className="relative top-2 sm:top-3 md:top-8 w-full max-w-4xl px-2 sm:px-4">
            <div className="overflow-hidden rounded-2xl md:rounded-3xl bg-[#252525] dark:bg-[#2d2d2d] border border-white/10 h-[120px] sm:h-[160px] md:h-[220px] flex items-end justify-center pb-0">
              <span
                className="font-bungee text-[100px] sm:text-[140px] md:text-[180px] lg:text-[220px] xl:text-[260px] 2xl:text-[300px] leading-none tracking-wider block relative -mb-6 sm:-mb-10 md:-mb-14 lg:-mb-20 text-transparent"
                style={{
                  WebkitTextStroke: "2px rgba(255, 255, 255, 0.6)",
                }}
                aria-label={String(WRAPPED_YEAR)}
              >
                {WRAPPED_YEAR}
              </span>
            </div>
          </div>

          {/* Social Links - Right Bottom */}
          <div className="hidden md:flex absolute bottom-4 sm:bottom-6 md:bottom-8 right-4 sm:right-6 md:right-3 flex-col gap-3 sm:gap-4">
            <a
              href="https://x.com/meetpateltech"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/70 hover:text-white transition-colors duration-200"
              aria-label="Original author Meet Patel on X"
            >
              <XLogo
                size={24}
                className="sm:w-6 sm:h-6 md:w-7 md:h-7"
                weight="regular"
              />
            </a>
            <a
              href="https://github.com/NikJagan/ai-wrapped"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/70 hover:text-white transition-colors duration-200"
              aria-label="AI Wrapped on GitHub"
            >
              <GithubLogo
                size={24}
                className="sm:w-6 sm:h-6 md:w-7 md:h-7"
                weight="regular"
              />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
