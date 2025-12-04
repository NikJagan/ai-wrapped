"use client";

import {
  ClockUser,
  SunDim,
  Sun,
  SunHorizon,
  MoonStars,
} from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

type Shift = "morning" | "afternoon" | "evening" | "night";

const shiftConfig = {
  morning: {
    color: "#0277BD",
    icon: SunDim,
    gradient: "linear-gradient(135deg, #ffffff 0%, #b3e5fc 100%)",
  },
  afternoon: {
    color: "#CC7722",
    icon: Sun,
    gradient: "linear-gradient(135deg, #ffffff 0%, #ffe0b2 100%)",
  },
  evening: {
    color: "#FF4500",
    icon: SunHorizon,
    gradient: "linear-gradient(135deg, #ffffff 0%, #ffccbc 100%)",
  },
  night: {
    color: "#263238",
    icon: MoonStars,
    gradient: "linear-gradient(135deg, #ffffff 0%, #b0bec5 100%)",
  },
};

export function PeakTimeCard({ shift = "night" }: { shift?: Shift }) {
  const config = shiftConfig[shift];
  const ShiftIcon = config.icon;
  const shiftName = shift.charAt(0).toUpperCase() + shift.slice(1);

  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: config.color,
      }}
    >
      {/* Background Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-20">
        <ClockUser size={56} weight="fill" color="#fff" />
      </div>

      <CardBackgroundElements />

      {/* Large Shift Icon - Bottom Right Background */}
      <div className="absolute bottom-12 right-8 opacity-15">
        <ShiftIcon size={180} weight="fill" color="#fff" />
      </div>

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You're Most" - Left aligned */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide leading-tight">
            You're Most
          </h2>
        </div>

        {/* Middle - "Active During the {shift}" - Centered and prominent */}
        <div className="flex-1 flex flex-col justify-center">
          <h3 className="font-bbh text-white text-4xl tracking-wide opacity-90 leading-tight">
            Active During
          </h3>

          {/* Shift Name - Large, prominent */}
          <div className="flex justify-center mt-6">
            <div className="relative">
              <span className="font-bbh text-white text-[88px] leading-none tracking-tight">
                the
              </span>
            </div>
          </div>

          {/* Shift value in glassy box */}
          <div className="flex justify-center mt-4">
            <div className="bg-white/25 backdrop-blur-md rounded-3xl px-10 py-5 shadow-xl border border-white/30">
              <span className="font-bbh text-white text-5xl tracking-wide">
                {shiftName}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom - Small decorative icon with label */}
        <div className="mb-10 flex justify-center items-center gap-3">
          <div className="bg-white/20 backdrop-blur-sm rounded-full p-3 shadow-lg border border-white/30">
            <ShiftIcon size={32} weight="fill" className="text-white" />
          </div>
          <div className="h-[2px] w-20 bg-white/40"></div>
          <p className="font-bbh text-white text-sm tracking-[0.2em] uppercase opacity-80">
            Peak Hours
          </p>
        </div>
      </div>
    </div>
  );
}
