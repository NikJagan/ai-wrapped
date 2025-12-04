"use client";

import { ArrowsClockwise, ArrowClockwise } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";
import { formatModelName } from "@/lib/utils";

export function MostRetryModelCard({
  modelName = "model-name",
  requestCount = -1,
}: {
  modelName?: string;
  requestCount?: number;
}) {
  const displayName = formatModelName(modelName);

  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#9F6F08",
      }}
    >
      {/* Background Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-20">
        <ArrowsClockwise size={56} weight="fill" color="#fff" />
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - Title */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide leading-tight">
            Your go-to
          </h2>
          <h2 className="font-bbh text-white text-4xl tracking-wide ml-2 mt-1 opacity-90 leading-tight">
            Retry Model
          </h2>
        </div>

        {/* Middle - Model Name */}
        <div className="flex-1 flex flex-col justify-center -mt-12">
          <div className="flex justify-center">
            <span className="font-bbh text-white text-[80px] leading-none tracking-tight">
              {displayName}
            </span>
          </div>
        </div>

        {/* Bottom - Request count with decorative element */}
        <div className="mb-10">
          {/* Decorative lines with rotating arrows */}
          <div className="flex items-center gap-4 mb-3">
            <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-white/60 to-white/30"></div>
            <div className="relative">
              <ArrowClockwise
                size={32}
                weight="fill"
                className="text-white/90"
              />
              <div className="absolute -inset-2 bg-white/20 rounded-full blur-lg -z-10"></div>
            </div>
            <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-white/60 to-white/30"></div>
          </div>

          {/* Request count with glass effect */}
          <div className="flex justify-center">
            <div className="bg-white/15 backdrop-blur-md rounded-lg px-6 py-2.5 border border-white/30">
              <p className="font-bbh text-white text-lg tracking-wide">
                with{" "}
                <span className="text-xl">{requestCount.toLocaleString()}</span>{" "}
                requests
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
