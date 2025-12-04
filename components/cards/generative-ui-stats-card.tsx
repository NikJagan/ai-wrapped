"use client";

import {
  ShoppingCart,
  ChartLine,
  MapPinArea,
  CloudSun,
} from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function GenerativeUIStatsCard({
  totalTriggers = -1,
  productsCount = -1,
  stockCount = -1,
  mapCount = -1,
  weatherCount = -1,
}: {
  totalTriggers?: number;
  productsCount?: number;
  stockCount?: number;
  mapCount?: number;
  weatherCount?: number;
}) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#C2185B",
      }}
    >
      {/* Background SVG Icon - Top Left */}
      <div className="absolute top-4 left-6 opacity-30">
        <svg
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="#fff"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M8.998 16.796a2.498 2.498 0 1 0-4.996 0 2.498 2.498 0 0 0 4.996 0m10.75-1.748a.5.5 0 0 0-.498-.498h-3.5a.5.5 0 0 0-.498.498v3.5c0 .275.223.498.498.498h3.5a.5.5 0 0 0 .498-.498zM10.047 3.45a2.502 2.502 0 0 1 4.003.13l2.369 3.384.101.157c.985 1.641-.19 3.78-2.15 3.78H9.63c-2.023 0-3.21-2.279-2.049-3.937l2.37-3.384zm2.361 1.28a.498.498 0 0 0-.776-.05l-.04.05-2.37 3.383a.5.5 0 0 0 .409.784h4.738a.498.498 0 0 0 .446-.72l-.038-.064zm-1.406 12.065a4.502 4.502 0 1 1-9.004 0 4.502 4.502 0 0 1 9.004 0m10.75 1.752a2.5 2.5 0 0 1-2.502 2.502h-3.5a2.5 2.5 0 0 1-2.502-2.502v-3.5a2.5 2.5 0 0 1 2.502-2.502h3.5a2.5 2.5 0 0 1 2.502 2.502z" />
        </svg>
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You Triggered" - Left aligned, stacked */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide leading-tight">
            You Triggered
          </h2>
        </div>

        {/* Middle Top - Total Number and "Generative UIs" */}
        <div className="mt-6">
          <div className="flex justify-center items-baseline gap-2">
            <span className="font-bbh text-white text-[72px] leading-none tracking-medium">
              {totalTriggers.toLocaleString()}
            </span>
            <span className="font-bbh text-white text-2xl tracking-wide opacity-90">
              times
            </span>
          </div>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-1">
            Generative UIs
          </p>
        </div>

        {/* Middle - Four Glassy Boxes in 2x2 Grid */}
        <div className="flex-1 flex items-center justify-center">
          <div className="grid grid-cols-2 gap-4 w-full">
            {/* Products Box */}
            <div className="bg-white/15 backdrop-blur-md rounded-2xl px-5 py-4 shadow-xl border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <ShoppingCart
                  size={28}
                  weight="fill"
                  className="text-white opacity-90"
                />
                <h3 className="font-bbh text-white text-lg tracking-wide opacity-80">
                  Products
                </h3>
              </div>
              <span className="font-bbh text-white text-4xl leading-none tracking-tight">
                {productsCount.toLocaleString()}
              </span>
            </div>

            {/* Stock Box */}
            <div className="bg-white/15 backdrop-blur-md rounded-2xl px-5 py-4 shadow-xl border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <ChartLine
                  size={28}
                  weight="fill"
                  className="text-white opacity-90"
                />
                <h3 className="font-bbh text-white text-lg tracking-wide opacity-80">
                  Stock
                </h3>
              </div>
              <span className="font-bbh text-white text-4xl leading-none tracking-tight">
                {stockCount.toLocaleString()}
              </span>
            </div>

            {/* Map Box */}
            <div className="bg-white/15 backdrop-blur-md rounded-2xl px-5 py-4 shadow-xl border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <MapPinArea
                  size={28}
                  weight="fill"
                  className="text-white opacity-90"
                />
                <h3 className="font-bbh text-white text-lg tracking-wide opacity-80">
                  Map
                </h3>
              </div>
              <span className="font-bbh text-white text-4xl leading-none tracking-tight">
                {mapCount.toLocaleString()}
              </span>
            </div>

            {/* Weather Box */}
            <div className="bg-white/15 backdrop-blur-md rounded-2xl px-5 py-4 shadow-xl border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <CloudSun
                  size={28}
                  weight="fill"
                  className="text-white opacity-90"
                />
                <h3 className="font-bbh text-white text-lg tracking-wide opacity-80">
                  Weather
                </h3>
              </div>
              <span className="font-bbh text-white text-4xl leading-none tracking-tight">
                {weatherCount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom - Decorative element */}
        <div className="mb-10 flex items-center justify-center gap-3">
          <div className="h-[2px] w-16 bg-white/30"></div>
          <p className="font-bbh text-white text-xs tracking-[0.25em] uppercase opacity-70">
            BEYOND THE TEXT
          </p>
          <div className="h-[2px] w-16 bg-white/30"></div>
        </div>
      </div>
    </div>
  );
}
