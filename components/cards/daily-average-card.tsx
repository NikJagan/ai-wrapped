"use client";

import { CalendarCheck } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function DailyAverageCard({
  averageCount = -1,
}: {
  averageCount?: number;
}) {
  // Format the number to show 1 decimal place
  const formattedAverage = averageCount.toFixed(1);

  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#880E4F",
      }}
    >
      {/* Background SVG Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-20">
        <CalendarCheck size={56} weight="fill" color="#fff" />
      </div>

      <CardBackgroundElements />

      {/* Decorative Calendar Icon - Large Background */}
      <div className="absolute bottom-24 right-4 opacity-20">
        <svg
          width="40"
          height="40"
          viewBox="0 0 17 20"
          fill="#fff"
          xmlns="http://www.w3.org/2000/svg"
          className="mb-1"
        >
          <path d="M9.5 11.5a1 1 0 1 1 0 2h-4a1 1 0 0 1 0-2zm2-4a1 1 0 1 1 0 2h-6a1 1 0 0 1 0-2zM7.5 3h-2a1 1 0 0 1-1.997.064A2 2 0 0 0 2 5v11a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V5a2 2 0 0 0-1.504-1.936A.998.998 0 0 1 11.5 3h-2a1 1 0 1 1-2 0M17 16a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V5a4 4 0 0 1 3.5-3.97V1a1 1 0 0 1 2 0h2a1 1 0 0 1 2 0h2a1 1 0 1 1 2 0v.031A4 4 0 0 1 17 5z" />
        </svg>
      </div>

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You Sent" & "On Average" - Left aligned */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide leading-tight">
            You Sent
          </h2>
          <h2 className="font-bbh text-white text-4xl tracking-wide ml-2 mt-1 opacity-90 leading-tight">
            On Average
          </h2>
        </div>

        {/* Middle - Number and "messages/day" - Centered with stagger */}
        <div className="flex-1 flex flex-col justify-center items-center gap-2">
          {/* Glassy container for the number */}
          <div className="bg-white/15 backdrop-blur-md rounded-3xl px-10 py-8 shadow-2xl border border-white/20 mb-2">
            <span className="font-bbh text-white text-[96px] leading-none tracking-tight">
              {formattedAverage}
            </span>
          </div>

          {/* messages/day text - offset to the right */}
          <div className="self-end mr-6">
            <p className="font-bbh text-white text-3xl tracking-wide opacity-85">
              messages/day
            </p>
          </div>
        </div>

        {/* Bottom - Decorative element with motivational text */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-[2px] w-8 bg-white/40"></div>
            <p className="font-bbh text-white text-xs tracking-[0.2em] uppercase opacity-70">
              Consistency
            </p>
            <div className="h-[2px] flex-1 bg-white/40"></div>
          </div>
          <p className="font-bbh text-white text-lg leading-relaxed opacity-75 text-center">
            Every message counts
          </p>
        </div>
      </div>
    </div>
  );
}
