"use client";

import { useEffect, useState, useCallback, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getCardsForMode } from "@/lib/card-registry";
import {
  FlipCardStack,
  FlipCardStackHandle,
} from "@/components/wrapped/flip-card-stack";
import {
  House,
  CaretLeft,
  CaretRight,
  Play,
  Pause,
  Warning,
  ShareNetwork,
  Sparkle,
} from "@phosphor-icons/react";
import { Spinner } from "@/components/ui/spinner";
import { ShimmeringText } from "@/components/ui/shimmering-text";
import { Metaballs } from "@paper-design/shaders-react";
import { GlassButton } from "@/components/ui/glass-button";
import { decodeShareData, type ShareableData } from "@/lib/share-utils";
import { ScatteredBg } from "@/components/ui/scattered-bg";

function SharedWrappedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sharedData, setSharedData] = useState<ShareableData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAutoplay, setIsAutoplay] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const flipCardStackRef = useRef<FlipCardStackHandle>(null);
  const isAutoplayActiveRef = useRef(false);

  useEffect(() => {
    const encodedData = searchParams.get("d");

    if (!encodedData) {
      setError("No data found in URL. Please check your share link.");
      return;
    }

    try {
      const decoded = decodeShareData(encodedData);
      setSharedData(decoded);
    } catch (err) {
      console.error("Failed to decode share data:", err);
      setError("Invalid share link. The data could not be decoded.");
    }
  }, [searchParams]);

  // Map card IDs to their data from the compact structure
  const getCardData = (cardId: string) => {
    if (!sharedData) return null;
    const c = sharedData.cards;

    switch (cardId) {
      case "wrapped":
        return {};
      case "total-chats":
        return { count: c.tc || 0 };
      case "total-messages":
        return {
          count: c.tm || 0,
          userMessageCount: c.tmu || 0,
          aiResponseCount: c.tma || 0,
        };
      case "voice-message":
        return { count: c.vm || 0, replyCount: c.vmr || 0 };
      case "image-gen":
        return { count: c.ig || 0 };
      case "uploaded-files":
        return {
          totalFiles: c.uf || 0,
          imageCount: c.ufi || 0,
          videoCount: c.ufv || 0,
          pdfCount: c.ufp || 0,
          otherCount: c.ufo || 0,
        };
      case "codeblock":
        return { totalCount: c.cb || 0, topLanguages: c.cbl || [] };
      case "top-model":
        return { modelName: c.tpm || "Unknown" };
      case "most-active-day":
        return {
          date: c.mad || "",
          dayOfWeek: c.madw || "",
          messageCount: c.madc || 0,
        };
      case "daily-average":
        return { averageCount: c.da || 0 };
      case "peak-time":
        return { shift: c.pt || "morning" };
      case "streak-break":
        return { longestStreak: c.ls || 0, longestBreak: c.lb || 0 };
      case "stop":
        return { count: c.st || 0 };
      case "agent-mode":
        return { count: c.am || 0 };
      case "most-retry-model":
        return { modelName: c.mrm || "gpt-4o", requestCount: c.mrc || 0 };
      case "generative-ui-stats":
        return {
          totalTriggers: c.gt || 0,
          productsCount: c.gp || 0,
          stockCount: c.gs || 0,
          mapCount: c.gm || 0,
          weatherCount: c.gw || 0,
        };
      case "ai-correction":
        return { count: c.ac || 0 };
      case "gratitude":
        return { count: c.gr || 0 };
      case "personalized-message":
        return { count: c.pm || 0 };
      case "quote-reply":
        return { count: c.qr || 0 };
      case "gpts-projects":
        return { gptsCount: c.gpc || 0, projectsCount: c.prc || 0 };
      case "canvas-stats":
        return { count: c.cs || 0, editCount: c.cse || 0 };
      case "token-usage":
        return {
          tokenCount: c.tu || 0,
          inputTokens: c.tui || 0,
          outputTokens: c.tuo || 0,
        };
      case "usage-cost":
        return { count: c.uc || 0 };
      default:
        return null;
    }
  };

  // Get cards based on the mode from share data (default to "normal" for backward compatibility)
  // Filter out cards that don't have data
  const mode = sharedData?.mode || "normal";
  const allCards = getCardsForMode(mode);
  const cards = sharedData
    ? allCards.filter((card) => getCardData(card.id) !== null)
    : [];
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
    if (!sharedData) {
      setIsAutoplay(false);
      setCurrentCardIndex(0);
    }
  }, [sharedData]);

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

      // Skip index update in showNextCard since we already updated it
      showNextCard(true);
    }, 4000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isAutoplay, canNavigate, cards.length, showNextCard]);

  useEffect(() => {
    if (!sharedData || cards.length === 0) return;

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
  }, [sharedData, cards.length, showNextCard, showPreviousCard]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f5f5f7] dark:bg-[#191b1a]">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-50 p-6">
        <div className="max-w-7xl mx-auto">
          <button
            onClick={() => router.push("/")}
            className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white transition-colors duration-200 bg-white/20 dark:bg-white/10 backdrop-blur-md border border-white/30 dark:border-white/20 rounded-lg px-4 py-2 hover:bg-white/30 dark:hover:bg-white/20 cursor-pointer"
          >
            <House size={20} />
            <span className="font-medium">Home</span>
          </button>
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

      {/* Content */}
      {error ? (
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="w-full max-w-md p-10 bg-white/50 dark:bg-black/60 backdrop-blur-xl border border-black/10 dark:border-white/10 rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
            <div className="flex flex-col items-center space-y-6">
              <div className="p-4 bg-red-500/10 dark:bg-red-500/20 rounded-full">
                <Warning
                  size={40}
                  className="text-red-600 dark:text-red-400"
                  weight="duotone"
                />
              </div>
              <div className="space-y-2 text-center">
                <h2 className="text-2xl font-semibold text-black dark:text-white">
                  Something went wrong
                </h2>
                <p className="text-sm text-black/60 dark:text-white/60 leading-relaxed">
                  {error}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : !sharedData ? (
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center space-y-6">
            <Spinner className="size-12 text-gray-900 dark:text-white" />
            <ShimmeringText
              text="Loading shared wrapped..."
              duration={1.5}
              className="text-lg font-semibold"
              startOnView={false}
            />
          </div>
        </div>
      ) : (
        <div className="py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center pt-20 lg:pt-0">
              {/* Mobile: Text first, Desktop: Flip Cards first */}
              <div className="flex flex-col items-center justify-center order-2 lg:order-1 lg:pt-2 mt-12 lg:mt-0">
                <FlipCardStack
                  ref={flipCardStackRef}
                  items={cards
                    .map((cardConfig) => {
                      const CardComponent = cardConfig.component as any;
                      const cardData = getCardData(cardConfig.id);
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

              {/* Right Side - Title and Message */}
              <div className="flex flex-col justify-center space-y-8 order-1 lg:order-2 mb-12 lg:mb-0">
                <div className="space-y-6">
                  {/* Badge Section */}
                  <div className="inline-flex items-center rounded-xl bg-[#74AA9C]/10 dark:bg-[#74AA9C]/10 backdrop-blur-sm border border-[#74AA9C]/30 dark:border-[#74AA9C]/30 overflow-hidden">
                    <div className="p-2.5 bg-[#74AA9C]/20 dark:bg-[#74AA9C]/20 flex items-center justify-center">
                      <ShareNetwork
                        size={20}
                        className="text-[#74AA9C] dark:text-[#74AA9C]"
                        weight="duotone"
                      />
                    </div>
                    <div className="px-3 py-1.5 flex items-center gap-1.5">
                      <span className="text-xs text-[#74AA9C] dark:text-[#74AA9C] font-medium">
                        Shared Wrapped
                      </span>
                    </div>
                  </div>

                  {/* Title Section */}
                  <div className="space-y-2">
                    <h1 className="font-sigmar text-5xl lg:text-7xl text-gray-900 dark:text-white leading-[1.1] tracking-tight">
                      Shared ChatGPT
                      <br />
                      <span className="text-[#74AA9C]">Wrapped&apos;25</span>
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-400 mt-4">
                      Someone shared their ChatGPT Wrapped with you!
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <GlassButton
                    onClick={() => router.push("/")}
                    contentClassName="font-semibold flex items-center gap-2"
                  >
                    <Sparkle size={20} />
                    Create Your Own
                  </GlassButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SharedWrappedPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#191b1a]">
          <div className="flex flex-col items-center space-y-6">
            <Spinner className="size-12 text-gray-900 dark:text-white" />
            <ShimmeringText
              text="Loading..."
              duration={1.5}
              className="text-lg font-semibold"
              startOnView={false}
            />
          </div>
        </div>
      }
    >
      <SharedWrappedContent />
    </Suspense>
  );
}
