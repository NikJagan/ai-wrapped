"use client";

import { Rewind } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function IntroCard() {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#10A37F",
      }}
    >
      <CardBackgroundElements />

      {/* Large Background Rewind Icon - Bottom Right */}
      <div className="absolute bottom-8 right-4 opacity-10">
        <Rewind size={220} weight="fill" className="text-white" />
      </div>

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "Let's rewind." - Left aligned, stacked with offset */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide leading-tight">
            Let's
          </h2>
          <h2 className="font-bbh text-white text-5xl tracking-wide leading-tight">
            rewind.
          </h2>
        </div>

        {/* Middle - Main message with icon accent */}
        <div className="flex-1 flex flex-col justify-center">
          {/* Decorative Rewind icon */}
          <div className="relative mb-6 ml-1">
            <div className="absolute -inset-2 bg-white/20 rounded-full blur-xl"></div>
            <div className="relative w-fit">
              <Rewind
                size={48}
                weight="fill"
                className="text-white opacity-80"
              />
            </div>
          </div>

          {/* Main text */}
          <h3 className="font-bbh text-white text-4xl tracking-wide opacity-95 leading-tight max-w-sm">
            A look back at your entire year of chats.
          </h3>
        </div>

        {/* Bottom - instruction */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-[2px] w-16 bg-white/40"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-white/60"></div>
          </div>
          <p className="font-bbh text-white text-2xl tracking-wide opacity-85">
            Drag to flip through
          </p>
        </div>
      </div>
    </div>
  );
}
