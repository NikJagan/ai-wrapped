"use client";

import { WRAPPED_YEAR } from "@/lib/config";
import { Trophy } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";
import { formatModelName } from "@/lib/utils";

export function TopModelCard({
  modelName = "model-name",
}: {
  modelName?: string;
}) {
  const displayName = formatModelName(modelName);
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#38b6ff",
      }}
    >
      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - Sparkle Icon */}
        <div className="mt-6 mb-6 opacity-30">
          <svg
            width="48"
            height="48"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-12 w-12 shrink-0"
          >
            <path
              d="M15.82 1.36a.407.407 0 0 0-.807 0c-.148 1.282-.871 2.005-2.153 2.153a.406.406 0 0 0 0 .808c1.264.143 2.038.86 2.152 2.142a.406.406 0 0 0 .81-.001c.11-1.265.875-2.03 2.14-2.14a.406.406 0 0 0 0-.81c-1.282-.114-1.998-.888-2.141-2.151M13.846 13.81a.348.348 0 0 0-.692-.002c-.127 1.1-.747 1.72-1.845 1.846a.348.348 0 0 0 0 .692c1.083.123 1.746.737 1.844 1.836a.349.349 0 0 0 .694 0c.094-1.084.75-1.741 1.835-1.835a.348.348 0 0 0 0-.694c-1.099-.098-1.713-.76-1.836-1.844"
              fill="#fff"
            />
            <path
              d="M7.5 4c.024 3.243 2.757 5.983 6 6-3.243 0-5.976 2.757-6 6-.024-3.243-2.757-6-6-6 3.243 0 5.976-2.757 6-6Z"
              stroke="#fff"
              strokeWidth="1.33"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* "Your go-to model" text */}
        <div className="mb-8">
          <h2 className="font-bbh text-white text-5xl tracking-wide opacity-90">
            Your go-to model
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

        {/* Bottom - Unique Floating Trophy Design */}
        <div className="mb-10">
          {/* Decorative lines with trophy */}
          <div className="flex items-center gap-4 mb-3">
            <div className="h-[2px] flex-1 bg-gradient-to-r from-transparent via-white/60 to-white/30"></div>
            <div className="relative">
              <Trophy size={40} weight="fill" className="text-yellow-500" />
              <div className="absolute -inset-2 bg-yellow-400/30 rounded-full blur-lg -z-10"></div>
            </div>
            <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-white/60 to-white/30"></div>
          </div>

          {/* Text below with glass effect */}
          <div className="flex justify-center">
            <div className="bg-white/15 backdrop-blur-md rounded-lg px-6 py-2.5 border border-white/30">
              <p className="font-bbh text-white text-sm tracking-[0.3em] uppercase">
                Your {WRAPPED_YEAR} MVP
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
