"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CaretLeft,
  CaretRight,
  Play,
  Pause,
  House,
  ArrowCounterClockwise,
} from "@phosphor-icons/react";
import { useWrappedDataContext } from "@/contexts/wrapped-data-context";
import { useWrappedData } from "@/hooks/use-wrapped-data";
import { formatModelName, getModelColor } from "@/lib/utils";
import { ChatGPTDataAnalysis } from "@/lib/data-analysis";
import { Spinner } from "@/components/ui/spinner";
import { ScatteredBg } from "@/components/ui/scattered-bg";
import { GlassButton } from "@/components/ui/glass-button";

// Helper function to get week start date (Monday)
function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

// Calculate weekly model usage from analysis data
function calculateWeeklyModelUsage(analysis: ChatGPTDataAnalysis | null) {
  if (!analysis) return [];

  const weeklyUsage = analysis.getWeeklyModelUsage();
  if (weeklyUsage.length === 0) return [];

  const timelineData: Array<{
    date: Date;
    weekKey: string;
    rankings: Array<{
      model: string;
      rank: number;
      score: number;
      modelSlug: string;
    }>;
  }> = [];

  // Find max count across all weeks for normalization
  let maxCount = 0;
  weeklyUsage.forEach((weekData) => {
    const counts = Object.values(weekData.modelUsage);
    if (counts.length > 0) {
      const weekMax = Math.max(...counts, 0);
      maxCount = Math.max(maxCount, weekMax);
    }
  });

  if (maxCount === 0) return [];

  weeklyUsage.forEach((weekData) => {
    const { weekKey, date, modelUsage } = weekData;
    if (Object.keys(modelUsage).length === 0) return;

    const rankings = Object.entries(modelUsage)
      .filter(([modelSlug]) => modelSlug)
      .map(([modelSlug, count]) => {
        const normalizedScore = maxCount > 0 ? (count / maxCount) * 100 : 0;
        return {
          model: formatModelName(modelSlug),
          modelSlug,
          rank: 0,
          score: normalizedScore,
        };
      })
      .sort((a, b) => b.score - a.score);

    rankings.forEach((item, idx) => {
      item.rank = idx + 1;
    });

    timelineData.push({
      date,
      weekKey,
      rankings: rankings.map(({ model, rank, score, modelSlug }) => ({
        model,
        rank,
        score,
        modelSlug,
      })),
    });
  });

  return timelineData;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getWeekLabel(date: Date) {
  const weekStart = getWeekStart(date);
  return `Week of ${MONTHS[weekStart.getMonth()]} ${weekStart.getDate()}`;
}

function getMonthLabel(date: Date) {
  return MONTHS[date.getMonth()];
}

export default function ModelEvolutionPage() {
  const router = useRouter();
  const {
    fileContent,
    processingMode,
    analysis: persistedAnalysis,
    persistAnalysisResult,
  } = useWrappedDataContext();
  const { isLoading, error, analysis } = useWrappedData(
    fileContent,
    processingMode || "normal",
    {
      existingAnalysis: persistedAnalysis,
      onAnalysisReady: persistAnalysisResult,
    }
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [maxRenderedIndex, setMaxRenderedIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [hoveredModels, setHoveredModels] = useState<string[]>([]);
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [hoveredPoint, setHoveredPoint] = useState<{
    x: number;
    y: number;
    model: string;
  } | null>(null);
  const [visibleWidth, setVisibleWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1400
  );
  const [isScrolling, setIsScrolling] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>(null);

  // Redirect if no data in context
  useEffect(() => {
    if (!fileContent && !persistedAnalysis && !isLoading) {
      router.replace("/wrapped");
    }
  }, [fileContent, persistedAnalysis, isLoading, router]);

  if (!isLoading && !fileContent && !persistedAnalysis) {
    return null; // Prevent rendering during redirect
  }

  // Optimized resize handler with debouncing
  useEffect(() => {
    let resizeTimeout: NodeJS.Timeout;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        setVisibleWidth(window.innerWidth);
      }, 100);
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimeout);
    };
  }, []);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#191b1a]">
        <div className="flex flex-col items-center space-y-4">
          <Spinner className="size-12 text-gray-900 dark:text-white" />
          <p className="text-gray-600 dark:text-gray-400">
            Loading model evolution...
          </p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#191b1a] p-4">
        <div className="text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <Link href="/wrapped">
            <GlassButton contentClassName="px-6 py-3 font-semibold">
              Go Back
            </GlassButton>
          </Link>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  // Memoize timeline data calculation
  const timelineData = useMemo(
    () => calculateWeeklyModelUsage(analysis),
    [analysis]
  );

  // Chart layout constants
  const DOT_GAP = 80; // Fixed gap between weeks
  const CHART_HEIGHT = 400;
  const VERTICAL_PADDING = 30;

  // Calculate dimensions
  const totalWidth =
    timelineData.length > 1
      ? (timelineData.length - 1) * DOT_GAP
      : visibleWidth;

  // Memoize getScoreY function
  const getScoreY = useCallback((score: number) => {
    const usableHeight = CHART_HEIGHT - VERTICAL_PADDING * 2;
    return VERTICAL_PADDING + ((100 - score) / 100) * usableHeight;
  }, []);

  // Auto-play functionality
  useEffect(() => {
    if (!isPlaying || timelineData.length === 0) return;

    const ANIMATION_INTERVAL = 100; // ms between frames

    const interval = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= timelineData.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, ANIMATION_INTERVAL);

    return () => clearInterval(interval);
  }, [isPlaying, timelineData.length]);

  // Optimized scroll handler
  const handleScroll = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.sign(e.deltaX || e.deltaY);

      setCurrentIndex((prev) => {
        const maxIndex = timelineData.length - 1;
        return Math.max(0, Math.min(maxIndex, prev + delta));
      });

      const SCROLL_DEBOUNCE = 150; // ms to wait before hiding tooltip

      setIsScrolling(true);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      scrollTimeoutRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, SCROLL_DEBOUNCE);
    },
    [timelineData.length]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener("wheel", handleScroll, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [handleScroll]);

  useEffect(() => {
    if (currentIndex > maxRenderedIndex) {
      setMaxRenderedIndex(currentIndex);
    }
  }, [currentIndex, maxRenderedIndex]);

  // Calculate translation
  const translateX = useMemo(() => {
    const currentX =
      timelineData.length > 1
        ? (currentIndex / (timelineData.length - 1)) *
          (totalWidth || visibleWidth)
        : visibleWidth / 2;
    return visibleWidth / 2 - currentX;
  }, [currentIndex, timelineData.length, totalWidth, visibleWidth]);

  // Get current week data
  const currentData = timelineData[currentIndex];
  const topModel = currentData?.rankings[0]?.model || "";

  // Memoize all unique models and color mapping
  const { allModels, modelColorMap } = useMemo(() => {
    const models = new Set<string>();
    const modelSlugMap: Record<string, string> = {};

    timelineData.forEach((item) => {
      item.rankings.forEach((r) => {
        models.add(r.model);
        if (r.modelSlug) {
          modelSlugMap[r.model] = r.modelSlug;
        }
      });
    });

    const colorMap: Record<string, string> = {};
    models.forEach((modelName) => {
      const modelSlug = modelSlugMap[modelName] || "unknown";
      colorMap[modelName] = getModelColor(modelSlug);
    });

    return { allModels: models, modelColorMap: colorMap };
  }, [timelineData]);

  // Memoize interpolated points
  const interpolatedPoints = useMemo(() => {
    if (!timelineData.length) return [];

    const INTERPOLATION_DENSITY = 11; // pixels between interpolated dots
    const points: Array<{
      x: number;
      y: number;
      model: string;
      originalIndex: number;
    }> = [];

    Array.from(allModels).forEach((model) => {
      for (let i = 0; i < timelineData.length - 1; i++) {
        const currentData = timelineData[i].rankings.find(
          (r) => r.model === model
        );
        const nextData = timelineData[i + 1].rankings.find(
          (r) => r.model === model
        );

        const startX =
          (i / (timelineData.length - 1)) * (totalWidth || visibleWidth);
        const endX =
          ((i + 1) / (timelineData.length - 1)) * (totalWidth || visibleWidth);

        if (currentData && nextData) {
          const startY = getScoreY(currentData.score);
          const endY = getScoreY(nextData.score);

          const dist = Math.sqrt(
            Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2)
          );
          const steps = Math.max(1, Math.floor(dist / INTERPOLATION_DENSITY));

          for (let s = 0; s < steps; s++) {
            const t = s / steps;
            points.push({
              x: startX + (endX - startX) * t,
              y: startY + (endY - startY) * t,
              model,
              originalIndex: i + t,
            });
          }
        } else if (currentData) {
          points.push({
            x: startX,
            y: getScoreY(currentData.score),
            model,
            originalIndex: i,
          });
        }
      }

      // Add the last point
      const lastIdx = timelineData.length - 1;
      const lastData = timelineData[lastIdx].rankings.find(
        (r) => r.model === model
      );
      if (lastData) {
        const x =
          (lastIdx / (timelineData.length - 1)) * (totalWidth || visibleWidth);
        points.push({
          x,
          y: getScoreY(lastData.score),
          model,
          originalIndex: lastIdx,
        });
      }
    });
    return points;
  }, [timelineData, allModels, totalWidth, visibleWidth, getScoreY]);

  // Memoize visible points - this prevents filtering on every render
  const visiblePoints = useMemo(() => {
    const VIEWPORT_BUFFER = 100; // Extra pixels to render outside viewport

    return interpolatedPoints.filter((point) => {
      if (point.originalIndex > maxRenderedIndex) return false;
      const xOnScreen = point.x + translateX;
      return (
        xOnScreen > -VIEWPORT_BUFFER &&
        xOnScreen < visibleWidth + VIEWPORT_BUFFER
      );
    });
  }, [interpolatedPoints, maxRenderedIndex, translateX, visibleWidth]);

  // Memoize month markers
  const monthMarkers = useMemo(() => {
    const markers: Array<{ index: number; label: string; isFirst: boolean }> =
      [];
    let lastMonth = -1;

    timelineData.forEach((item, index) => {
      const month = item.date.getMonth();
      if (month !== lastMonth) {
        markers.push({
          index,
          label: getMonthLabel(item.date),
          isFirst: index === 0,
        });
        lastMonth = month;
      }
    });

    return markers;
  }, [timelineData]);

  // Memoize tooltip items with collision resolution
  const tooltipItems = useMemo(() => {
    if (!currentData) return [];

    const LABEL_HEIGHT = 32; // Height of tooltip + gap
    const items = currentData.rankings.slice(0, 3);

    const positioned = items
      .map((item) => ({
        ...item,
        y: getScoreY(item.score),
      }))
      .sort((a, b) => a.y - b.y);

    // Resolve collisions
    let iterations = 0;
    const maxIterations = 10;
    let hasOverlap = true;

    while (hasOverlap && iterations < maxIterations) {
      hasOverlap = false;
      for (let i = 0; i < positioned.length - 1; i++) {
        const current = positioned[i];
        const next = positioned[i + 1];
        const gap = next.y - current.y;

        if (gap < LABEL_HEIGHT) {
          hasOverlap = true;
          const overlap = LABEL_HEIGHT - gap;
          current.y -= overlap / 2;
          next.y += overlap / 2;
        }
      }
      iterations++;
    }

    return positioned;
  }, [currentData, getScoreY]);

  // Memoize sorted legend models
  const sortedLegendModels = useMemo(() => {
    return Array.from(allModels).sort((a, b) => {
      const freqA = timelineData.reduce(
        (sum, data) => sum + (data.rankings.some((r) => r.model === a) ? 1 : 0),
        0
      );
      const freqB = timelineData.reduce(
        (sum, data) => sum + (data.rankings.some((r) => r.model === b) ? 1 : 0),
        0
      );
      return freqB - freqA;
    });
  }, [allModels, timelineData]);

  // Memoized event handlers to prevent recreation
  const handlePrevious = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex((prev) => Math.min(timelineData.length - 1, prev + 1));
  }, [timelineData.length]);

  const handlePlayPause = useCallback(() => {
    if (currentIndex >= timelineData.length - 1) {
      setCurrentIndex(0);
      setIsPlaying(false);
    } else {
      setIsPlaying(!isPlaying);
    }
  }, [currentIndex, timelineData.length, isPlaying]);

  const handlePointHoverEnter = useCallback(
    (point: { x: number; y: number; model: string }) => {
      if (!isPlaying && !isScrolling) {
        setHoveredPoint(point);
      }
    },
    [isPlaying, isScrolling]
  );

  const handlePointHoverLeave = useCallback(() => {
    setHoveredPoint(null);
  }, []);

  const handleModelClick = useCallback(
    (model: string) => {
      const isSelected = selectedModels.includes(model);

      setSelectedModels((prev) =>
        isSelected ? prev.filter((m) => m !== model) : [...prev, model]
      );

      if (!isSelected) {
        const firstIndex = timelineData.findIndex((data) =>
          data.rankings.some((r) => r.model === model)
        );
        if (firstIndex !== -1) {
          setCurrentIndex(firstIndex);
          setIsPlaying(false);
        }
      }
    },
    [selectedModels, timelineData]
  );

  if (timelineData.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#191b1a]">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            No model usage data available
          </p>
          <p className="text-gray-500 dark:text-gray-500 text-sm">
            Make sure your data contains messages with model information
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-[#e5e5e5] dark:bg-[#191b1a] flex flex-col justify-center py-12">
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

      {/* Week & Top Model Info */}
      <div className="flex flex-col items-center mb-6 z-30">
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-1">
          {getWeekLabel(currentData?.date || new Date())}
        </p>
        {topModel && (
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: modelColorMap[topModel] || "#60a5fa" }}
            />
            <span className="text-gray-900 dark:text-white text-sm font-medium">
              {topModel}
            </span>
          </div>
        )}
      </div>

      {/* Chart Container */}
      <div
        ref={containerRef}
        className="relative w-full"
        style={{ height: CHART_HEIGHT + 60 }}
      >
        {/* Vertical Center Line */}
        <div
          className="absolute top-0 w-px bg-gray-400/50 dark:bg-white/40 z-20"
          style={{ left: "50%", height: CHART_HEIGHT }}
        />

        {/* Chart Area */}
        <div
          ref={chartRef}
          className="absolute top-0 transition-transform duration-75 ease-out"
          style={{
            width: Math.max(totalWidth, visibleWidth),
            height: CHART_HEIGHT + 40,
            transform: `translateX(${translateX}px)`,
          }}
        >
          {/* Vertical Grid Lines */}
          {monthMarkers.map((marker) => {
            const x =
              timelineData.length > 1
                ? (marker.index / (timelineData.length - 1)) *
                  (totalWidth || visibleWidth)
                : visibleWidth / 2;
            return (
              <div
                key={`grid-${marker.index}`}
                className="absolute top-0 bg-gray-300/50 dark:bg-white/10"
                style={{
                  left: x,
                  height: CHART_HEIGHT,
                  width: 1,
                }}
              />
            );
          })}

          {/* Month Labels */}
          {monthMarkers.map((marker) => {
            const x =
              timelineData.length > 1
                ? (marker.index / (timelineData.length - 1)) *
                  (totalWidth || visibleWidth)
                : visibleWidth / 2;
            return (
              <div
                key={`month-${marker.index}`}
                className="absolute text-gray-400 dark:text-gray-500 text-xs"
                style={{
                  left: x,
                  top: CHART_HEIGHT + 12,
                }}
              >
                {marker.label}
              </div>
            );
          })}

          {/* Render visible points only */}
          {visiblePoints.map((point, idx) => {
            const DOT_SIZE = 5;
            const HIT_AREA = 24; // Larger hit area for easier interaction

            const isModelHovered = hoveredModels.includes(point.model);
            const isModelSelected = selectedModels.includes(point.model);
            const hasSelection = selectedModels.length > 0;
            const hasHover = hoveredModels.length > 0;

            const isHighlighted = hasSelection
              ? isModelSelected || isModelHovered
              : isModelHovered || !hasHover;

            const isHoveredPoint =
              !isPlaying &&
              !isScrolling &&
              hoveredPoint?.x === point.x &&
              hoveredPoint?.y === point.y &&
              hoveredPoint?.model === point.model;

            return (
              <div
                key={`${point.model}-${idx}`}
                className={`absolute flex items-center justify-center cursor-pointer group ${
                  isPlaying || isScrolling ? "pointer-events-none" : ""
                }`}
                style={{
                  left: point.x - HIT_AREA / 2,
                  top: point.y - HIT_AREA / 2,
                  width: HIT_AREA,
                  height: HIT_AREA,
                  zIndex: isHoveredPoint || isHighlighted ? 10 : 1,
                }}
                onMouseEnter={() => handlePointHoverEnter(point)}
                onMouseLeave={handlePointHoverLeave}
              >
                <div
                  className="rounded-full transition-all duration-200"
                  style={{
                    width: DOT_SIZE,
                    height: DOT_SIZE,
                    backgroundColor: modelColorMap[point.model] || "#60a5fa",
                    opacity: isHighlighted ? 1 : 0.15,
                    transform:
                      isModelHovered || isHoveredPoint
                        ? "scale(1.5)"
                        : "scale(1)",
                  }}
                />
              </div>
            );
          })}

          {/* Point Tooltip */}
          {!isPlaying && !isScrolling && hoveredPoint && (
            <div
              className="absolute z-50 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-white/70 dark:bg-white/15 text-gray-900 dark:text-white backdrop-blur-md border border-white/40 dark:border-white/20 shadow-xl pointer-events-none transform -translate-x-1/2 -translate-y-full"
              style={{
                left: hoveredPoint.x,
                top: hoveredPoint.y - 12,
              }}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    modelColorMap[hoveredPoint.model] || "#60a5fa",
                }}
              />
              <span>{hoveredPoint.model}</span>
            </div>
          )}
        </div>

        {/* Tooltip */}
        {tooltipItems.map((item) => (
          <div
            key={item.model}
            className="absolute z-30 flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ease-out bg-white/60 dark:bg-white/10 text-gray-900 dark:text-white backdrop-blur-md border border-white/30 dark:border-white/20 pointer-events-auto"
            style={{
              left: "50%",
              top: item.y,
              transform: "translate(12px, -50%)",
            }}
          >
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{
                backgroundColor: modelColorMap[item.model] || "#60a5fa",
              }}
            />
            <span>{item.model}</span>
          </div>
        ))}
      </div>

      {/* Controls & Model Legend */}
      <div className="flex flex-col md:flex-row items-center md:items-end justify-between gap-6 px-4 md:px-8 pb-6 md:pb-8 mt-auto z-30 w-full pointer-events-none">
        {/* Controls */}
        <div className="flex items-center gap-4 shrink-0 pointer-events-auto">
          <GlassButton
            onClick={handlePrevious}
            size="icon"
            className="shrink-0 scale-100"
            aria-label="Previous week"
          >
            <CaretLeft size={18} weight="bold" />
          </GlassButton>
          <GlassButton
            onClick={handlePlayPause}
            size="icon"
            className="shrink-0 scale-100"
            aria-label={isPlaying ? "Pause animation" : "Play animation"}
          >
            {currentIndex >= timelineData.length - 1 ? (
              <ArrowCounterClockwise size={18} weight="bold" />
            ) : isPlaying ? (
              <Pause size={18} weight="fill" />
            ) : (
              <Play size={18} weight="fill" className="-translate-x-[1px]" />
            )}
          </GlassButton>
          <GlassButton
            onClick={handleNext}
            size="icon"
            className="shrink-0 scale-100"
            aria-label="Next week"
          >
            <CaretRight size={18} weight="bold" />
          </GlassButton>
          <div className="h-10 flex items-center px-4 bg-white/20 dark:bg-white/5 rounded-xl backdrop-blur-md border border-white/30 dark:border-white/10 shrink-0 shadow-sm">
            <span className="text-gray-500 dark:text-gray-400 text-xs font-semibold">
              Play or Scroll →
            </span>
          </div>
        </div>

        {/* Model Legend */}
        <div className="flex flex-wrap gap-2 justify-center md:justify-end w-full md:max-w-[70%] pointer-events-auto">
          {sortedLegendModels.map((model) => {
            const isSelected = selectedModels.includes(model);
            return (
              <button
                key={model}
                onClick={() => handleModelClick(model)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 backdrop-blur-md border cursor-pointer ${
                  isSelected
                    ? "bg-white/80 dark:bg-white/20 text-gray-900 dark:text-white border-white/40 dark:border-white/30 shadow-lg"
                    : "bg-white/40 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-white/20 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/15"
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full transition-all duration-200"
                  style={{ backgroundColor: modelColorMap[model] || "#60a5fa" }}
                />
                <span>{model}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
