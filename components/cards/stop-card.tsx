"use client";

import { GraphicsCard, Lightning, StopCircle } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function StopCard({ count = -1 }: { count?: number }) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#0097b2",
      }}
    >
      {/* Background Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-20">
        <StopCircle size={56} weight="fill" color="#fff" />
      </div>

      {/* Decorative Graphics Card Icon - Bottom Right (Large) */}
      <div className="absolute bottom-12 right-4 opacity-10">
        <GraphicsCard size={180} weight="fill" color="#fff" />
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You hit stop" - Left aligned, stacked */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">
            <div>You</div>
            <div className="ml-2">hit stop</div>
          </h2>
        </div>

        {/* Middle - Number with decorative circle */}
        <div className="flex-1 flex flex-col items-center justify-center -mt-4">
          {/* Decorative circle around number */}
          <div className="relative flex items-center justify-center">
            {/* Outer circle glow */}
            <div className="absolute w-56 h-56 rounded-full bg-white/10 blur-xl"></div>

            {/* Inner circle */}
            <div className="relative w-52 h-52 rounded-full bg-white/15 backdrop-blur-md border-2 border-white/30 flex items-center justify-center shadow-2xl">
              <span className="font-bbh text-white text-[76px] leading-none tracking-tight">
                {count.toLocaleString()}
              </span>
            </div>
          </div>

          {/* "times" text below */}
          <p className="font-bbh text-white text-5xl tracking-wide opacity-90 mt-6">
            times
          </p>
        </div>

        {/* Bottom - Compute saving badge */}
        <div className="mb-8 flex justify-center">
          <div className="bg-white/20 backdrop-blur-md rounded-full px-6 py-3.5 shadow-lg border border-white/40 flex items-center gap-2.5">
            <Lightning
              size={24}
              weight="fill"
              color="#fff"
              className="opacity-90"
            />
            <p className="font-bbh text-white text-xl tracking-wide">
              to save compute
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
