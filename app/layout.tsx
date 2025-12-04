import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Bungee_Inline, Sigmar } from "next/font/google";
import localFont from "next/font/local";
import { WrappedDataProvider } from "@/contexts/wrapped-data-context";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Suspense } from "react";
import { Spinner } from "@/components/ui/spinner";
import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bungeeInline = Bungee_Inline({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bungee-inline",
  display: "swap",
});

const sigmar = Sigmar({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-sigmar",
  display: "swap",
});

const bbhSans = localFont({
  src: "../public/fonts/BBHSansHegarty-Regular.ttf",
  variable: "--font-bbh-sans",
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://chatgpt-wrapped-2025.vercel.app/"),
  title: "ChatGPT Wrapped 2025",
  description:
    "Unwrap your 2025 with ChatGPT. Visualize your chat history, token usage, and personality stats with beautiful, shareable cards. 100% private & local processing.",
  keywords: [
    "chatgpt",
    "chatgpt wrapped",
    "chatgpt wrapped 2025",
    "chatgpt wrapped 25",
    "chatgpt recap",
    "chatgpt recap 2025",
    "chatgpt year in review",
    "chatgpt year in review 2025",
    "ai wrapped",
    "ai wrapped 2025",
  ],
  openGraph: {
    title: "ChatGPT Wrapped 2025",
    description:
      "See how you used ChatGPT in 2025. Your stats, tokens, and insights unwrapped.",
    url: "https://chatgpt-wrapped-2025.vercel.app/",
    siteName: "ChatGPT Wrapped 2025",
    images: [
      {
        url: "/opengraph.webp",
        width: 1200,
        height: 630,
        alt: "ChatGPT Wrapped 2025",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ChatGPT Wrapped 2025",
    description:
      "See how you used ChatGPT in 2025. Your stats, tokens, and insights unwrapped.",
    images: [
      {
        url: "/opengraph.webp",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`font-sans ${geistSans.variable} ${geistMono.variable} ${bungeeInline.variable} ${sigmar.variable} ${bbhSans.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <WrappedDataProvider>
            <Suspense
              fallback={
                <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#191b1a]">
                  <div className="flex flex-col items-center space-y-4">
                    <Spinner className="size-12 text-gray-900 dark:text-white" />
                    <p className="text-gray-600 dark:text-gray-400">
                      Loading...
                    </p>
                  </div>
                </div>
              }
            >
              {children}
            </Suspense>

            <div className="fixed top-4 right-4 z-50">
              <ThemeToggle />
            </div>
            <Toaster position="top-center" />
            <Analytics />
          </WrappedDataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
