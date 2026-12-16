"use client";

import { CurrencyCircleDollar } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function UsageCostCard({ count = -1 }: { count?: number }) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#e68245",
      }}
    >
      {/* Background Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-20">
        <CurrencyCircleDollar size={48} color="#fff" weight="fill" />
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You used" - Left aligned */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">
            You used
          </h2>
        </div>

        {/* Middle - Amount and label - Centered */}
        <div className="flex-1 flex items-center justify-center -mt-8">
          <div className="text-center">
            <p className="font-bbh text-white text-3xl tracking-wide opacity-90 mb-4">
              Your chats were worth
            </p>
            <div className="flex items-baseline justify-center gap-2">
              <span className="font-bbh text-white text-[88px] leading-none tracking-medium">
                ${count}
              </span>
            </div>
            <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-4">
              bucks
            </p>
          </div>
        </div>

        {/* Bottom - Decorative element */}
        <div className="mb-8 flex justify-center">
          <div className="bg-white/30 backdrop-blur-sm rounded-full px-6 py-3 border border-white/40">
            <CurrencyCircleDollar
              size={32}
              weight="fill"
              className="text-white/70"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
