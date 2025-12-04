import { ChatGPTDataAnalysis } from "./data-analysis";
import { getCardsForMode } from "./card-registry";
import LZString from "lz-string";

/**
 * Compact shareable data structure with abbreviations
 * Only stores final rendered values from cards to minimize URL size
 */
export interface ShareableData {
  // Mode used when creating the share
  mode?: "normal" | "detailed";
  // Card data with abbreviated keys
  cards: {
    tc?: number; // Total chats
    tm?: number; // Total messages
    tmu?: number; // Total messages (user)
    tma?: number; // Total messages (assistant)
    vm?: number; // Voice messages
    vmr?: number; // Voice message replies
    ig?: number; // Image generation count
    uf?: number; // Uploaded files (total)
    ufi?: number; // Uploaded files (images)
    ufv?: number; // Uploaded files (videos)
    ufp?: number; // Uploaded files (pdfs)
    ufo?: number; // Uploaded files (other)
    cb?: number; // Code blocks count
    cbl?: string[]; // Code blocks languages (top 3)
    tpm?: string; // Top model name
    mad?: string; // Most active day (date)
    madw?: string; // Most active day (day of week)
    madc?: number; // Most active day (message count)
    da?: number; // Daily average
    pt?: string; // Peak time shift
    ls?: number; // Longest streak
    lb?: number; // Longest break
    st?: number; // Stop count
    am?: number; // Agent mode count
    mrm?: string; // Most retry model name
    mrc?: number; // Most retry model count
    gt?: number; // Generative UI total triggers
    gp?: number; // Generative UI products
    gs?: number; // Generative UI stock
    gm?: number; // Generative UI map
    gw?: number; // Generative UI weather
    ac?: number; // AI correction count
    gr?: number; // Gratitude count
    pm?: number; // Personalized message count
    qr?: number; // Quote reply count
    gpc?: number; // GPTs count
    prc?: number; // Projects count
    cs?: number; // Canvas stats count
    cse?: number; // Canvas stats edit count
    tu?: number; // Token usage total
    tui?: number; // Token usage input
    tuo?: number; // Token usage output
    uc?: number; // Usage cost
  };
}

/**
 * Extract final rendered card data from analysis for sharing
 * Only includes the exact values that appear on cards (no raw data)
 */
export function extractShareableData(
  analysis: ChatGPTDataAnalysis,
  mode: "normal" | "detailed" = "detailed"
): ShareableData {
  const cards = getCardsForMode(mode);
  const data: ShareableData = { mode, cards: {} };

  cards.forEach((cardConfig) => {
    const cardData = cardConfig.getData(analysis);

    switch (cardConfig.id) {
      case "total-chats":
        data.cards.tc = cardData.count;
        break;
      case "total-messages":
        data.cards.tm = cardData.count;
        data.cards.tmu = cardData.userMessageCount;
        data.cards.tma = cardData.aiResponseCount;
        break;
      case "voice-message":
        data.cards.vm = cardData.count;
        data.cards.vmr = cardData.replyCount;
        break;
      case "image-gen":
        data.cards.ig = cardData.count;
        break;
      case "uploaded-files":
        data.cards.uf = cardData.totalFiles;
        data.cards.ufi = cardData.imageCount;
        data.cards.ufv = cardData.videoCount;
        data.cards.ufp = cardData.pdfCount;
        data.cards.ufo = cardData.otherCount;
        break;
      case "codeblock":
        data.cards.cb = cardData.totalCount;
        data.cards.cbl = cardData.topLanguages;
        break;
      case "top-model":
        data.cards.tpm = cardData.modelName;
        break;
      case "most-active-day":
        data.cards.mad = cardData.date;
        data.cards.madw = cardData.dayOfWeek;
        data.cards.madc = cardData.messageCount;
        break;
      case "daily-average":
        data.cards.da = cardData.averageCount;
        break;
      case "peak-time":
        data.cards.pt = cardData.shift;
        break;
      case "streak-break":
        data.cards.ls = cardData.longestStreak;
        data.cards.lb = cardData.longestBreak;
        break;
      case "stop":
        data.cards.st = cardData.count;
        break;
      case "agent-mode":
        data.cards.am = cardData.count;
        break;
      case "most-retry-model":
        data.cards.mrm = cardData.modelName;
        data.cards.mrc = cardData.requestCount;
        break;
      case "generative-ui-stats":
        data.cards.gt = cardData.totalTriggers;
        data.cards.gp = cardData.productsCount;
        data.cards.gs = cardData.stockCount;
        data.cards.gm = cardData.mapCount;
        data.cards.gw = cardData.weatherCount;
        break;
      case "ai-correction":
        data.cards.ac = cardData.count;
        break;
      case "gratitude":
        data.cards.gr = cardData.count;
        break;
      case "personalized-message":
        data.cards.pm = cardData.count;
        break;
      case "quote-reply":
        data.cards.qr = cardData.count;
        break;
      case "gpts-projects":
        data.cards.gpc = cardData.gptsCount;
        data.cards.prc = cardData.projectsCount;
        break;
      case "canvas-stats":
        data.cards.cs = cardData.count;
        data.cards.cse = cardData.editCount;
        break;
      case "token-usage":
        data.cards.tu = cardData.tokenCount;
        data.cards.tui = cardData.inputTokens;
        data.cards.tuo = cardData.outputTokens;
        break;
      case "usage-cost":
        data.cards.uc = cardData.count;
        break;
    }
  });

  return data;
}

/**
 * Encode shareable data to compressed URL-safe string using LZ compression
 */
export function encodeShareData(data: ShareableData): string {
  try {
    const jsonString = JSON.stringify(data);
    // Use LZ-string compression with URI encoding for optimal URL size
    return LZString.compressToEncodedURIComponent(jsonString);
  } catch (error) {
    console.error("Error encoding share data:", error);
    throw new Error("Failed to encode share data");
  }
}

/**
 * Decode compressed URL-safe string back to shareable data
 */
export function decodeShareData(encoded: string): ShareableData {
  try {
    // Decompress using LZ-string
    const jsonString = LZString.decompressFromEncodedURIComponent(encoded);
    if (!jsonString) {
      throw new Error("Failed to decompress data");
    }
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error decoding share data:", error);
    throw new Error("Failed to decode share data");
  }
}

/**
 * Generate shareable URL
 */
export function generateShareUrl(data: ShareableData): string {
  const encoded = encodeShareData(data);
  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";
  return `${baseUrl}/wrapped/s?d=${encoded}`;
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error("Failed to copy to clipboard:", error);
    // Fallback method
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      return true;
    } catch (fallbackError) {
      console.error("Fallback copy failed:", fallbackError);
      return false;
    }
  }
}
