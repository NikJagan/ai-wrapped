"use client";

import { TrendUp, TrendDown, Fire } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function StreakBreakCard({
  longestStreak = -1,
  longestBreak = -1,
}: {
  longestStreak?: number;
  longestBreak?: number;
}) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#006A4E",
      }}
    >
      {/* Background SVG Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-20">
        <svg
          viewBox="0 0 24 24"
          fill="#fff"
          width="56"
          height="56"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M8 2a1 1 0 0 1 1 1h6a1 1 0 1 1 2 0v.009q.47.01.856.044c.521.05 1.004.15 1.46.383a4 4 0 0 1 1.748 1.748c.247.485.346 1.002.392 1.564.044.541.044 1.206.044 2.01v5.356c0 .635 0 1.114-.11 1.577a4 4 0 0 1-.48 1.156c-.248.406-.587.745-1.037 1.194l-.072.072-1.188 1.188-.072.072c-.449.45-.788.789-1.194 1.038a4 4 0 0 1-1.156.479c-.463.11-.942.11-1.577.11H8.259c-.805 0-1.47 0-2.01-.044-.563-.046-1.08-.145-1.565-.392a4 4 0 0 1-1.748-1.748c-.247-.485-.346-1.002-.392-1.564-.044-.541-.044-1.206-.044-2.01V8.758c0-.805 0-1.47.044-2.01.046-.563.145-1.08.392-1.565a4 4 0 0 1 1.748-1.748c.456-.232.939-.333 1.46-.383q.387-.035.856-.044V3a1 1 0 0 1 1-1M7 5.01a10 10 0 0 0-.666.034c-.388.037-.596.1-.742.174a2 2 0 0 0-.874.874c-.08.156-.145.38-.18.819C4.5 7.361 4.5 7.943 4.5 8.8v6.4c0 .857 0 1.439.038 1.889.035.438.1.663.18.819a2 2 0 0 0 .874.874c.156.08.38.145.819.18C6.861 19 7.443 19 8.3 19H14v-1a4 4 0 0 1 4-4h1c.182 0 .353.049.5.134V8.8c0-.857 0-1.439-.038-1.889-.035-.438-.1-.663-.18-.819a2 2 0 0 0-.874-.874c-.146-.075-.354-.137-.742-.174A10 10 0 0 0 17 5.01V6a1 1 0 1 1-2 0V5H9v1a1 1 0 1 1-2 0zm12.062 10.988L19 16h-1a2 2 0 0 0-2 2v.857q.158-.063.302-.152c.179-.109.344-.265.897-.818l1.188-1.188c.363-.363.555-.559.675-.7" />
        </svg>
      </div>

      <CardBackgroundElements />

      {/* Decorative Fire Icon - Large Background for Streak */}
      <div className="absolute top-32 right-6 opacity-10">
        <Fire size={120} weight="fill" color="#fff" />
      </div>

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "Your Consistency" - Left aligned */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide leading-tight">
            Your
          </h2>
          <h2 className="font-bbh text-white text-5xl tracking-wide ml-2 leading-tight">
            Consistency
          </h2>
        </div>

        {/* Middle - Streak and Break in asymmetric glassy containers */}
        <div className="flex-1 flex flex-col justify-center gap-6 mt-4">
          {/* Longest Streak - Featured larger */}
          <div className="relative">
            <div className="bg-white/15 backdrop-blur-md rounded-3xl px-8 py-6 shadow-2xl border border-white/20">
              <div className="flex items-center gap-3 mb-3">
                <TrendUp size={32} weight="bold" color="#10b981" />
                <h3 className="font-bbh text-white text-2xl tracking-wide opacity-90">
                  Longest Streak
                </h3>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-bbh text-white text-[64px] leading-none tracking-tight">
                  {longestStreak.toLocaleString()}
                </span>
                <span className="font-bbh text-white text-3xl tracking-wide opacity-80 mb-2">
                  days
                </span>
              </div>
            </div>
          </div>

          {/* Longest Break - Smaller, offset to the right */}
          <div className="relative ml-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl px-6 py-5 shadow-xl border border-white/15">
              <div className="flex items-center gap-2.5 mb-2">
                <TrendDown size={28} weight="bold" color="#ef4444" />
                <h3 className="font-bbh text-white text-xl tracking-wide opacity-80">
                  Longest Break
                </h3>
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-bbh text-white text-[48px] leading-none tracking-tight">
                  {longestBreak.toLocaleString()}
                </span>
                <span className="font-bbh text-white text-2xl tracking-wide opacity-70 mb-1.5">
                  days
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom - Decorative element */}
        <div className="mb-10 flex items-center gap-3">
          <div className="h-[2px] w-12 bg-white/30"></div>
          <p className="font-bbh text-white text-xs tracking-[0.25em] uppercase opacity-70">
            Keep Going
          </p>
          <div className="h-[2px] flex-1 bg-white/30"></div>
        </div>
      </div>
    </div>
  );
}
