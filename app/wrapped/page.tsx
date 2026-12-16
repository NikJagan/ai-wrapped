"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useWrappedData } from "@/hooks/use-wrapped-data";
import { getCardsForMode } from "@/lib/card-registry";
import { useWrappedDataContext } from "@/contexts/wrapped-data-context";
import {
  FlipCardStack,
  FlipCardStackHandle,
} from "@/components/wrapped/flip-card-stack";
import { useDropzone } from "react-dropzone";
import { parseExports } from "@/lib/import-adapters";
import {
  FileText,
  Upload,
  Warning,
  House,
  UploadSimple,
  FilePng,
  FileZip,
  CaretLeft,
  CaretRight,
  Play,
  Pause,
  Receipt,
  ShareNetwork,
  Check,
  Sparkle,
  Cards,
  Lightning,
  Invoice,
  VideoCamera,
  ChartLine,
  Ghost,
} from "@phosphor-icons/react";
import { useVideoExport } from "@/hooks/use-video-export";
import ProcessingOptionsModal from "@/components/processing-options-modal";
import { Spinner } from "@/components/ui/spinner";
import { ShimmeringText } from "@/components/ui/shimmering-text";
import { AnimatePresence, motion } from "motion/react";
import { Metaballs } from "@paper-design/shaders-react";
import { GlassButton } from "@/components/ui/glass-button";
import { useToPng } from "@hugocxl/react-to-image";
import { zipSync } from "fflate";
import { UploadIntroCard } from "@/components/cards/upload-intro-card";
import {
  extractShareableData,
  generateShareUrl,
  copyToClipboard,
} from "@/lib/share-utils";
import { toast } from "sonner";
import { ScatteredBg } from "@/components/ui/scattered-bg";

export default function WrappedPage() {
  const router = useRouter();
  const {
    fileContent,
    processingMode,
    analysis: persistedAnalysis,
    setWrappedData,
    persistAnalysisResult,
    clearWrappedData,
  } = useWrappedDataContext();
  const [isDragActive, setIsDragActive] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [loadingPhrase, setLoadingPhrase] = useState(0);
  const [isExportingAll, setIsExportingAll] = useState(false);
  const [isAutoplay, setIsAutoplay] = useState(false);
  const [shareStatus, setShareStatus] = useState<"idle" | "copied">("idle");
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const flipCardStackRef = useRef<FlipCardStackHandle>(null);
  const isAutoplayActiveRef = useRef(false);

  // Video export hook
  const {
    isExporting: isExportingVideo,
    progress: videoExportProgress,
    status: videoExportStatus,
    exportVideo,
  } = useVideoExport();

  const [{ isLoading: isExporting, error: exportError }, convertToPng] =
    useToPng<HTMLDivElement>({
      selector: "#top-card-to-export",
      onSuccess: (data) => {
        const link = document.createElement("a");
        // Find the top card by looking for the element with id "top-card-to-export"
        const topCardElement = document.getElementById("top-card-to-export");
        const cardIndexStr = topCardElement?.getAttribute("data-card-index");

        // The items are reversed, so we need to map back to the original cards array
        const reversedIndex = cardIndexStr ? parseInt(cardIndexStr) : 0;
        const originalIndex = cards.length - 1 - reversedIndex;
        const currentCardConfig = cards[originalIndex];

        const fileName = currentCardConfig
          ? `chatgpt-wrapped-${currentCardConfig.id}.png`
          : "chatgpt-wrapped-card.png";
        link.download = fileName;
        link.href = data;
        link.click();
      },
      onError: (error: unknown) => {
        console.error("Error exporting card to PNG:", error);
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error occurred";
        toast.error("Failed to export card", {
          description: `${errorMessage}. Please try again.`,
        });
      },
    });

  const loadingPhrases = [
    "Getting Started",
    "Analyzing data",
    "Generating wrap up",
  ];

  // Show initial state if no data
  const hasData = Boolean((fileContent || persistedAnalysis) && processingMode);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setUploadedFiles(acceptedFiles);
      setShowModal(true);
    }
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    multiple: true,
    accept: {
      "application/json": [".json"],
    },
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    onDropAccepted: () => setIsDragActive(false),
    onDropRejected: () => setIsDragActive(false),
  });

  const handleOptionSelect = async (option: "normal" | "detailed") => {
    if (uploadedFiles.length === 0) return;
    try {
      const texts = await Promise.all(uploadedFiles.map((f) => f.text()));
      const { conversations } = parseExports(texts);
      setWrappedData(JSON.stringify(conversations), option);
      setShowModal(false);
    } catch (error) {
      console.error("Error reading file:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to read file. Please try again."
      );
    }
  };

  const { isLoading, error, analysis } = useWrappedData(
    fileContent,
    processingMode || "normal",
    {
      existingAnalysis: persistedAnalysis,
      onAnalysisReady: persistAnalysisResult,
    }
  );

  // Cycle through loading phrases
  useEffect(() => {
    if (!hasData || !isLoading) return;

    const interval = setInterval(() => {
      setLoadingPhrase((prev) => (prev + 1) % loadingPhrases.length);
    }, 2500);

    return () => clearInterval(interval);
  }, [hasData, isLoading, loadingPhrases.length]);

  // Get cards for the selected mode
  const cards =
    hasData && processingMode && !error ? getCardsForMode(processingMode) : [];
  const canNavigate = cards.length > 1;

  // Reset card index when cards change
  useEffect(() => {
    if (cards.length > 0) {
      setCurrentCardIndex(0);
    }
  }, [cards.length]);

  const showNextCard = useCallback(
    (skipIndexUpdate = false) => {
      flipCardStackRef.current?.showNextCard();
      if (!skipIndexUpdate) {
        setCurrentCardIndex((prev) => (prev + 1) % cards.length);
      }
    },
    [cards.length]
  );

  const showPreviousCard = useCallback(
    (skipIndexUpdate = false) => {
      flipCardStackRef.current?.showPreviousCard();
      if (!skipIndexUpdate) {
        setCurrentCardIndex((prev) => (prev - 1 + cards.length) % cards.length);
      }
    },
    [cards.length]
  );

  useEffect(() => {
    if (!analysis) {
      setIsAutoplay(false);
      setCurrentCardIndex(0);
    }
  }, [analysis]);

  useEffect(() => {
    if (!canNavigate && isAutoplay) {
      setIsAutoplay(false);
    }
  }, [canNavigate, isAutoplay]);

  // Sync ref with state to prevent race conditions
  useEffect(() => {
    isAutoplayActiveRef.current = isAutoplay && canNavigate;
  }, [isAutoplay, canNavigate]);

  useEffect(() => {
    if (!isAutoplay || !canNavigate || cards.length === 0) {
      isAutoplayActiveRef.current = false;
      return;
    }

    // Reset card index when autoplay starts
    setCurrentCardIndex(0);

    const intervalId = window.setInterval(() => {
      // Guard check to prevent race conditions
      if (!isAutoplayActiveRef.current) return;

      // Update index and check for cycle completion
      setCurrentCardIndex((prev) => {
        const next = (prev + 1) % cards.length;
        if (next === 0) {
          // Completed a full cycle - stop autoplay
          setIsAutoplay(false);
          return 0;
        }
        return next;
      });

      showNextCard(true);
    }, 4000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isAutoplay, canNavigate, cards.length, showNextCard]);

  useEffect(() => {
    if (!analysis || cards.length === 0) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setIsAutoplay(false); // Pause autoplay on manual navigation
        showNextCard();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIsAutoplay(false); // Pause autoplay on manual navigation
        showPreviousCard();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [analysis, cards.length, showNextCard, showPreviousCard]);

  // Handle share functionality
  const handleShare = async () => {
    if (!analysis || !processingMode) return;

    try {
      const shareableData = extractShareableData(analysis, processingMode);
      const shareUrl = generateShareUrl(shareableData);
      const success = await copyToClipboard(shareUrl);

      if (success) {
        setShareStatus("copied");
        setTimeout(() => setShareStatus("idle"), 2000);
      } else {
        toast.error("Failed to copy link", {
          description: "Please try again.",
        });
      }
    } catch (error) {
      console.error("Error sharing:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      toast.error("Failed to generate share link", {
        description: `${errorMessage}. Please try again.`,
      });
    }
  };

  // Export all cards as PNG files in a zip
  const handleExportAll = async () => {
    if (!analysis || cards.length === 0) return;

    setIsExportingAll(true);

    try {
      const zipFiles: Record<string, Uint8Array> = {};

      // Dynamically import html-to-image (dependency of @hugocxl/react-to-image)
      const htmlToImage = await import("html-to-image");

      // Create a temporary container off-screen for rendering cards
      const tempContainer = document.createElement("div");
      tempContainer.style.position = "fixed";
      tempContainer.style.left = "-9999px";
      tempContainer.style.top = "0";
      tempContainer.style.zIndex = "-1";
      document.body.appendChild(tempContainer);

      // Export each card
      for (let i = 0; i < cards.length; i++) {
        const cardConfig = cards[i];
        const CardComponent = cardConfig.component as any;
        const cardData = cardConfig.getData(analysis);

        // Create wrapper for the card
        const cardWrapper = document.createElement("div");
        cardWrapper.style.width = "400px";
        cardWrapper.style.height = "600px";
        cardWrapper.style.borderRadius = "24px";
        cardWrapper.style.overflow = "hidden";
        cardWrapper.style.background = "white";
        tempContainer.appendChild(cardWrapper);

        // Render the card using React
        const { createRoot } = await import("react-dom/client");
        const root = createRoot(cardWrapper);

        // Render and wait for completion
        await new Promise<void>((resolve) => {
          root.render(<CardComponent {...cardData} />);
          // Give time for fonts, images, and animations to load
          setTimeout(() => resolve(), 800);
        });

        // Convert to PNG using html-to-image (from @hugocxl/react-to-image dependency)
        const dataUrl = await htmlToImage.toPng(cardWrapper, {
          pixelRatio: 2,
        });

        // Convert base64 data URL to Uint8Array for fflate
        const base64Data = dataUrl.split(",")[1];
        const binaryString = atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let j = 0; j < binaryString.length; j++) {
          bytes[j] = binaryString.charCodeAt(j);
        }

        // Add to zip files with numbered prefix
        const fileName = `${String(i + 1).padStart(2, "0")}-${
          cardConfig.id
        }.png`;
        zipFiles[fileName] = bytes;

        // Cleanup this card
        root.unmount();
        tempContainer.removeChild(cardWrapper);
      }

      // Create zip file using fflate
      const zipped = zipSync(zipFiles, {
        level: 6,
      });

      // Download the zip file
      const blob = new Blob([zipped.buffer as ArrayBuffer], {
        type: "application/zip",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const mode = processingMode ?? "normal";
      link.download = `chatgpt-wrapped-${mode}.zip`;
      link.click();
      URL.revokeObjectURL(url);

      // Final cleanup
      document.body.removeChild(tempContainer);
    } catch (error) {
      console.error("Error exporting all cards:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      toast.error("Failed to export all cards", {
        description: `${errorMessage}. Please try again.`,
      });
    } finally {
      setIsExportingAll(false);
    }
  };

  // Export all cards as a video with transitions
  const handleExportVideo = useCallback(async () => {
    if (!analysis || cards.length === 0) return;

    // Prepare cards with their data for the video export hook
    const cardsToRender = cards.map((cardConfig) => ({
      id: cardConfig.id,
      component: cardConfig.component,
      data: cardConfig.getData(analysis),
    }));

    await exportVideo(cardsToRender);
  }, [analysis, cards, exportVideo]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f5f5f7] dark:bg-[#191b1a]">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-50 p-6">
        <div className="max-w-7xl mx-auto">
          <Link href="/" className="w-fit block">
            <button className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors duration-200 bg-white/20 dark:bg-white/10 backdrop-blur-md border border-white/30 dark:border-white/20 rounded-lg px-4 py-2 hover:bg-white/30 dark:hover:bg-white/20 cursor-pointer">
              <House size={20} />
              <span className="font-medium">Home</span>
            </button>
          </Link>
        </div>
      </header>

      <ScatteredBg />

      {/* Background Metaballs */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center opacity-50">
        <Metaballs
          width={1280}
          height={720}
          colors={["#4387f4", "#db4639", "#f5b400", "#0f9f59"]}
          colorBack="#00000000"
          webGlContextAttributes={{ alpha: true, premultipliedAlpha: true }}
          count={10}
          size={0.83}
          speed={1}
        />
      </div>
      {/* Initial State & Processing */}
      {!analysis ? (
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl w-full items-center">
            {/* Left Side - Wrapped Card (hidden on mobile) */}
            <div className="hidden lg:flex justify-center">
              <UploadIntroCard />
            </div>

            {/* Right Side - Upload and Processing */}
            <div className="flex flex-col justify-center space-y-8">
              {/* Title (hidden while processing) */}
              {!isLoading && (
                <div className="space-y-2">
                  <h1 className="font-sigmar text-5xl lg:text-7xl text-gray-900 dark:text-white leading-[1.1] tracking-tight">
                    Get Your
                    <br />
                    <span className="text-[#74AA9C]">Wrapped&apos;26</span>
                  </h1>
                </div>
              )}

              {/* Upload Box, Loader, or Error */}
              {error && hasData ? (
                <div className="p-12 bg-red-500/10 dark:bg-red-500/20 backdrop-blur-md border border-red-500/20 dark:border-red-500/30 rounded-2xl">
                  <div className="flex flex-col items-center space-y-6">
                    <Warning
                      size={64}
                      className="text-red-600 dark:text-red-400"
                    />
                    <AnimatePresence mode="wait">
                      <motion.div
                        key="error-shimmer"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                      >
                        <ShimmeringText
                          text="Something went wrong"
                          duration={1.5}
                          className="text-lg font-semibold"
                          startOnView={false}
                          color="#991b1b"
                          shimmerColor="#fecaca"
                        />
                      </motion.div>
                    </AnimatePresence>
                    <p className="text-center text-gray-700 dark:text-gray-300 max-w-md">
                      {error}
                    </p>
                    <button
                      onClick={() => {
                        clearWrappedData();
                        setUploadedFiles([]);
                      }}
                      className="bg-red-600/90 hover:bg-red-600 dark:bg-red-500/90 dark:hover:bg-red-500 text-white font-semibold py-3 px-8 rounded-lg transition-colors shadow-lg"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              ) : !hasData ? (
                <div
                  {...getRootProps()}
                  className={`p-8 transition-all duration-300 ease-in-out transform 
                            ${
                              isDragActive
                                ? "scale-105 bg-white/40 dark:bg-white/20 border-black/30 dark:border-white/40"
                                : "bg-white/30 dark:bg-white/10 hover:bg-white/35 dark:hover:bg-white/15 border-black/20 dark:border-white/30"
                            } 
                            backdrop-blur-md border-2 border-dashed rounded-2xl shadow-lg cursor-pointer`}
                >
                  <input {...getInputProps()} />
                  <div className="flex flex-col items-center space-y-4">
                    <Upload
                      size={48}
                      className={`${
                        isDragActive
                          ? "text-black dark:text-white"
                          : "text-black/70 dark:text-white/70"
                      } transition-colors duration-300`}
                    />
                    <div className="text-center">
                      {isDragActive ? (
                        <p className="text-lg font-semibold text-black dark:text-white">
                          Drop the files here!
                        </p>
                      ) : (
                        <>
                          <p className="text-lg font-semibold text-black dark:text-white">
                            Drag &apos;n&apos; drop your files here
                          </p>
                          <p className="mt-1 text-sm text-black/70 dark:text-white/70">
                            or click to select files
                          </p>
                        </>
                      )}
                    </div>
                    <FileText
                      size={24}
                      className="text-black/70 dark:text-white/70"
                    />
                    <p className="text-xs text-black/70 dark:text-white/70">
                      ChatGPT and Claude conversations.json files. Drop both to combine them.
                    </p>
                  </div>
                </div>
              ) : isLoading ? (
                <div className="p-12 bg-white/30 dark:bg-white/10 backdrop-blur-md border border-black/20 dark:border-white/30 rounded-2xl">
                  <div className="flex flex-col items-center space-y-6">
                    <Spinner className="size-12 text-gray-900 dark:text-white" />
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={loadingPhrase}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                      >
                        <ShimmeringText
                          text={loadingPhrases[loadingPhrase]}
                          duration={1.5}
                          className="text-lg font-semibold"
                          startOnView={false}
                        />
                      </motion.div>
                    </AnimatePresence>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      This may take a few moments
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        /* Final State - Results */
        <div className="py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center pt-20 lg:pt-0">
              {/* Title Section - order-1 on mobile (top), col-2 row-1 on desktop */}
              <div className="flex flex-col justify-center space-y-6 order-1 lg:col-start-2 lg:row-start-1 lg:self-end">
                {/* Badge Section */}
                <div className="inline-flex items-center rounded-xl bg-[#74AA9C]/10 dark:bg-[#74AA9C]/10 backdrop-blur-sm border border-[#74AA9C]/30 dark:border-[#74AA9C]/30 overflow-hidden w-fit">
                  <div className="p-2.5 bg-[#74AA9C]/20 dark:bg-[#74AA9C]/20 flex items-center justify-center">
                    <Cards
                      size={20}
                      className="text-[#74AA9C] dark:text-[#74AA9C]"
                      weight="duotone"
                    />
                  </div>
                  <div className="px-3 py-1.5 flex items-center gap-1.5">
                    {processingMode === "normal" ? (
                      <Lightning
                        size={16}
                        className="text-[#74AA9C] dark:text-[#74AA9C]"
                        weight="regular"
                      />
                    ) : (
                      <Invoice
                        size={16}
                        className="text-[#74AA9C] dark:text-[#74AA9C]"
                        weight="regular"
                      />
                    )}
                    <span className="text-xs text-[#74AA9C] dark:text-[#74AA9C] font-medium">
                      {processingMode === "normal"
                        ? "Normal Mode"
                        : "Detailed Mode"}
                    </span>
                  </div>
                </div>

                {/* Title */}
                <h1 className="font-sigmar text-5xl lg:text-7xl text-gray-900 dark:text-white leading-[1.1] tracking-tight">
                  Your AI
                  <br />
                  <span className="text-[#74AA9C]">Wrapped&apos;26</span>
                </h1>
              </div>

              {/* Flip Cards - order-2 on mobile (middle), col-1 spans rows on desktop */}
              <div className="flex flex-col items-center justify-center order-2 lg:col-start-1 lg:row-start-1 lg:row-span-2 mt-12 lg:mt-0">
                <FlipCardStack
                  ref={flipCardStackRef}
                  items={cards
                    .map((cardConfig) => {
                      const CardComponent = cardConfig.component as any;
                      const cardData = cardConfig.getData(analysis!);
                      return {
                        node: <CardComponent {...cardData} />,
                        key: cardConfig.id,
                      };
                    })
                    .reverse()}
                  cardWidth={360}
                  cardHeight={540}
                  itemBaseWidth={400}
                  itemBaseHeight={600}
                  stackOffset={14}
                  stackRotation={1.4}
                  dragThreshold={80}
                  borderRadius={24}
                  shadowIntensity={0.22}
                  maxVisibleCards={7}
                />
                <div className="mt-6 flex flex-nowrap items-center justify-center gap-2 sm:gap-3 overflow-x-auto">
                  <GlassButton
                    className="shrink-0"
                    onClick={() => {
                      setIsAutoplay(false);
                      showPreviousCard();
                    }}
                    disabled={!canNavigate}
                    contentClassName="font-semibold flex items-center gap-2"
                  >
                    <CaretLeft size={20} />
                    Previous
                  </GlassButton>
                  <GlassButton
                    className="shrink-0"
                    onClick={() => setIsAutoplay((prev) => !prev)}
                    disabled={!canNavigate && !isAutoplay}
                    aria-pressed={isAutoplay}
                    contentClassName="font-semibold flex items-center gap-2"
                  >
                    {isAutoplay ? (
                      <>
                        <Pause size={20} />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play size={20} />
                        Autoplay
                      </>
                    )}
                  </GlassButton>
                  <GlassButton
                    className="shrink-0"
                    onClick={() => {
                      setIsAutoplay(false);
                      showNextCard();
                    }}
                    disabled={!canNavigate}
                    contentClassName="font-semibold flex items-center gap-2"
                  >
                    Next
                    <CaretRight size={20} />
                  </GlassButton>
                </div>
              </div>

              {/* Export buttons - order-3 on mobile (bottom), col-2 row-2 on desktop */}
              <div className="order-3 lg:col-start-2 lg:row-start-2 mt-4 lg:mt-0 lg:self-start">
                <div className="inline-grid grid-cols-2 gap-2 auto-rows-auto">
                  {/* Row 1: Export as PNG | Export as Video */}
                  <GlassButton
                    onClick={convertToPng}
                    disabled={isExporting}
                    contentClassName="font-semibold flex items-center gap-2"
                  >
                    {isExporting ? (
                      <>
                        <Spinner className="size-5" />
                        Exporting...
                      </>
                    ) : (
                      <>
                        <FilePng size={20} />
                        Export as PNG
                      </>
                    )}
                  </GlassButton>

                  <GlassButton
                    onClick={handleExportVideo}
                    disabled={isExportingVideo}
                    contentClassName="font-semibold flex items-center gap-2"
                  >
                    {isExportingVideo ? (
                      <div className="flex items-center gap-2">
                        <Spinner className="size-5" />
                        <div className="flex flex-col items-start text-left">
                          <span className="text-xs opacity-80">
                            {videoExportProgress}%
                          </span>
                          <span className="text-xs opacity-60 max-w-[140px] truncate">
                            {videoExportStatus}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <VideoCamera size={20} />
                        Export as Video
                      </>
                    )}
                  </GlassButton>

                  {/* Row 2: View Receipt | Model Evolution */}
                  <Link href="/wrapped/receipt" className="block">
                    <GlassButton contentClassName="font-semibold flex items-center gap-2">
                      <Receipt size={20} />
                      View as Receipt
                    </GlassButton>
                  </Link>

                  <Link href="/wrapped/model-evolution" className="block">
                    <GlassButton contentClassName="font-semibold flex items-center gap-2">
                      <ChartLine size={20} />
                      Model Evolution
                    </GlassButton>
                  </Link>

                  {/* Row 3: Export All | 404 */}
                  <GlassButton
                    onClick={handleExportAll}
                    disabled={isExportingAll}
                    contentClassName="font-semibold flex items-center gap-2"
                  >
                    {isExportingAll ? (
                      <>
                        <Spinner className="size-5" />
                        Exporting All...
                      </>
                    ) : (
                      <>
                        <FileZip size={20} />
                        Export All
                      </>
                    )}
                  </GlassButton>

                  <Link href="/404" className="block">
                    <GlassButton contentClassName="font-semibold flex items-center gap-2">
                      <Ghost size={20} />
                      404
                    </GlassButton>
                  </Link>

                  {/* Row 4: Share | Upload Again */}
                  <GlassButton
                    onClick={handleShare}
                    contentClassName="font-semibold flex items-center gap-2"
                  >
                    {shareStatus === "copied" ? (
                      <>
                        <Check size={20} />
                        Link Copied!
                      </>
                    ) : (
                      <>
                        <ShareNetwork size={20} />
                        Share
                      </>
                    )}
                  </GlassButton>

                  <GlassButton
                    onClick={() => {
                      clearWrappedData();
                      setUploadedFiles([]);
                    }}
                    contentClassName="font-semibold flex items-center gap-2"
                  >
                    <UploadSimple size={20} />
                    Upload Again
                  </GlassButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ProcessingOptionsModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSelect={handleOptionSelect}
      />
    </div>
  );
}
