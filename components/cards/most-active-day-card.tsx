"use client";

import { CalendarStar } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function MostActiveDayCard({
  date = "MM DD, YYYY",
  dayOfWeek = "Fri",
  messageCount = -1,
}: {
  date?: string;
  dayOfWeek?: string;
  messageCount?: number;
}) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#cb6ce6",
      }}
    >
      {/* Background Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-20">
        <CalendarStar size={56} weight="fill" color="#fff" />
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "Your" - Left aligned */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">Your</h2>
        </div>

        {/* Middle - "Most Active Day" title and date (centered and prominent) */}
        <div className="flex-1 flex flex-col justify-center">
          {/* Title */}
          <h3 className="font-bbh text-white text-4xl tracking-wide opacity-90">
            Most Active Day
          </h3>

          {/* Date - Large, clean and minimal */}
          <div className="flex justify-center mt-4">
            <span className="font-bbh text-white text-[72px] leading-none tracking-tight">
              {date}
            </span>
          </div>

          {/* Day of Week - Clean, minimal centered text */}
          <div className="flex justify-center mt-2">
            <p className="font-bbh text-white text-5xl tracking-wider opacity-80">
              ({dayOfWeek})
            </p>
          </div>
        </div>

        {/* Bottom - message count in glassy box */}
        <div className="mb-8 flex justify-center">
          <div className="bg-white/15 backdrop-blur-md rounded-2xl px-6 py-3 shadow-lg border border-white/20">
            <p className="font-bbh text-white text-2xl tracking-wide flex items-center gap-2">
              with{" "}
              <span className="bg-black/15 rounded-xl px-3 py-1">
                {messageCount.toLocaleString()}
              </span>{" "}
              messages
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
