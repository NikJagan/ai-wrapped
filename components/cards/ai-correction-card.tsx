"use client";

import { CheckCircle } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function AiCorrectionCard({ count = -1 }: { count?: number }) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#37474F",
      }}
    >
      {/* Background SVG Icon - Top Left - CheckCircle from Phosphor */}
      <div className="absolute top-4 left-6 opacity-20">
        <CheckCircle size={56} weight="regular" color="#ffffff" />
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You Corrected AI" - Left aligned, stacked */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">
            <div>You</div>
            <div className="ml-2 mt-1">Corrected</div>
            <div className="ml-2 mt-1">AI</div>
          </h2>
        </div>

        {/* Middle - Number and "times" - Centered */}
        <div className="flex-1 flex flex-col items-center justify-center -mt-8">
          <span className="font-bbh text-white text-[88px] leading-none tracking-tight">
            {count.toLocaleString()}
          </span>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-4">
            times
          </p>
        </div>

        {/* Bottom - Message with subtle underline */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-[2px] w-10 bg-white/30"></div>
            <p className="font-bbh text-white text-sm tracking-wide opacity-80">
              ChatGPT can make mistakes.
            </p>
            <div className="h-[2px] flex-1 bg-white/30"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
