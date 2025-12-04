"use client";

import { FileImage, FileVideo, FilePdf, Files } from "@phosphor-icons/react";
import { CardBackgroundElements } from "./card-backgrounds";

export function UploadedFilesCard({
  totalFiles = -1,
  imageCount = -1,
  videoCount = -1,
  pdfCount = -1,
  otherCount = -1,
}: {
  totalFiles?: number;
  imageCount?: number;
  videoCount?: number;
  pdfCount?: number;
  otherCount?: number;
}) {
  return (
    <div
      className="rounded-2xl shadow-2xl relative overflow-hidden"
      style={{
        width: "400px",
        height: "600px",
        backgroundColor: "#4B5320",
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
        >
          <path d="M4.335 12.5v-5a.665.665 0 0 1 1.33 0v5a4.335 4.335 0 1 0 8.67 0V5.833a2.668 2.668 0 0 0-5.337 0V12.5a1.002 1.002 0 0 0 2.004 0v-5a.665.665 0 1 1 1.33 0v5a2.332 2.332 0 0 1-4.664 0V5.833a3.999 3.999 0 0 1 7.997 0V12.5a5.665 5.665 0 1 1-11.33 0" />
        </svg>
      </div>

      <CardBackgroundElements />

      {/* Content Layer */}
      <div className="relative h-full flex flex-col px-8">
        {/* Top - "You Uploaded" - Left aligned, stacked */}
        <div className="mt-16">
          <h2 className="font-bbh text-white text-5xl tracking-wide leading-tight">
            You Uploaded
          </h2>
        </div>

        {/* Middle Top - Total Number and "Files In Chats" */}
        <div className="mt-6">
          <div className="flex justify-center">
            <span className="font-bbh text-white text-[72px] leading-none tracking-tight">
              {totalFiles.toLocaleString()}
            </span>
          </div>
          <p className="font-bbh text-white text-4xl tracking-wide opacity-90 mt-1">
            Files In Chats
          </p>
        </div>

        {/* Middle - Four Glassy Boxes in 2x2 Grid */}
        <div className="flex-1 flex items-center justify-center">
          <div className="grid grid-cols-2 gap-4 w-full">
            {/* Images Box */}
            <div className="bg-white/15 backdrop-blur-md rounded-2xl px-5 py-4 shadow-xl border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <FileImage
                  size={28}
                  weight="fill"
                  className="text-white opacity-90"
                />
                <h3 className="font-bbh text-white text-lg tracking-wide opacity-80">
                  Images
                </h3>
              </div>
              <span className="font-bbh text-white text-4xl leading-none tracking-tight">
                {imageCount.toLocaleString()}
              </span>
            </div>

            {/* Videos Box */}
            <div className="bg-white/15 backdrop-blur-md rounded-2xl px-5 py-4 shadow-xl border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <FileVideo
                  size={28}
                  weight="fill"
                  className="text-white opacity-90"
                />
                <h3 className="font-bbh text-white text-lg tracking-wide opacity-80">
                  Videos
                </h3>
              </div>
              <span className="font-bbh text-white text-4xl leading-none tracking-tight">
                {videoCount.toLocaleString()}
              </span>
            </div>

            {/* PDFs Box */}
            <div className="bg-white/15 backdrop-blur-md rounded-2xl px-5 py-4 shadow-xl border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <FilePdf
                  size={28}
                  weight="fill"
                  className="text-white opacity-90"
                />
                <h3 className="font-bbh text-white text-lg tracking-wide opacity-80">
                  PDFs
                </h3>
              </div>
              <span className="font-bbh text-white text-4xl leading-none tracking-tight">
                {pdfCount.toLocaleString()}
              </span>
            </div>

            {/* Others Box */}
            <div className="bg-white/15 backdrop-blur-md rounded-2xl px-5 py-4 shadow-xl border border-white/20">
              <div className="flex items-center gap-2 mb-2">
                <Files
                  size={28}
                  weight="fill"
                  className="text-white opacity-90"
                />
                <h3 className="font-bbh text-white text-lg tracking-wide opacity-80">
                  Others
                </h3>
              </div>
              <span className="font-bbh text-white text-4xl leading-none tracking-tight">
                {otherCount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom - Decorative element */}
        <div className="mb-10 flex items-center justify-center gap-3">
          <div className="h-[2px] w-16 bg-white/30"></div>
          <p className="font-bbh text-white text-xs tracking-[0.25em] uppercase opacity-70">
            Attachments
          </p>
          <div className="h-[2px] w-16 bg-white/30"></div>
        </div>
      </div>
    </div>
  );
}
