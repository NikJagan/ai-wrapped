"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  House,
  ArrowLeft,
  MagnifyingGlass,
  Ghost,
} from "@phosphor-icons/react";
import { motion } from "motion/react";
import { Metaballs } from "@paper-design/shaders-react";
import { GlassButton } from "@/components/ui/glass-button";
import { ScatteredBg } from "@/components/ui/scattered-bg";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f5f5f7] dark:bg-[#191b1a]">
      <ScatteredBg />
      {/* Background Metaballs */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-30">
        <Metaballs
          width={1280}
          height={720}
          colors={["#4387f4", "#db4639", "#f5b400", "#0f9f59"]}
          colorBack="#00000000"
          webGlContextAttributes={{ alpha: true, premultipliedAlpha: true }}
          count={10}
          size={0.83}
          speed={0.8}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ y: 30, scale: 0.95, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Card Container */}
          <div
            className="rounded-2xl shadow-2xl relative overflow-hidden"
            style={{
              width: "400px",
              height: "600px",
              backgroundColor: "#db4639",
            }}
          >
            {/* Vertical "NOT FOUND" Text - Similar to "Wrapped" vertical text */}
            <div
              className="absolute h-full flex items-center justify-center"
              style={{
                writingMode: "vertical-rl",
                transform: "rotate(180deg)",
                right: "-8%",
                top: "-30px",
              }}
            >
              <span
                className="text-white font-bold text-[70px] leading-none tracking-tight select-none"
                style={{
                  opacity: 0.3,
                }}
              >
                NOT FOUND
              </span>
            </div>

            {/* Large "404" at bottom - Similar to "2025" large text */}
            <div
              className="absolute left-0 right-0 flex justify-center overflow-hidden"
              style={{ bottom: "-40px" }}
            >
              <span
                className="font-bungee text-[180px] leading-none tracking-wider opacity-40 select-none"
                style={{
                  background:
                    "linear-gradient(135deg, #ffffff 0%, #ffcccb 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  textShadow: "none",
                }}
              >
                404
              </span>
            </div>

            {/* Main Content */}
            <div className="relative z-10 h-full flex flex-col items-center justify-center p-8 text-center">
              {/* Animated Ghost Icon */}
              <motion.div
                initial={{ rotate: -10, scale: 0.9 }}
                animate={{
                  rotate: [-10, 10, -10],
                  scale: [0.9, 1, 0.9],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="mb-6"
              >
                <div className="p-5 bg-white/20 backdrop-blur-sm rounded-full border-2 border-white/40">
                  <Ghost size={56} weight="duotone" className="text-white" />
                </div>
              </motion.div>

              {/* Title */}
              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="font-sigmar text-5xl text-white mb-3 leading-tight"
              >
                Oops!
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="font-sigmar text-xl text-white/90 mb-4"
              >
                Page Not Found
              </motion.p>

              {/* Description */}
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="text-sm text-white/80 mb-8 max-w-xs leading-relaxed"
              >
                This page is currently touching grass.
                <br />
                We're as shocked as you are.
              </motion.p>

              {/* Action Buttons */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="flex flex-col gap-2 w-full max-w-[280px]"
              >
                <GlassButton
                  onClick={() => router.back()}
                  contentClassName="font-semibold flex items-center justify-center gap-2 text-sm"
                >
                  <ArrowLeft size={18} weight="bold" />
                  Go Back
                </GlassButton>

                <Link href="/" className="w-full">
                  <GlassButton contentClassName="font-semibold flex items-center justify-center gap-2 text-sm w-full">
                    <House size={18} weight="bold" />
                    Home
                  </GlassButton>
                </Link>

                <Link href="/wrapped" className="w-full">
                  <GlassButton contentClassName="font-semibold flex items-center justify-center gap-2 text-sm w-full">
                    <MagnifyingGlass size={18} weight="bold" />
                    View Wrapped
                  </GlassButton>
                </Link>
              </motion.div>

              {/* Error Code at bottom */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="absolute bottom-6 left-0 right-0 text-center text-xs text-white/50"
              >
                Error Code: 404
              </motion.p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
