/* eslint-disable @typescript-eslint/no-explicit-any */
import { TotalChatsCard } from "@/components/cards/total-chats-card";
import { TotalMessagesCard } from "@/components/cards/total-messages-card";
import { VoiceMessageCard } from "@/components/cards/voice-message-card";
import { ImageGenCard } from "@/components/cards/image-gen-card";
import { CodeblockCard } from "@/components/cards/codeblock-card";
import { TopModelCard } from "@/components/cards/top-model-card";
import { MostActiveDayCard } from "@/components/cards/most-active-day-card";
import { PeakTimeCard } from "@/components/cards/peak-time-card";
import { StopCard } from "@/components/cards/stop-card";
import { GptsProjectsCard } from "@/components/cards/gpts-projects-card";
import { TokenUsageCard } from "@/components/cards/token-usage-card";
import { UsageCostCard } from "@/components/cards/usage-cost-card";
import { AgentModeCard } from "@/components/cards/agent-mode-card";
import { StreakBreakCard } from "@/components/cards/streak-break-card";
import { UploadedFilesCard } from "@/components/cards/uploaded-files-card";
import { DailyAverageCard } from "@/components/cards/daily-average-card";
import { AiCorrectionCard } from "@/components/cards/ai-correction-card";
import { GratitudeCard } from "@/components/cards/gratitude-card";
import { GenerativeUIStatsCard } from "@/components/cards/generative-ui-stats-card";
import { MostRetryModelCard } from "@/components/cards/most-retry-model-card";
import { PersonalizedMessageCard } from "@/components/cards/personalized-message-card";
import { QuoteReplyCard } from "@/components/cards/quote-reply-card";
import { CanvasStatsCard } from "@/components/cards/canvas-stats-card";
import { EmDashCard } from "@/components/cards/em-dash-card";
import { ChatGPTDataAnalysis } from "@/lib/data-analysis";
import { calculateCost, getPricing } from "@/lib/pricing";
import { IntroCard } from "@/components/cards/intro-card";

export type ProcessingMode = "normal" | "detailed";

export interface CardConfig {
  id: string;
  component: React.ComponentType<any>;
  mode: ProcessingMode | "both"; // "both" means appears in both modes
  getData: (analysis: ChatGPTDataAnalysis) => any;
  // Document which metrics this card uses (for reference only)
  metricsUsed?: string[];
}

// Helper function to combine code block counts
function combineCodeBlocks(analysis: ChatGPTDataAnalysis): {
  totalCount: number;
  topLanguages: string[];
} {
  const assistantCodeBlocks = analysis.getAssistantGeneratedCodeBlockCount();
  const canvasCodeBlocks = analysis.getCanvasCodeBlockCount();

  // Combine both code block counts
  const combined: Record<string, number> = { ...assistantCodeBlocks };

  // Add canvas code blocks from byLanguage
  Object.entries(canvasCodeBlocks.byLanguage).forEach(([lang, count]) => {
    combined[lang] = (combined[lang] || 0) + count;
  });

  // Calculate total
  const totalCount = Object.values(combined).reduce(
    (sum, count) => sum + count,
    0
  );

  // Get top 3 languages
  const topLanguages = Object.entries(combined)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([lang]) => lang);

  return { totalCount, topLanguages };
}

// Helper function to format day of week
function formatDayOfWeek(dateStr: string): string {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const date = new Date(dateStr);
  return days[date.getDay()];
}

function formatDateForDisplay(dateStr: string): string {
  const months = [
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
  const date = new Date(dateStr);
  const month = months[date.getMonth()];
  const day = String(date.getDate()).padStart(2, "0");
  const year = date.getFullYear();
  return `${month} ${day}, ${year}`;
}

// Helper function to calculate token and cost totals
function calculateTokenAndCostTotals(analysis: ChatGPTDataAnalysis): {
  tokenCount: number;
  inputTokens: number;
  outputTokens: number;
  totalCost: number;
} {
  const monthlyData = analysis.getMonthlyModelWiseTokenUsage();

  let inputTokens = 0;
  let outputTokens = 0;
  let totalInputCost = 0;
  let totalOutputCost = 0;

  Object.values(monthlyData).forEach((monthData) => {
    Object.entries(monthData).forEach(([modelName, usage]) => {
      inputTokens += usage.userTokens;
      outputTokens += usage.assistantTokens;

      const pricing = getPricing(modelName);
      totalInputCost += calculateCost(usage.userTokens, pricing.inputCost);
      totalOutputCost += calculateCost(
        usage.assistantTokens,
        pricing.outputCost
      );
    });
  });

  return {
    tokenCount: inputTokens + outputTokens,
    inputTokens,
    outputTokens,
    totalCost: totalInputCost + totalOutputCost,
  };
}

// Helper function to categorize and count uploaded files by MIME type
function categorizeUploadedFiles(analysis: ChatGPTDataAnalysis): {
  totalFiles: number;
  imageCount: number;
  videoCount: number;
  pdfCount: number;
  otherCount: number;
} {
  const mimeTypeCounts = analysis.getUserAttachmentMimeTypeCount();

  let imageCount = 0;
  let videoCount = 0;
  let pdfCount = 0;
  let otherCount = 0;

  Object.entries(mimeTypeCounts).forEach(([mimeType, count]) => {
    if (mimeType.startsWith("image/")) {
      imageCount += count;
    } else if (mimeType.startsWith("video/")) {
      videoCount += count;
    } else if (mimeType === "application/pdf") {
      pdfCount += count;
    } else {
      otherCount += count;
    }
  });

  const totalFiles = imageCount + videoCount + pdfCount + otherCount;

  return {
    totalFiles,
    imageCount,
    videoCount,
    pdfCount,
    otherCount,
  };
}

// Helper function to categorize content reference types for Generative UI
function categorizeContentReferences(analysis: ChatGPTDataAnalysis): {
  totalTriggers: number;
  productsCount: number;
  stockCount: number;
  mapCount: number;
  weatherCount: number;
} {
  const refTypes = analysis.getContentReferenceTypes();

  // Map content reference types to categories
  const productsCount =
    (refTypes["product_entity"] || 0) + (refTypes["products"] || 0);
  const stockCount = refTypes["stock"] || 0;
  const mapCount = (refTypes["map"] || 0) + (refTypes["businesses_map"] || 0);
  const weatherCount = refTypes["forecast"] || 0;

  const totalTriggers = productsCount + stockCount + mapCount + weatherCount;

  return {
    totalTriggers,
    productsCount,
    stockCount,
    mapCount,
    weatherCount,
  };
}

// Card Registry - Order matters for display
export const CARD_REGISTRY: CardConfig[] = [
  {
    id: "wrapped",
    component: IntroCard,
    mode: "both",
    getData: () => ({}), // No data needed for intro card
  },
  {
    id: "total-chats",
    component: TotalChatsCard,
    mode: "both",
    getData: (analysis) => ({
      count: analysis.getTotalConversations(),
    }),
  },
  {
    id: "total-messages",
    component: TotalMessagesCard,
    mode: "both",
    getData: (analysis) => {
      const roleCount = analysis.getRoleBasedMessageCount();
      return {
        count: analysis.getTotalMessages(),
        userMessageCount: roleCount["user"] || 0,
        aiResponseCount: roleCount["assistant"] || 0,
      };
    },
  },
  {
    id: "voice-message",
    component: VoiceMessageCard,
    mode: "both",
    getData: (analysis) => {
      const voiceCount = analysis.getRoleBasedVoiceMessageCount();
      return {
        count: voiceCount["user"] || 0,
        replyCount: voiceCount["assistant"] || 0,
      };
    },
  },
  {
    id: "daily-average",
    component: DailyAverageCard,
    mode: "both",
    getData: (analysis) => ({
      averageCount: analysis.getAverageDailyMessageCount(),
    }),
  },
  {
    id: "peak-time",
    component: PeakTimeCard,
    mode: "both",
    getData: (analysis) => {
      const { shifts } = analysis.getShiftWiseMessageCount();

      // Compare only the main shifts (exclude unspecified)
      const shiftComparison = {
        morning: shifts.morning || 0,
        afternoon: shifts.afternoon || 0,
        evening: shifts.evening || 0,
        night: shifts.night || 0,
      };

      // Find the shift with the highest count
      const peakShift = Object.entries(shiftComparison).sort(
        (a, b) => b[1] - a[1]
      )[0][0] as "morning" | "afternoon" | "evening" | "night";

      return {
        shift: peakShift,
      };
    },
  },
  {
    id: "most-active-day",
    component: MostActiveDayCard,
    mode: "both",
    getData: (analysis) => {
      const dayData = analysis.getMostChattyDay();
      return {
        date: formatDateForDisplay(dayData.date),
        dayOfWeek: formatDayOfWeek(dayData.date),
        messageCount: dayData.count,
      };
    },
  },
  {
    id: "streak-break",
    component: StreakBreakCard,
    mode: "detailed",
    getData: (analysis) => ({
      longestStreak: analysis.getLongestStreak(),
      longestBreak: analysis.getLongestBreak(),
    }),
  },
  {
    id: "image-gen",
    component: ImageGenCard,
    mode: "both",
    getData: (analysis) => ({
      count:
        analysis.getDALLEImageCount() +
        analysis.getDALLEImageCountWithoutGizmo() +
        analysis.getPictureV2ImageCount(),
    }),
  },
  {
    id: "codeblock",
    component: CodeblockCard,
    mode: "both",
    getData: (analysis) => combineCodeBlocks(analysis),
  },
  {
    id: "canvas-stats",
    component: CanvasStatsCard,
    mode: "both",
    getData: (analysis) => {
      const toolNameCount = analysis.getToolNameCount();
      const createCount = toolNameCount["canmore.create_textdoc"] || 0;
      const updateCount = toolNameCount["canmore.update_textdoc"] || 0;
      const commentCount = toolNameCount["canmore.comment_textdoc"] || 0;

      return {
        count: createCount,
        editCount: updateCount + commentCount,
      };
    },
  },
  {
    id: "gpts-projects",
    component: GptsProjectsCard,
    mode: "both",
    getData: (analysis) => ({
      gptsCount: analysis.getTotalGPTsConversations(),
      projectsCount: analysis.getTotalUniqueProjects(),
    }),
  },
  {
    id: "uploaded-files",
    component: UploadedFilesCard,
    mode: "detailed",
    getData: (analysis) => categorizeUploadedFiles(analysis),
  },
  {
    id: "top-model",
    component: TopModelCard,
    mode: "both",
    getData: (analysis) => {
      const modelCounts = analysis.getModelWiseMessageCount();
      const topModel = Object.entries(modelCounts).sort(
        (a, b) => b[1] - a[1]
      )[0];

      return {
        modelName: topModel ? topModel[0] : "Unknown",
      };
    },
  },
  {
    id: "most-retry-model",
    component: MostRetryModelCard,
    mode: "detailed",
    getData: (analysis) => {
      const requestedModels = analysis.getRequestedModelCount();
      const topModel = Object.entries(requestedModels).sort(
        (a, b) => b[1] - a[1]
      )[0];

      return {
        modelName: topModel ? topModel[0] : "gpt-4o",
        requestCount: topModel ? topModel[1] : 0,
      };
    },
  },
  {
    id: "agent-mode",
    component: AgentModeCard,
    mode: "detailed",
    getData: (analysis) => {
      const systemHints = analysis.getUserSystemHintsCount();
      return {
        count: systemHints["agent"] || 0,
      };
    },
  },
  {
    id: "personalized-message",
    component: PersonalizedMessageCard,
    mode: "detailed",
    getData: (analysis) => ({
      count: analysis.getCustomInstructionMessageCount(),
    }),
  },
  {
    id: "generative-ui-stats",
    component: GenerativeUIStatsCard,
    mode: "detailed",
    getData: (analysis) => categorizeContentReferences(analysis),
  },
  {
    id: "gratitude",
    component: GratitudeCard,
    mode: "detailed",
    getData: (analysis) => ({
      count: analysis.getUserGratitudeCount(),
    }),
  },
  {
    id: "ai-correction",
    component: AiCorrectionCard,
    mode: "detailed",
    getData: (analysis) => ({
      count: analysis.getAICorrectionCount(),
    }),
  },
  {
    id: "quote-reply",
    component: QuoteReplyCard,
    mode: "both",
    getData: (analysis) => ({
      count: analysis.getUserTargetedReplyCount(),
    }),
  },
  {
    id: "em-dash",
    component: EmDashCard,
    mode: "both",
    getData: (analysis) => ({
      count: analysis.getEmDashCount(),
    }),
  },
  {
    id: "token-usage",
    component: TokenUsageCard,
    mode: "detailed",
    getData: (analysis) => {
      const { tokenCount, inputTokens, outputTokens } =
        calculateTokenAndCostTotals(analysis);
      return { tokenCount, inputTokens, outputTokens };
    },
  },
  {
    id: "usage-cost",
    component: UsageCostCard,
    mode: "detailed",
    getData: (analysis) => {
      const { totalCost } = calculateTokenAndCostTotals(analysis);

      // Add image generation costs (~$0.17 per image)
      const imageCount =
        analysis.getDALLEImageCount() +
        analysis.getDALLEImageCountWithoutGizmo() +
        analysis.getPictureV2ImageCount();
      const imageCost = imageCount * 0.17;

      return {
        count: Math.round(totalCost + imageCost),
      };
    },
  },
  {
    id: "stop",
    component: StopCard,
    mode: "both",
    getData: (analysis) => {
      const finishDetails = analysis.getFinishDetailsTypeCount();
      return {
        count: finishDetails["interrupted"] || 0,
      };
    },
  },
];

// Helper function to get cards for a specific mode
export function getCardsForMode(mode: ProcessingMode): CardConfig[] {
  if (mode === "normal") {
    return CARD_REGISTRY.filter(
      (card) => card.mode === "normal" || card.mode === "both"
    );
  }
  // For detailed mode: show all cards in their original registry order (maintains mixed order)
  return CARD_REGISTRY.filter(
    (card) => card.mode === "detailed" || card.mode === "both"
  );
}
