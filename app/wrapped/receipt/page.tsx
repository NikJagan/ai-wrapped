"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useWrappedDataContext } from "@/contexts/wrapped-data-context";
import { useWrappedData } from "@/hooks/use-wrapped-data";
import ChatGPTReceipt from "@/components/wrapped/chatgpt-receipt";
import { Spinner } from "@/components/ui/spinner";
import {
  House,
  ArrowLeft,
  FilePng,
  Sparkle,
  Receipt,
  ChartLine,
} from "@phosphor-icons/react";
import { formatModelName } from "@/lib/utils";
import { GlassButton } from "@/components/ui/glass-button";
import { useToPng } from "@hugocxl/react-to-image";
import { ScatteredBg } from "@/components/ui/scattered-bg";

// Helper function to calculate token and cost totals
function calculateReceiptTokenTotals(analysis: any): {
  tokens: { input: number; output: number; total: number };
  cost: { input: string; output: string; total: string };
} {
  const monthlyData = analysis.getMonthlyModelWiseTokenUsage();

  let inputTokens = 0;
  let outputTokens = 0;
  let totalInputCost = 0;
  let totalOutputCost = 0;

  const { getPricing, calculateCost } = require("@/lib/pricing");

  Object.values(monthlyData).forEach((monthData: any) => {
    Object.entries(monthData).forEach(([modelName, usage]: [string, any]) => {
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
    tokens: {
      input: inputTokens,
      output: outputTokens,
      total: inputTokens + outputTokens,
    },
    cost: {
      input: `$${totalInputCost.toFixed(3)}`,
      output: `$${totalOutputCost.toFixed(3)}`,
      total: `$${(totalInputCost + totalOutputCost).toFixed(3)}`,
    },
  };
}

export default function ReceiptPage() {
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

  const [{ isLoading: isExporting, error: exportError }, convertToPng] =
    useToPng<HTMLDivElement>({
      selector: "#receipt-to-export",
      onSuccess: (data) => {
        const link = document.createElement("a");
        link.download = "chatgpt-receipt.png";
        link.href = data;
        link.click();
      },
      onError: (error) => {
        console.error("Error exporting receipt to PNG:", error);
      },
    });

  // Generate stable random receipt data using useMemo
  // These values will only be generated once and remain stable across re-renders
  // Must be called before any conditional returns to maintain hook order
  const receiptRandomData = useMemo(() => {
    const orderNumber = Math.floor(Math.random() * 999999) + 1;
    const cardNumber = `**** **** **** ${
      Math.floor(Math.random() * 9000) + 1000
    }`;
    const authCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const cardTypes = ["VISA", "MASTERCARD", "AMEX"];
    const cardType = cardTypes[Math.floor(Math.random() * cardTypes.length)];
    const couponCode = `GPT${Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase()}`;
    const serverNames = [
      "sam altman",
      "Greg Brockman",
      "gabriel",
      "Aidan McLaughlin",
      "Mark Chen",
      "Tibor Blaho",
      "TestingCatalog",
      "LEGIT",
    ];
    const serverName =
      serverNames[Math.floor(Math.random() * serverNames.length)];
    const currentTime = new Date().toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

    return {
      orderNumber,
      cardNumber,
      authCode,
      cardType,
      couponCode,
      serverName,
      currentTime,
    };
  }, [analysis]);

  // Redirect if no data in context
  useEffect(() => {
    if (!fileContent && !persistedAnalysis && !isLoading) {
      router.push("/wrapped");
    }
  }, [fileContent, persistedAnalysis, isLoading, router]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#191b1a]">
        <div className="flex flex-col items-center space-y-4">
          <Spinner className="size-12 text-gray-900 dark:text-white" />
          <p className="text-gray-600 dark:text-gray-400">Loading receipt...</p>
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
            <button className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-3 rounded-lg hover:opacity-90 transition-opacity">
              Go Back
            </button>
          </Link>
        </div>
      </div>
    );
  }

  // If no analysis data, redirect (this shouldn't happen due to the useEffect, but just in case)
  if (!analysis) {
    return null;
  }

  // Prepare data for the receipt
  const roleCount = analysis.getRoleBasedMessageCount();
  const voiceCount = analysis.getRoleBasedVoiceMessageCount();
  const mostChattyDay = analysis.getMostChattyDay();
  const totalImagesGenerated =
    analysis.getDALLEImageCount() +
    analysis.getDALLEImageCountWithoutGizmo() +
    analysis.getPictureV2ImageCount();

  // Get top 5 models
  const modelCounts = analysis.getModelWiseMessageCount();
  const topModels = Object.entries(modelCounts)
    .sort((a: any, b: any) => b[1] - a[1])
    .slice(0, 5)
    .map(([model]) => formatModelName(model));

  const finishDetails = analysis.getFinishDetailsTypeCount();
  const interruptedCount = finishDetails["interrupted"] || 0;

  // Get file upload stats
  const mimeTypeCounts = analysis.getUserAttachmentMimeTypeCount();
  let uploadedImageCount = 0;
  let videoCount = 0;
  let pdfCount = 0;
  let otherCount = 0;

  Object.entries(mimeTypeCounts).forEach(([mimeType, count]) => {
    if (mimeType.startsWith("image/")) {
      uploadedImageCount += count;
    } else if (mimeType.startsWith("video/")) {
      videoCount += count;
    } else if (mimeType === "application/pdf") {
      pdfCount += count;
    } else {
      otherCount += count;
    }
  });

  const filesUploaded = {
    totalFiles: uploadedImageCount + videoCount + pdfCount + otherCount,
    imageCount: uploadedImageCount,
    videoCount,
    pdfCount,
    otherCount,
  };

  // Get canvas stats
  const toolNameCount = analysis.getToolNameCount();
  const createCount = toolNameCount["canmore.create_textdoc"] || 0;
  const updateCount = toolNameCount["canmore.update_textdoc"] || 0;
  const commentCount = toolNameCount["canmore.comment_textdoc"] || 0;

  const canvasStats = {
    generated: createCount,
    edited: updateCount + commentCount,
  };

  // Calculate totals
  const totals = calculateReceiptTokenTotals(analysis);

  // Calculate total cost including images
  const imageCost = totalImagesGenerated * 0.17;
  const totalCostNumber =
    parseFloat(totals.cost.total.replace("$", "")) + imageCost;

  // Calculate daily average
  const dailyAverage = analysis.getAverageDailyMessageCount();

  const receiptProps = {
    totalConversations: analysis.getTotalConversations(),
    totalMessages: analysis.getTotalMessages(),
    roleBasedMessageCount: roleCount,
    mostChattyDay,
    voiceMessages: analysis.getTotalVoiceMessages(),
    roleBasedVoiceMessageCount: voiceCount,
    totalImagesGenerated,
    topModels,
    mostActiveDay: mostChattyDay.date,
    messagesOnMostActiveDay: mostChattyDay.count,
    serverInfo: {
      server: receiptRandomData.serverName,
      time: receiptRandomData.currentTime,
    },
    couponCode: receiptRandomData.couponCode,
    paymentInfo: {
      cardNumber: receiptRandomData.cardNumber,
      authCode: receiptRandomData.authCode,
      cardType: receiptRandomData.cardType,
      amount: `$${totalCostNumber.toFixed(3)}`,
    },
    tokenUsageData: {
      totalTokens: totals.tokens,
      totalCost: totals.cost,
    },
    totals,
    interruptedCount,
    showTokenUsage: processingMode === "detailed",
    orderNumber: receiptRandomData.orderNumber,
    longestStreak: analysis.getLongestStreak(),
    longestBreak: analysis.getLongestBreak(),
    assistantGeneratedCodeBlockCount:
      analysis.getAssistantGeneratedCodeBlockCount(),
    filesUploaded,
    canvasStats,
    dailyAverage,
  };

  return (
    <div className="relative min-h-screen bg-[#f5f5f7] dark:bg-[#191b1a]">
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

      {/* Main Content */}
      <div className="py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-20 items-start">
            {/* Left Side - Receipt (Mobile: order-2, Desktop: order-1) */}
            <div className="flex flex-col items-center justify-start order-2 lg:order-1">
              <div id="receipt-to-export">
                <ChatGPTReceipt {...receiptProps} />
              </div>
            </div>

            {/* Right Side - Text Content (Mobile: order-1, Desktop: order-2) */}
            <div className="flex flex-col justify-start space-y-8 order-1 lg:order-2 mb-12 lg:mb-0 lg:sticky lg:top-24">
              {/* Header Section */}
              <div className="space-y-6">
                <div className="inline-flex items-center rounded-xl bg-[#74AA9C]/10 dark:bg-[#74AA9C]/10 backdrop-blur-sm border border-[#74AA9C]/30 dark:border-[#74AA9C]/30 overflow-hidden">
                  <div className="p-2.5 bg-[#74AA9C]/20 dark:bg-[#74AA9C]/20 flex items-center justify-center">
                    <Receipt
                      size={20}
                      className="text-[#74AA9C] dark:text-[#74AA9C]"
                      weight="duotone"
                    />
                  </div>
                  <div className="px-3 py-1.5 flex items-center gap-1.5">
                    <Sparkle
                      size={12}
                      className="text-[#74AA9C] dark:text-[#74AA9C]"
                      weight="fill"
                    />
                    <span className="text-xs text-[#74AA9C] dark:text-[#74AA9C] font-medium">
                      {processingMode === "normal"
                        ? "Normal Mode"
                        : "Detailed Mode"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h1 className="font-sigmar text-5xl lg:text-7xl text-gray-900 dark:text-white leading-[1.1] tracking-tight">
                    Your ChatGPT
                    <br />
                    <span className="text-[#74AA9C]">Wrapped Receipt</span>
                  </h1>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-row md:flex-col gap-1 md:gap-3">
                <GlassButton
                  onClick={convertToPng}
                  disabled={isExporting}
                  className="flex-[2] md:w-full"
                  contentClassName="font-semibold flex items-center justify-center gap-2 w-full px-4 sm:px-6"
                >
                  {isExporting ? (
                    <>
                      <Spinner className="size-5" />
                      <span className="truncate">Exporting...</span>
                    </>
                  ) : (
                    <>
                      <FilePng size={20} className="shrink-0" />
                      <span className="truncate">Export as PNG</span>
                    </>
                  )}
                </GlassButton>

                <Link
                  href="/wrapped/model-evolution"
                  className="flex-1 md:w-full"
                >
                  <GlassButton
                    className="w-full h-full"
                    contentClassName="font-semibold flex items-center justify-center gap-2 w-full h-full px-2 sm:px-6"
                  >
                    <ChartLine size={20} className="shrink-0" />
                    <span className="hidden md:inline">Model Evolution</span>
                  </GlassButton>
                </Link>

                <Link href="/wrapped" className="flex-1 md:w-full">
                  <GlassButton
                    className="w-full h-full"
                    contentClassName="font-semibold flex items-center justify-center gap-2 w-full h-full px-2 sm:px-6"
                  >
                    <ArrowLeft size={20} className="shrink-0" />
                    <span className="hidden md:inline">Back to Cards</span>
                  </GlassButton>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
