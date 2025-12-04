"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { ProcessingMode } from "@/lib/card-registry";
import { ChatGPTDataAnalysis } from "@/lib/data-analysis";

interface WrappedDataContextType {
  fileContent: string | null;
  processingMode: ProcessingMode | null;
  analysis: ChatGPTDataAnalysis | null;
  setWrappedData: (content: string, mode: ProcessingMode) => void;
  persistAnalysisResult: (analysis: ChatGPTDataAnalysis) => void;
  clearWrappedData: () => void;
}

const WrappedDataContext = createContext<WrappedDataContextType | undefined>(
  undefined
);

export function WrappedDataProvider({ children }: { children: ReactNode }) {
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [processingMode, setProcessingMode] = useState<ProcessingMode | null>(
    null
  );
  const [analysis, setAnalysis] = useState<ChatGPTDataAnalysis | null>(null);

  const cleanupAnalysis = useCallback((next: ChatGPTDataAnalysis | null) => {
    setAnalysis((prev) => {
      if (prev && prev !== next) {
        prev.cleanup();
      }
      return next;
    });
  }, []);

  const setWrappedData = useCallback(
    (content: string, mode: ProcessingMode) => {
      setFileContent(content);
      setProcessingMode(mode);
      cleanupAnalysis(null);
    },
    [cleanupAnalysis]
  );

  const persistAnalysisResult = useCallback(
    (result: ChatGPTDataAnalysis) => {
      cleanupAnalysis(result);
      setFileContent(null);
    },
    [cleanupAnalysis]
  );

  const clearWrappedData = useCallback(() => {
    setFileContent(null);
    setProcessingMode(null);
    cleanupAnalysis(null);
  }, [cleanupAnalysis]);

  return (
    <WrappedDataContext.Provider
      value={{
        fileContent,
        processingMode,
        analysis,
        setWrappedData,
        persistAnalysisResult,
        clearWrappedData,
      }}
    >
      {children}
    </WrappedDataContext.Provider>
  );
}

export function useWrappedDataContext() {
  const context = useContext(WrappedDataContext);
  if (context === undefined) {
    throw new Error(
      "useWrappedDataContext must be used within a WrappedDataProvider"
    );
  }
  return context;
}
