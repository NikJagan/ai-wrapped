"use client";

import { Lightning, Invoice } from "@phosphor-icons/react";

interface ProcessingOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (option: "normal" | "detailed") => void;
}

export default function ProcessingOptionsModal({
  isOpen,
  onClose,
  onSelect,
}: ProcessingOptionsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl p-10 mx-4 mb-0 bg-white/50 dark:bg-black/60 backdrop-blur-xl border-t border-x border-black/10 dark:border-white/10 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle indicator */}
        <div className="flex justify-center mb-8">
          <div className="w-12 h-1 bg-black/20 dark:bg-white/20 rounded-full" />
        </div>

        <h2 className="mb-3 text-2xl font-semibold text-center text-black dark:text-white">
          Choose Processing Mode
        </h2>
        <p className="mb-10 text-sm text-center text-black/60 dark:text-white/60">
          Select how you want to process your conversation file
        </p>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 pb-2">
          {/* Normal Option */}
          <button
            onClick={() => onSelect("normal")}
            className="group relative p-8 bg-white/40 dark:bg-white/5 backdrop-blur-lg border border-black/10 dark:border-white/10 rounded-2xl shadow-sm hover:bg-white/90 dark:hover:bg-white/10 hover:border-green-500/30 dark:hover:border-green-400/30 hover:shadow-lg hover:shadow-green-500/10 transition-all duration-200"
          >
            <div className="flex flex-col items-center space-y-5">
              <div className="p-4 bg-black/5 dark:bg-white/5 rounded-full transition-colors duration-200 group-hover:bg-green-500/10">
                <Lightning
                  size={32}
                  weight="regular"
                  className="text-black dark:text-white"
                />
              </div>
              <h3 className="text-lg font-semibold text-black dark:text-white">
                Normal
              </h3>
              <p className="text-sm text-center text-black/60 dark:text-white/60 leading-relaxed">
                Quick processing, essential stats only.
              </p>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs font-medium text-green-700 dark:text-green-300">
                  Fast
                </span>
              </div>
            </div>
          </button>

          {/* Detailed Option */}
          <button
            onClick={() => onSelect("detailed")}
            className="group relative p-8 bg-white/40 dark:bg-white/5 backdrop-blur-lg border border-black/10 dark:border-white/10 rounded-2xl shadow-sm hover:bg-white/90 dark:hover:bg-white/10 hover:border-amber-500/30 dark:hover:border-amber-400/30 hover:shadow-lg hover:shadow-amber-500/10 transition-all duration-200"
          >
            <div className="flex flex-col items-center space-y-5">
              <div className="p-4 bg-black/5 dark:bg-white/5 rounded-full transition-colors duration-200 group-hover:bg-amber-500/10">
                <Invoice
                  size={32}
                  weight="regular"
                  className="text-black dark:text-white"
                />
              </div>
              <h3 className="text-lg font-semibold text-black dark:text-white">
                Detailed
              </h3>
              <p className="text-sm text-center text-black/60 dark:text-white/60 leading-relaxed">
                Detailed analysis with token usage, cost, and more.
              </p>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/20 border border-amber-500/30 rounded-full">
                <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse" />
                <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                  Takes longer
                </span>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
