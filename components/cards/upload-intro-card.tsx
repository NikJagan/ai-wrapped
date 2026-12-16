"use client";

import { WRAPPED_YEAR } from "@/lib/config";
import { UploadSimple, ArrowClockwise } from "@phosphor-icons/react";

export function UploadIntroCard() {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#10A37F",
      }}
    >
      {/* Vertical text on the right - matching intro-card style */}
      <div
        className="absolute h-full flex items-center justify-center"
        style={{
          writingMode: "vertical-rl",
          transform: "rotate(180deg)",
          right: "-6%",
          top: "-50px",
        }}
      >
        <span
          className="text-white font-bold text-[110px] leading-none tracking-tight select-none"
          style={{
            opacity: 0.4,
          }}
        >
          Upload
        </span>
      </div>

      {/* Main content area */}
      <div className="relative h-full flex flex-col items-center justify-center px-12">
        {/* Upload Icon with glow effect */}
        <div className="relative mb-8">
          <div
            className="absolute inset-0 blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%)",
            }}
          />
          <UploadSimple
            size={120}
            weight="duotone"
            className="text-white relative z-10"
          />
        </div>

        {/* Main text */}
        <div className="text-center space-y-2 mb-8">
          <h2 className="text-white text-4xl font-bold leading-tight tracking-tight">
            Drop file.
          </h2>
          <h2 className="text-white text-4xl font-bold leading-tight tracking-tight">
            See your chats
          </h2>
        </div>

        {/* Rewind Icon with animated gradient text */}
        <div className="flex items-center gap-3">
          <ArrowClockwise
            size={48}
            weight="bold"
            className="text-white"
            style={{
              opacity: 0.9,
              filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.2))",
            }}
          />
          <span
            className="text-6xl font-bold leading-none tracking-tight select-none"
            style={{
              background: "linear-gradient(135deg, #ffffff 0%, #b8f5d8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))",
            }}
          >
            rewind
          </span>
        </div>
      </div>

      {/* Decorative bottom element - matching intro-card style */}
      <div
        className="absolute left-0 right-0 flex justify-center overflow-hidden"
        style={{ bottom: "-60px" }}
      >
        <span
          className="font-bungee text-[150px] leading-none tracking-wider opacity-50 select-none"
          style={{
            background: "linear-gradient(135deg, #ffffff 0%, #a8e6cf 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textShadow: "none",
          }}
        >
          {WRAPPED_YEAR}
        </span>
      </div>

      {/* Subtle top-left accent */}
      <div
        className="absolute -top-20 -left-20 w-40 h-40 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)",
        }}
      />

      {/* Subtle bottom-right accent */}
      <div
        className="absolute -bottom-16 -right-16 w-32 h-32 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.08) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}
