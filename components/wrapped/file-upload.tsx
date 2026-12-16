"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { FileText, Upload } from "@phosphor-icons/react";
import ProcessingOptionsModal from "@/components/processing-options-modal";
import { useWrappedDataContext } from "@/contexts/wrapped-data-context";
import { parseExports } from "@/lib/import-adapters";

export default function FileUpload() {
  const router = useRouter();
  const { setWrappedData } = useWrappedDataContext();
  const [isDragActive, setIsDragActive] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setUploadedFiles(acceptedFiles);
      setShowModal(true);
    }
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "application/json": [".json"],
    },
    multiple: true,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
    onDropAccepted: () => setIsDragActive(false),
    onDropRejected: () => setIsDragActive(false),
  });

  const handleOptionSelect = async (option: "normal" | "detailed") => {
    if (uploadedFiles.length === 0) return;

    try {
      // Read every file (ChatGPT and/or Claude exports) and merge them
      const texts = await Promise.all(uploadedFiles.map((f) => f.text()));
      const { conversations } = parseExports(texts);
      const fileContent = JSON.stringify(conversations);

      // Store in context (in-memory) for the wrapped page to access
      setWrappedData(fileContent, option);

      // Navigate to wrapped page
      router.push("/wrapped");
    } catch (error) {
      console.error("Error reading file:", error);
      alert(error instanceof Error ? error.message : "Failed to read file. Please try again.");
    } finally {
      setShowModal(false);
    }
  };

  return (
    <>
      <div className="flex items-center justify-center min-h-screen">
        <div
          {...getRootProps()}
          className={`w-full max-w-md p-8 transition-all duration-300 ease-in-out transform 
                    ${
                      isDragActive
                        ? "scale-105 bg-white/40 dark:bg-gray-800/40 border-black/30 dark:border-white/30"
                        : "bg-white/30 dark:bg-gray-800/30 hover:bg-white/35 dark:hover:bg-gray-800/35 border-black/20 dark:border-white/20"
                    } 
                    backdrop-blur-md border-2 border-dashed rounded-xl shadow-lg cursor-pointer`}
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
                  Drop the file here!
                </p>
              ) : (
                <>
                  <p className="text-lg font-semibold text-black dark:text-white">
                    Drag &apos;n&apos; drop your files here
                  </p>
                  <p className="mt-1 text-sm text-black/70 dark:text-white/70">
                    or click to select a file
                  </p>
                </>
              )}
            </div>
            <FileText size={24} className="text-black/70 dark:text-white/70" />
            <p className="text-xs text-black/70 dark:text-white/70">
              ChatGPT and Claude conversations.json files. Drop both to combine them.
            </p>
          </div>
        </div>
      </div>

      <ProcessingOptionsModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSelect={handleOptionSelect}
      />
    </>
  );
}
