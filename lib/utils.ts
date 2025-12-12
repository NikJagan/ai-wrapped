import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Model Name Formatter Utility
export function formatModelName(modelSlug: string): string {
  const modelNameMap: Record<string, string> = {

    // GPT-5.2 series
    "gpt-5-2": "GPT-5.2",
    "gpt-5-2-instant": "GPT-5.2 Instant",
    "gpt-5-2-chat": "GPT-5.2 Chat",
    "gpt-5-2-thinking": "GPT-5.2 Thinking",
    "gpt-5-2-pro": "GPT-5.2 Pro",

    // GPT-5.1 series
    "gpt-5-1": "GPT-5.1",
    "gpt-5-1-instant": "GPT-5.1 Instant",
    "gpt-5-1-chat": "GPT-5.1 Chat",
    "gpt-5-1-thinking": "GPT-5.1 Thinking",
    "gpt-5-1-pro": "GPT-5.1 Pro",

    // GPT-5 series
    "gpt-5": "GPT-5",
    "gpt-5-instant": "GPT-5 Instant",
    "gpt-5-chat": "GPT-5 Chat",
    "gpt-5-thinking": "GPT-5 Thinking",
    "gpt-5-pro": "GPT-5 Pro",
    "gpt-5-t-mini": "GPT-5 Thinking Mini",
    "gpt-5-a-t-mini": "GPT-5 Thinking Mini",

    // GPT-4 series
    "gpt-4o": "GPT-4o",
    "gpt-4o-mini": "GPT-4o mini",
    "gpt-4o-canmore": "GPT-4o (Canvas)",
    "gpt-4": "GPT-4",
    "gpt-4-1-mini": "GPT-4.1 mini",
    "gpt-4-1": "GPT-4.1",
    "gpt-4-5": "GPT-4.5",

    // O-series models
    o1: "o1",
    "o1-mini": "o1 mini",
    "o1-preview": "o1 Preview",
    "o1-pro": "o1 Pro",
    o3: "o3",
    "o3-pro": "o3 Pro",
    "o3-mini": "o3 mini",
    "o3-mini-high": "o3 Mini High",
    "o4-mini": "o4 Mini",

    // Research models
    research: "Research",

    // Legacy models
    "text-davinci-002-render-sha": "GPT-3.5",
    "text-davinci-002-render": "GPT-3.5",

    // Unknown
    unknown: "Unknown Model",
  };

  // Return mapped name or format the slug nicely if not found
  if (modelNameMap[modelSlug]) {
    return modelNameMap[modelSlug];
  }

  // Fallback: Try to format the slug nicely
  return modelSlug
    .split("-")
    .map((word) => {
      // Capitalize first letter, keep rest as-is for model numbers
      if (word.match(/^[a-z]+$/)) {
        return word.charAt(0).toUpperCase() + word.slice(1);
      }
      return word.toUpperCase();
    })
    .join(" ");
}
