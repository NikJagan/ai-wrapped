"use client";

import { Minus } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function EmDashCard({ count = 0 }: { count?: number }) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#558B2F",
      }}
    >
      {/* Background Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-30">
        <Minus size={56} weight="bold" color="#fff" />
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "ChatGPT Generated" - Left aligned, stacked */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">
            <div>Your AI</div>
            <div className="ml-2">Generated</div>
          </h2>
        </div>

        {/* Middle - Number and "em—dash" - Centered */}
        <div className="flex-1 flex flex-col items-center justify-center -mt-8">
          <span className="font-bbh text-white text-[88px] leading-none tracking-tight">
            {count.toLocaleString()}
          </span>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-4">
            em—dash
          </p>
        </div>

        {/* Bottom - Playful message */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-[2px] w-8 bg-white/40"></div>
            <p className="font-bbh text-white text-xs tracking-[0.2em] opacity-80">
              It's not just punctuation—it's an AI love language
            </p>
            <div className="h-[2px] flex-1 bg-white/40"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
