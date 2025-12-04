"use client";

import { UserCircle, OpenAiLogo, Gear, Wrench } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function TotalMessagesCard({
  count = -1,
  userMessageCount = -1,
  aiResponseCount = -1,
  systemMessageCount = -1,
  toolMessageCount = -1,
}: {
  count?: number;
  userMessageCount?: number;
  aiResponseCount?: number;
  systemMessageCount?: number;
  toolMessageCount?: number;
}) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#e6a74f",
      }}
    >
      {/* Background SVG Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-30">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="48"
          height="48"
          viewBox="0 0 256 256"
          fill="#fff"
        >
          <path d="M216 80h-32V48a16 16 0 0 0-16-16H40a16 16 0 0 0-16 16v128a8 8 0 0 0 13 6.22L72 154v30a16 16 0 0 0 16 16h93.59L219 230.22a8 8 0 0 0 5 1.78 8 8 0 0 0 8-8V96a16 16 0 0 0-16-16M66.55 137.78 40 159.25V48h128v88H71.58a8 8 0 0 0-5.03 1.78M216 207.25l-26.55-21.47a8 8 0 0 0-5-1.78H88v-32h80a16 16 0 0 0 16-16V96h32Z" />
        </svg>
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You Exchanged" - Left aligned, stacked */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">
            <div>You</div>
            <div className="ml-2">Exchanged</div>
          </h2>
        </div>

        {/* Middle - Number (centered) and "messages" (left aligned) */}
        <div className="flex-1 flex flex-col justify-center">
          <div className="flex justify-center">
            <span className="font-bbh text-white text-[88px] leading-none tracking-tight">
              {count.toLocaleString()}
            </span>
          </div>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-2">
            messages
          </p>
        </div>

        {/* Bottom - Message Count Stats */}
        <div className="mb-8 space-y-2.5">
          {/* User Message Count - Right Side */}
          <div className="flex items-center justify-end gap-3">
            <div className="bg-black/80 backdrop-blur-sm rounded-2xl rounded-tr-sm px-4 py-2.5 shadow-md">
              <p className="font-bbh text-white text-sm leading-tight">
                You sent {userMessageCount.toLocaleString()} message
                {userMessageCount !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="flex-shrink-0 bg-white/50 rounded-full p-2 shadow-md">
              <UserCircle size={28} className="dark:text-black" />
            </div>
          </div>

          {/* System & Tool Messages - Center, connected style */}
          {(systemMessageCount > 0 || toolMessageCount > 0) && (
            <div className="relative flex items-center justify-center gap-3 py-2">
              {/* System Message Count */}
              {systemMessageCount > 0 && (
                <div className="relative flex flex-col items-center gap-1">
                  <div className="bg-black/20 backdrop-blur-md rounded-full p-2 border border-white/30 shadow-md">
                    <Gear size={20} className="text-white" weight="bold" />
                  </div>
                  <div className="bg-black/40 backdrop-blur-sm rounded-full px-2.5 py-0.5 border border-white/20">
                    <p className="font-bbh text-white text-[10px] leading-tight">
                      {systemMessageCount.toLocaleString()}
                    </p>
                  </div>
                </div>
              )}

              {/* Tool Message Count */}
              {toolMessageCount > 0 && (
                <div className="relative flex flex-col items-center gap-1">
                  <div className="bg-black/20 backdrop-blur-md rounded-full p-2 border border-white/30 shadow-md">
                    <Wrench size={20} className="text-white" weight="bold" />
                  </div>
                  <div className="bg-black/40 backdrop-blur-sm rounded-full px-2.5 py-0.5 border border-white/20">
                    <p className="font-bbh text-white text-[10px] leading-tight">
                      {toolMessageCount.toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AI Response Count - Left Side */}
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 bg-white/50 rounded-full p-2 shadow-md">
              <OpenAiLogo size={28} className="dark:text-black" />
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl rounded-tl-sm px-4 py-2.5 shadow-md border border-white/30">
              <p className="font-bbh text-slate-900 text-[13px] leading-tight">
                ChatGPT responded {aiResponseCount.toLocaleString()} times
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
