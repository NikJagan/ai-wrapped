"use client";

import { Quotes } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function QuoteReplyCard({ count = -1 }: { count?: number }) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#3A5A40",
      }}
    >
      {/* Background Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-20">
        <Quotes size={56} weight="fill" color="#fff" />
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - Title */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide leading-tight">
            <div>You used</div>
            <div className="ml-2 mt-1">Quoted Replies</div>
          </h2>
        </div>

        {/* Middle - Number and "times" - Centered */}
        <div className="flex-1 flex flex-col items-center justify-center -mt-12">
          <span className="font-bbh text-white text-[88px] leading-none tracking-tight">
            {count.toLocaleString()}
          </span>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-4">
            times
          </p>
        </div>

        {/* Bottom - Decorative element with message */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-[2px] w-8 bg-white/40"></div>
            <p className="font-bbh text-white text-xs tracking-[0.2em] uppercase opacity-70">
              Context Matters
            </p>
            <div className="h-[2px] flex-1 bg-white/40"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
