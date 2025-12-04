"use client";

import { Textbox, ArrowSquareUp, ArrowSquareDown } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

function formatTokenCount(count: number): string {
  if (count >= 1_000_000_000_000) {
    return (count / 1_000_000_000_000).toFixed(1) + "T";
  } else if (count >= 1_000_000_000) {
    return (count / 1_000_000_000).toFixed(1) + "B";
  } else if (count >= 1_000_000) {
    return (count / 1_000_000).toFixed(1) + "M";
  } else if (count >= 1_000) {
    return (count / 1_000).toFixed(1) + "K";
  }
  return count.toString();
}

export function TokenUsageCard({
  tokenCount = -1,
  inputTokens = -1,
  outputTokens = -1,
}: {
  tokenCount?: number;
  inputTokens?: number;
  outputTokens?: number;
}) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#4db6ac",
      }}
    >
      {/* Background Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-20">
        <Textbox size={48} color="#fff" weight="fill" />
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "Your" and "Chats consumed" - Left aligned */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">Your</h2>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-2">
            Chats consumed
          </p>
        </div>

        {/* Middle - Number with "tokens" below and right aligned */}
        <div className="flex-1 flex items-center justify-center -mt-8">
          <div>
            <div className="flex justify-center">
              <span className="font-bbh text-white text-[88px] leading-none tracking-tight">
                {formatTokenCount(tokenCount)}
              </span>
            </div>
            <p className="font-bbh text-white text-4xl tracking-wide opacity-90 text-right">
              tokens
            </p>
          </div>
        </div>

        {/* Bottom - Input/Output Tokens */}
        <div className="mb-8 flex items-center justify-center gap-8">
          {/* Input Tokens */}
          <div className="flex items-center gap-2 bg-white/30 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-white/40">
            <ArrowSquareUp size={24} weight="fill" className="text-black/70" />
            <div className="flex flex-col">
              <span className="font-bbh text-black/60 text-xs leading-tight">
                Input Tokens
              </span>
              <span className="font-bbh text-black text-lg leading-tight">
                {formatTokenCount(inputTokens)}
              </span>
            </div>
          </div>

          {/* Output Tokens */}
          <div className="flex items-center gap-2 bg-white/30 backdrop-blur-sm rounded-xl px-4 py-2.5 border border-white/40">
            <ArrowSquareDown
              size={24}
              weight="fill"
              className="text-black/70"
            />
            <div className="flex flex-col">
              <span className="font-bbh text-black/60 text-xs leading-tight">
                Output Tokens
              </span>
              <span className="font-bbh text-black text-lg leading-tight">
                {formatTokenCount(outputTokens)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
