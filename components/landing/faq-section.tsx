"use client";

import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { LogoIcon } from "@/components/ui/logo-icon";

const faqs: Array<{
  question: string;
  answer: string | React.ReactNode;
}> = [
  {
    question: "What is AI Wrapped?",
    answer:
      "AI Wrapped is a personalized year-in-review of your ChatGPT and Claude chats. Similar to Spotify Wrapped, it creates shareable cards with your most interesting stats, patterns and insights. It is built on ChatGPT Wrapped 2025 by Meet Patel.",
  },
  {
    question: "Is my data safe?",
    answer:
      "Absolutely! Your data privacy is our top priority. All processing happens locally in your browser - your conversations.json file never leaves your device or gets uploaded to any servers. We don't store, collect, or have access to any of your chat data.",
  },
  {
    question: "Is this project open source?",
    answer: (
      <>
        Yes! AI Wrapped is open source (MIT), a fork of{" "}
        <a
          href="https://github.com/meetpateltech/chatgpt-wrapped-2025"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#111111] dark:text-[#f5f5f7] underline hover:opacity-80 transition-opacity font-semibold"
        >
          ChatGPT Wrapped 2025 by Meet Patel
        </a>{" "}
        with Claude support added. You can read the whole source code or contribute on{" "}
        <a
          href="https://github.com/NikJagan/ai-wrapped"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#111111] dark:text-[#f5f5f7] underline hover:opacity-80 transition-opacity font-semibold"
          aria-label="View source code on GitHub (opens in new tab)"
        >
          GitHub
        </a>.
      </>
    ),
  },
  {
    question: "How do I get my ChatGPT or Claude data?",
    answer:
      "ChatGPT: Settings > Data Controls > 'Export data'. Claude: Settings > Privacy > 'Export data'. Each emails you a download link. Download the ZIP, extract conversations.json, and upload it here. Claude's export doesn't say which model answered, so Claude chats show up as 'Claude' on the model cards.",
  },
  {
    question: "What insights can I discover?",
    answer:
      "It varies based on the mode you choose. Normal mode gives you a fast look at your main habits, like your total chats, busiest times, and most-used models. If you choose Detailed mode, you'll unlock all your advanced stats, including your full token usage, cost data, and much more.",
  },
  {
    question: "Can I share my Wrapped?",
    answer:
      "Absolutely! You can download your favorite cards one-by-one (as PNGs) or grab all of them at once in a ZIP file. You can even export as video too!",
  },
  {
    question: "How long does the analysis take?",
    answer:
      "That depends on the mode you choose! Normal mode is nearly instant, just a few seconds. Detailed mode takes a bit longer (up to 30-60 seconds for large files) because it's performing a deep analysis of every chat message to calculate your token and cost data, and more.",
  },
  {
    question: "Is this official?",
    answer:
      "No. It is an independent, unofficial fan project, not affiliated with or endorsed by OpenAI or Anthropic. The original ChatGPT Wrapped was built by Meet Patel; this version adds Claude exports and the 2026 year.",
  },
];

export function FAQSection() {
  return (
    <section className="relative bg-[#f5f5f7] dark:bg-[#191b1a] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Side - FAQ Header */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <span className="mb-4 inline-block rounded-full border border-black/5 dark:border-white/10 bg-black/[0.04] dark:bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-black/50 dark:text-white/40">
              FAQ
            </span>
            <h2 className="font-bbh text-4xl tracking-tight text-[#111111] dark:text-[#f5f5f7] sm:text-5xl lg:text-6xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-4 text-base text-[#444444] dark:text-[#b8b8b8]">
              Everything you need to know about AI Wrapped.
            </p>
            <div className="mt-8 hidden lg:flex justify-start">
              <LogoIcon className="w-48 h-48 opacity-80 hover:animate-[squeeze_0.6s_cubic-bezier(0.175,0.885,0.32,1.275)]" />
            </div>
          </div>

          {/* Right Side - FAQ Accordion */}
          <div className="lg:col-span-8">
            <div className="rounded-3xl border border-white/20 dark:border-white/10 bg-gray-200/50 dark:bg-white/5 p-6 sm:p-8">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem
                    key={index}
                    value={`item-${index}`}
                    className="border-b border-black/5 dark:border-white/10 last:border-0"
                  >
                    <AccordionTrigger className="py-5 text-left text-base font-semibold font-mono text-[#111111] dark:text-[#f5f5f7] hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 text-[#444444] dark:text-[#b8b8b8] leading-relaxed font-mono">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
