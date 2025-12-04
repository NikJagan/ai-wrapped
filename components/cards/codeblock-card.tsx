"use client";

import { CardBackgroundElements } from "./card-backgrounds";

export function CodeblockCard({
  totalCount = -1,
  topLanguages = ["Typescript", "Javascript", "Python"],
}: {
  totalCount?: number;
  topLanguages?: string[];
}) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#ff62c5",
      }}
    >
      {/* Background SVG Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-30">
        <svg
          width="48"
          height="48"
          viewBox="0 0 20 20"
          fill="#fff"
          xmlns="http://www.w3.org/2000/svg"
          className="h-12 w-12"
        >
          <path d="M16.585 10a6.585 6.585 0 1 0-13.17 0 6.585 6.585 0 0 0 13.17 0m-3.252 1.418.135.014a.665.665 0 0 1 0 1.302l-.135.014h-2.5a.665.665 0 0 1 0-1.33zm-5.68 1.008a.665.665 0 0 1-1.14-.685zm1.25-2.768a.66.66 0 0 1 0 .684l-1.25 2.084-.57-.343-.57-.342L7.557 10 6.513 8.259l.57-.342.57-.343zM6.741 7.347a.665.665 0 0 1 .912.227l-1.14.685a.665.665 0 0 1 .228-.912M17.915 10a7.915 7.915 0 1 1-15.83 0 7.915 7.915 0 0 1 15.83 0" />
        </svg>
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You Generated" - Left aligned, stacked */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide">
            <div>You</div>
            <div className="ml-2">Generated</div>
          </h2>
        </div>

        {/* Middle - Number (centered) and "codeblocks" (left aligned) */}
        <div className="flex-1 flex flex-col justify-center">
          <div className="flex justify-center">
            <span className="font-bbh text-white text-[88px] leading-none tracking-tight">
              {totalCount.toLocaleString()}
            </span>
          </div>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-2">
            codeblocks
          </p>
        </div>

        {/* Bottom - Top 3 Languages */}
        <div className="mb-16">
          <h3 className="font-bbh text-white text-2xl tracking-wide mb-5 opacity-90">
            Top 3 Languages
          </h3>
          <div className="space-y-3">
            {topLanguages.slice(0, 3).map((lang, index) => (
              <div key={index} className="flex items-center gap-4 group">
                {/* Rank Badge */}
                <div
                  className="flex-shrink-0 w-10 h-10 rounded-full bg-black/80 flex items-center justify-center shadow-lg"
                  style={{
                    opacity: index === 0 ? 1 : index === 1 ? 0.85 : 0.7,
                  }}
                >
                  <span className="font-bbh text-white text-lg font-bold">
                    {index + 1}
                  </span>
                </div>

                {/* Language Name */}
                <div
                  className="flex-1 bg-white/30 backdrop-blur-sm rounded-xl px-5 py-3.5 border border-white/40 shadow-md transition-all"
                  style={{
                    transform:
                      index === 0 ? "scale(1)" : `scale(${1 - index * 0.02})`,
                  }}
                >
                  <p className="font-bbh text-black text-lg tracking-wide font-medium">
                    {lang}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
