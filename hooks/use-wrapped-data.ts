/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect } from "react";
import { ChatGPTDataAnalysis } from "@/lib/data-analysis";
import { ProcessingMode } from "@/lib/card-registry";
import { WRAPPED_YEAR } from "@/lib/config";

interface WrappedDataState {
  isLoading: boolean;
  error: string | null;
  analysis: ChatGPTDataAnalysis | null;
}

interface UseWrappedDataOptions {
  existingAnalysis?: ChatGPTDataAnalysis | null;
  onAnalysisReady?: (analysis: ChatGPTDataAnalysis) => void;
}

export function useWrappedData(
  fileContent: string | null,
  mode: ProcessingMode,
  options: UseWrappedDataOptions = {}
) {
  const { existingAnalysis = null, onAnalysisReady } = options;

  const [state, setState] = useState<WrappedDataState>(() => ({
    isLoading: Boolean(fileContent && !existingAnalysis),
    error: null,
    analysis: existingAnalysis ?? null,
  }));

  useEffect(() => {
    if (existingAnalysis) {
      setState({
        isLoading: false,
        error: null,
        analysis: existingAnalysis,
      });
      return;
    }

    if (!fileContent) {
      setState({
        isLoading: false,
        error: null,
        analysis: null,
      });
      return;
    }

    let isCancelled = false;

    // Process the data asynchronously
    const processData = async () => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        // Parse JSON
        const jsonData = JSON.parse(fileContent);

        // Validate that it's an array
        if (!Array.isArray(jsonData)) {
          throw new Error(
            "Invalid data format: Expected an array of conversations"
          );
        }

        // Create analysis instance filtered to the Wrapped year
        const analysis = new ChatGPTDataAnalysis(jsonData, WRAPPED_YEAR);

        if (isCancelled) {
          analysis.cleanup();
          return;
        }

        // Compute metrics based on mode and free raw data from memory
        analysis.computeAllMetrics(mode);

        if (isCancelled) {
          analysis.cleanup();
          return;
        }

        // Small delay to ensure UI updates properly
        await new Promise((resolve) => setTimeout(resolve, 100));

        if (isCancelled) {
          analysis.cleanup();
          return;
        }

        setState({
          isLoading: false,
          error: null,
          analysis,
        });

        onAnalysisReady?.(analysis);
      } catch (err) {
        console.error("Error processing wrapped data:", err);
        if (isCancelled) return;
        setState({
          isLoading: false,
          error: err instanceof Error ? err.message : "Failed to process data",
          analysis: null,
        });
      }
    };

    processData();

    return () => {
      isCancelled = true;
    };
  }, [fileContent, mode, existingAnalysis, onAnalysisReady]);

  return state;
}
