"use client";

import { useRef, useCallback, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";
import { toast } from "sonner";

export interface VideoExportOptions {
  /** Duration each card is displayed in seconds (default: 2) */
  cardDuration?: number;
  /** Transition duration in seconds (default: 0.3) */
  transitionDuration?: number;
  /** Output video width (default: 720) */
  width?: number;
  /** Output video height (default: 1080) */
  height?: number;
  /** Output filename (default: "chatgpt-wrapped.mp4") */
  filename?: string;
  /** Custom transitions array (cycles through for each card) */
  transitions?: string[];
}

export interface CardToRender {
  id: string;
  component: React.ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
}

export interface UseVideoExportReturn {
  isExporting: boolean;
  progress: number;
  status: string;
  exportVideo: (
    cards: CardToRender[],
    options?: VideoExportOptions
  ) => Promise<void>;
}

const DEFAULT_TRANSITIONS = [
  "fade",
  "circleopen",
  "slideup",
  "diagtl",
  "dissolve",
  "zoomin",
  "wiperight",
  "radial",
  "smoothleft",
  "pixelize",
  "diagbr",
  "circleclose",
  "slidedown",
  "smoothright",
  "fadeblack",
];

const DEFAULT_OPTIONS: Required<VideoExportOptions> = {
  cardDuration: 2,
  transitionDuration: 0.3,
  width: 720,
  height: 1080,
  filename: "chatgpt-wrapped.mp4",
  transitions: DEFAULT_TRANSITIONS,
};

export function useVideoExport(): UseVideoExportReturn {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const ffmpegRef = useRef<FFmpeg | null>(null);

  const exportVideo = useCallback(
    async (cards: CardToRender[], options?: VideoExportOptions) => {
      if (cards.length === 0) return;

      const opts = { ...DEFAULT_OPTIONS, ...options };
      const {
        cardDuration,
        transitionDuration,
        width,
        height,
        filename,
        transitions,
      } = opts;

      setIsExporting(true);
      setProgress(0);
      setStatus("Initializing...");

      try {
        // Initialize FFmpeg
        if (!ffmpegRef.current) {
          setProgress(2);
          setStatus("Loading video encoder...");
          ffmpegRef.current = new FFmpeg();

          // Load FFmpeg with progress logging
          ffmpegRef.current.on("log", ({ message }) => {
            // console.log(message);
          });
          ffmpegRef.current.on("progress", ({ progress: ffmpegProgress }) => {
            // FFmpeg can report invalid progress values (negative, >1, NaN, or Infinity)
            if (
              typeof ffmpegProgress !== "number" ||
              isNaN(ffmpegProgress) ||
              !isFinite(ffmpegProgress)
            )
              return;

            // Clamp progress to valid range (0-1)
            const clampedProgress = Math.max(0, Math.min(1, ffmpegProgress));

            // Map FFmpeg progress to 50-90% range
            const encodingProgress = 50 + Math.round(clampedProgress * 40);
            setProgress(encodingProgress);
          });

          const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
          await ffmpegRef.current.load({
            coreURL: await toBlobURL(
              `${baseURL}/ffmpeg-core.js`,
              "text/javascript"
            ),
            wasmURL: await toBlobURL(
              `${baseURL}/ffmpeg-core.wasm`,
              "application/wasm"
            ),
          });
        }

        const ffmpeg = ffmpegRef.current;
        setProgress(8);
        setStatus("Preparing cards...");

        // Dynamically import html-to-image
        const htmlToImage = await import("html-to-image");
        const { createRoot } = await import("react-dom/client");

        // Create a temporary container off-screen for rendering cards
        const tempContainer = document.createElement("div");
        tempContainer.style.position = "fixed";
        tempContainer.style.left = "-9999px";
        tempContainer.style.top = "0";
        tempContainer.style.zIndex = "-1";
        document.body.appendChild(tempContainer);

        // console.log(`Starting to render ${cards.length} cards...`);
        const startTime = performance.now();

        for (let i = 0; i < cards.length; i++) {
          const cardStartTime = performance.now();
          const { component: CardComponent, data: cardData } = cards[i];

          setStatus(`Rendering card ${i + 1} of ${cards.length}...`);

          // Create wrapper for the card
          const cardWrapper = document.createElement("div");
          cardWrapper.style.width = `${width}px`;
          cardWrapper.style.height = `${height}px`;
          cardWrapper.style.borderRadius = "20px";
          cardWrapper.style.overflow = "hidden";
          cardWrapper.style.background = "white";
          cardWrapper.style.display = "flex";
          cardWrapper.style.alignItems = "center";
          cardWrapper.style.justifyContent = "center";
          tempContainer.appendChild(cardWrapper);

          // Create inner wrapper to scale the card
          const cardInner = document.createElement("div");
          cardInner.style.width = "400px";
          cardInner.style.height = "600px";
          cardInner.style.transform = "scale(1.8)";
          cardInner.style.transformOrigin = "center";
          cardWrapper.appendChild(cardInner);

          // Render the card using React
          const root = createRoot(cardInner);

          // Render and wait for completion
          await new Promise<void>((resolve) => {
            root.render(<CardComponent {...cardData} />);
            setTimeout(() => resolve(), 400);
          });

          // Convert to PNG
          const dataUrl = await htmlToImage.toPng(cardWrapper, {
            pixelRatio: 1,
            width,
            height,
            quality: 0.85,
          });

          // Convert and write to FFmpeg immediately
          try {
            const response = await fetch(dataUrl);
            const blob = await response.blob();
            const data = await fetchFile(blob);
            const cardFilename = `card${String(i).padStart(3, "0")}.png`;
            await ffmpeg.writeFile(cardFilename, data);

            const cardTime = performance.now() - cardStartTime;
            // console.log(`✓ Card ${i + 1}/${cards.length} processed in ${cardTime.toFixed(0)}ms`);
          } catch (writeError) {
            console.error(`Error writing card ${i}:`, writeError);
            throw new Error(`Failed to write card ${i} to FFmpeg filesystem`);
          }

          // Cleanup immediately to free memory
          root.unmount();
          tempContainer.removeChild(cardWrapper);

          // Update progress (10% to 48% for card generation)
          setProgress(10 + Math.round(((i + 1) / cards.length) * 38));
        }

        const totalCardTime = performance.now() - startTime;
        // console.log(`✓ All cards rendered in ${(totalCardTime / 1000).toFixed(2)}s`);

        // Cleanup temp container
        document.body.removeChild(tempContainer);

        setProgress(50);
        setStatus("Encoding video...");

        // Build input arguments
        const inputArgs: string[] = [];
        for (let i = 0; i < cards.length; i++) {
          inputArgs.push(
            "-loop",
            "1",
            "-t",
            String(cardDuration),
            "-i",
            `card${String(i).padStart(3, "0")}.png`
          );
        }

        // console.log("Starting FFmpeg video encoding...");
        const ffmpegStartTime = performance.now();

        try {
          if (cards.length === 1) {
            // Single card - no transitions needed
            await ffmpeg.exec([
              "-loop",
              "1",
              "-t",
              String(cardDuration),
              "-i",
              "card000.png",
              "-vf",
              `scale=${width}:${height},setsar=1,fps=24`,
              "-c:v",
              "libx264",
              "-pix_fmt",
              "yuv420p",
              "-preset",
              "superfast",
              "-crf",
              "26",
              "-movflags",
              "+faststart",
              "-y",
              "output.mp4",
            ]);
          } else {
            // Multiple cards: create transitions
            const filterParts: string[] = [];

            // Scale all inputs to consistent size and format
            for (let i = 0; i < cards.length; i++) {
              filterParts.push(
                `[${i}:v]scale=${width}:${height},setsar=1,fps=24,format=yuva420p[v${i}]`
              );
            }

            // Create varied transitions between cards
            let lastOutput = "[v0]";
            for (let i = 0; i < cards.length - 1; i++) {
              const offset = (cardDuration - transitionDuration) * (i + 1);
              const transition = transitions[i % transitions.length];

              if (i === 0) {
                filterParts.push(
                  `[v0][v1]xfade=transition=${transition}:duration=${transitionDuration}:offset=${
                    cardDuration - transitionDuration
                  }[vt0]`
                );
                lastOutput = "[vt0]";
              } else {
                filterParts.push(
                  `${lastOutput}[v${
                    i + 1
                  }]xfade=transition=${transition}:duration=${transitionDuration}:offset=${offset}[vt${i}]`
                );
                lastOutput = `[vt${i}]`;
              }
            }

            const filterComplex = filterParts.join(";");
            // console.log("FFmpeg filter:", filterComplex);

            await ffmpeg.exec([
              ...inputArgs,
              "-filter_complex",
              filterComplex,
              "-map",
              lastOutput,
              "-c:v",
              "libx264",
              "-pix_fmt",
              "yuv420p",
              "-preset",
              "superfast",
              "-crf",
              "26",
              "-movflags",
              "+faststart",
              "-threads",
              "2",
              "-y",
              "output.mp4",
            ]);
          }
        } catch (execError) {
          console.error("FFmpeg execution error:", execError);
          throw new Error("Failed to create video. FFmpeg encoding error.");
        }

        const ffmpegTime = performance.now() - ffmpegStartTime;
        // console.log(`✓ Video encoded in ${(ffmpegTime / 1000).toFixed(2)}s`);

        setProgress(92);
        setStatus("Preparing download...");

        // Read the output video and download it
        let data;
        try {
          data = await ffmpeg.readFile("output.mp4");
          // console.log("Successfully read output.mp4, size:", data.length);
        } catch (readError) {
          console.error("Error reading output.mp4:", readError);
          throw new Error("Failed to read the generated video file.");
        }

        setProgress(96);
        setStatus("Starting download...");

        // Convert FileData to proper ArrayBuffer
        const uint8Array = new Uint8Array(data as Uint8Array);
        const videoBlob = new Blob([uint8Array.buffer], { type: "video/mp4" });
        const videoUrl = URL.createObjectURL(videoBlob);

        const link = document.createElement("a");
        link.href = videoUrl;
        link.download = filename;
        link.click();

        setTimeout(() => URL.revokeObjectURL(videoUrl), 100);

        setProgress(100);
        setStatus("Complete!");

        // Cleanup FFmpeg filesystem
        setTimeout(async () => {
          for (let i = 0; i < cards.length; i++) {
            try {
              await ffmpeg.deleteFile(`card${String(i).padStart(3, "0")}.png`);
            } catch (e) {
              console.warn("Cleanup warning:", e);
            }
          }
          try {
            await ffmpeg.deleteFile("output.mp4");
          } catch (e) {
            console.warn("Cleanup warning:", e);
          }
        }, 200);
      } catch (error) {
        console.error("Error exporting video:", error);
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error occurred";
        toast.error("Failed to export video", {
          description: `${errorMessage}. Please try again.`,
        });
      } finally {
        setIsExporting(false);
        setProgress(0);
        setStatus("");
      }
    },
    []
  );

  return {
    isExporting,
    progress,
    status,
    exportVideo,
  };
}
