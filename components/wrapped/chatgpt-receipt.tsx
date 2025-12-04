import React from "react";
import {
  ChatsCircle,
  ImagesSquare,
  User,
  Robot,
  Watch,
  CodeBlock,
  Gift,
  Brain,
  Waveform,
  TipJar,
  Files,
  NotePencil,
  UserSound,
  ChatCircleDots,
  CreditCard,
  ChatTeardropText,
  CalendarDots,
  TrendUp,
  TrendDown,
  CalendarCheck,
} from "@phosphor-icons/react";
import { formatNumber } from "@/lib/pricing";
import Barcode from "react-barcode";

interface ChatGPTReceiptProps {
  totalConversations: number;
  totalMessages: number;
  roleBasedMessageCount: Record<string, number>;
  mostChattyDay: { date: string; count: number };
  voiceMessages: number;
  roleBasedVoiceMessageCount: Record<string, number>;
  totalImagesGenerated: number;
  topModels: string[];
  mostActiveDay: string;
  messagesOnMostActiveDay: number;
  serverInfo: { server: string; time: string };
  couponCode: string;
  paymentInfo: {
    cardNumber: string;
    authCode: string;
    cardType: string;
    amount: string;
  };
  tokenUsageData: {
    totalTokens: { input: number; output: number; total: number };
    totalCost: { input: string; output: string; total: string };
  };
  totals: {
    tokens: { input: number; output: number; total: number };
    cost: { input: string; output: string; total: string };
  };
  interruptedCount: number;
  showTokenUsage?: boolean;
  orderNumber: number;
  longestStreak: number;
  longestBreak: number;
  assistantGeneratedCodeBlockCount: Record<string, number>;
  filesUploaded?: {
    totalFiles: number;
    imageCount: number;
    videoCount: number;
    pdfCount: number;
    otherCount: number;
  };
  canvasStats?: {
    generated: number;
    edited: number;
  };
  dailyAverage: number;
}

const ChatGPTReceipt: React.FC<ChatGPTReceiptProps> = ({
  totalConversations,
  totalMessages,
  roleBasedMessageCount,
  mostChattyDay,
  voiceMessages,
  roleBasedVoiceMessageCount,
  totalImagesGenerated,
  topModels,
  mostActiveDay,
  messagesOnMostActiveDay,
  serverInfo,
  couponCode,
  paymentInfo,
  tokenUsageData,
  totals,
  interruptedCount,
  orderNumber,
  showTokenUsage = true,
  longestStreak,
  longestBreak,
  assistantGeneratedCodeBlockCount,
  filesUploaded,
  canvasStats,
  dailyAverage,
}) => {
  const formatCurrentDate = () => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date().toLocaleDateString("en-US", options).toUpperCase();
  };

  const formatDayOfWeek = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { weekday: "short" });
  };

  const formatShortDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Sort the languages by count and get the top 5
  const sortedLanguages = Object.entries(assistantGeneratedCodeBlockCount)
    .sort(([, countA], [, countB]) => countB - countA)
    .slice(0, 5);

  // Calculate the count for "Other"
  const totalCodeBlockCount = Object.values(
    assistantGeneratedCodeBlockCount
  ).reduce((a, b) => a + b, 0);

  const top5LangCount = sortedLanguages.reduce(
    (sum, [, count]) => sum + count,
    0
  );
  const otherLangCount = totalCodeBlockCount - top5LangCount;

  // Filter out unknown models
  const filteredTopModels = topModels.filter(
    (model) => !model.toLowerCase().includes("unknown")
  );

  return (
    <div
      className="relative max-w-[22rem] mx-auto p-8 rounded-lg shadow-lg border border-gray-200 overflow-hidden"
      style={{ background: "radial-gradient(circle, #FDFDFE, #F2F2F2)" }}
    >
      {/* Perforation at the top */}
      <div className="absolute top-0 left-0 w-full h-2 border-t border-dashed border-gray-400 rounded-t-lg"></div>

      {/* Perforation at the bottom */}
      <div className="absolute bottom-0 left-0 w-full h-2 border-b border-dashed border-gray-400 rounded-b-lg"></div>

      <div className="text-center space-y-4">
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-xl font-mono font-bold text-gray-900 flex items-center justify-center gap-2">
            CHATGPT WRAPPED
          </h1>
          <p className="text-sm text-gray-600 font-mono flex items-center justify-center">
            {formatCurrentDate()}
          </p>
          <p className="text-sm font-bold text-gray-800 font-mono">
            ORDER #{String(orderNumber).padStart(6, "0")}
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-6 font-mono text-gray-900">
          {/* Stats Section */}
          <div className="space-y-2 text-left">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2">
                <ChatTeardropText className="w-4 h-4" />
                CONVERSATIONS:
              </span>
              <span>{totalConversations}</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <ChatsCircle className="w-4 h-4" />
                  MESSAGES:
                </span>
                <span>{totalMessages}</span>
              </div>
              <div className="pl-4 text-sm text-gray-700">
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <User className="w-3 h-3" />
                    User
                  </span>
                  <span>{roleBasedMessageCount["user"] || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Robot className="w-3 h-3" />
                    AI
                  </span>
                  <span>{roleBasedMessageCount["assistant"] || 0}</span>
                </div>
              </div>
            </div>

            {/* Voice Messages Section */}
            <div className="space-y-1 border-t border-gray-200 pt-2">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <Waveform className="w-4 h-4" />
                  VOICE MESSAGES:
                </span>
                <span>{voiceMessages}</span>
              </div>
              <div className="pl-4 text-sm text-gray-700">
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <UserSound className="w-3 h-3" />
                    User
                  </span>
                  <span>{roleBasedVoiceMessageCount["user"] || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Robot className="w-3 h-3" />
                    AI
                  </span>
                  <span>{roleBasedVoiceMessageCount["assistant"] || 0}</span>
                </div>
              </div>
            </div>

            {/* Images Section */}
            <div className="space-y-1 border-t border-gray-200 pt-2">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2">
                  <ImagesSquare className="w-4 h-4" />
                  IMAGE GENERATED:
                </span>
                <span>{totalImagesGenerated}</span>
              </div>
            </div>

            {/* Files Uploaded Section */}
            {filesUploaded && filesUploaded.totalFiles > 0 && (
              <div className="space-y-1 border-t border-gray-200 pt-2">
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Files className="w-4 h-4" />
                    FILES UPLOADED:
                  </span>
                  <span>{filesUploaded.totalFiles}</span>
                </div>
                <div className="pl-4 text-sm text-gray-700">
                  {filesUploaded.imageCount > 0 && (
                    <div className="flex justify-between items-center">
                      <span>Images</span>
                      <span>{filesUploaded.imageCount}</span>
                    </div>
                  )}
                  {filesUploaded.videoCount > 0 && (
                    <div className="flex justify-between items-center">
                      <span>Videos</span>
                      <span>{filesUploaded.videoCount}</span>
                    </div>
                  )}
                  {filesUploaded.pdfCount > 0 && (
                    <div className="flex justify-between items-center">
                      <span>PDFs</span>
                      <span>{filesUploaded.pdfCount}</span>
                    </div>
                  )}
                  {filesUploaded.otherCount > 0 && (
                    <div className="flex justify-between items-center">
                      <span>Other</span>
                      <span>{filesUploaded.otherCount}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Code Block Section */}
          <div className="space-y-1 border-t border-gray-200 pt-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold flex items-center gap-2">
                <CodeBlock className="w-4 h-4" />
                CODEBLOCK GENERATED:
              </span>
              <span>{totalCodeBlockCount}</span>
            </div>
            {totalCodeBlockCount > 0 && (
              <div className="bg-gray-50 p-2 rounded-md text-xs">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left pb-1">LANGUAGE</th>
                      <th className="text-right pb-1">COUNT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedLanguages.map(([lang, count]) => (
                      <tr key={lang}>
                        <td>{lang}</td>
                        <td className="text-right">{count}</td>
                      </tr>
                    ))}
                    {otherLangCount > 0 && (
                      <tr>
                        <td>Other</td>
                        <td className="text-right">{otherLangCount}</td>
                      </tr>
                    )}
                    <tr className="font-bold border-t border-gray-200">
                      <td>TOTAL</td>
                      <td className="text-right">{totalCodeBlockCount}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Canvas Stats Section */}
          {canvasStats &&
            (canvasStats.generated > 0 || canvasStats.edited > 0) && (
              <div className="space-y-1 border-t border-gray-200 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold flex items-center gap-2">
                    <NotePencil className="w-4 h-4" />
                    CANVAS DOCS:
                  </span>
                </div>
                <div className="pl-4 text-sm text-gray-700">
                  <div className="flex justify-between items-center">
                    <span>Generated</span>
                    <span>{canvasStats.generated}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Edited</span>
                    <span>{canvasStats.edited}</span>
                  </div>
                </div>
              </div>
            )}

          {/* Models Section */}
          {filteredTopModels.length > 0 && (
            <div className="space-y-1 text-left border-t border-gray-200 pt-2">
              <p className="flex items-center gap-2">
                <Brain className="w-4 h-4" />
                TOP MODELS:
              </p>
              {filteredTopModels.map((model, index) => (
                <p key={index} className="text-sm text-gray-700">
                  {model}
                </p>
              ))}
            </div>
          )}

          {/* Activity Section */}
          <div className="space-y-1 border-t border-gray-200 pt-4">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2">
                <CalendarDots className="w-4 h-4" />
                MOST ACTIVE DAY:
              </span>
            </div>
            <div className="pl-4 text-sm text-gray-700">
              <div className="flex justify-between items-center">
                <span>{formatShortDate(mostActiveDay)}</span>
                <span>({formatDayOfWeek(mostActiveDay)})</span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="flex items-center gap-2">
                  <ChatCircleDots className="w-3 h-3" />
                  MESSAGES:
                </span>
                <span>{messagesOnMostActiveDay}</span>
              </div>
            </div>
          </div>

          {/* Daily Average Section */}
          <div className="space-y-1 border-t border-gray-200 pt-4">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4" />
                DAILY AVERAGE:
              </span>
            </div>
            <div className="pl-8 text-sm text-gray-700">
              <div className="flex justify-between items-center">
                <span>{dailyAverage.toFixed(1)}</span>
                <span>prompts/day</span>
              </div>
            </div>
          </div>

          {/* Streak and Break Section */}
          <div className="space-y-1 border-t border-gray-200 pt-4">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-2">
                <TrendUp className="w-4 h-4" />
                LONGEST STREAK:
              </span>
              <span>{longestStreak}d</span>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="flex items-center gap-2">
                <TrendDown className="w-4 h-4" />
                LONGEST BREAK:
              </span>
              <span>{longestBreak}d</span>
            </div>
          </div>

          {/* Token Usage Section - Conditionally Rendered */}
          {showTokenUsage && totals && (
            <div className="space-y-2 border-t border-gray-200 pt-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <TipJar className="w-4 h-4" />
                TOKEN USAGE AND COST
              </h3>
              <div className="bg-gray-50 p-2 rounded-md text-xs">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left pb-1">TYPE</th>
                      <th className="text-right pb-1">TOKENS</th>
                      <th className="text-right pb-1">COST</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Input</td>
                      <td className="text-right">
                        {formatNumber(totals.tokens.input)}
                      </td>
                      <td className="text-right">{totals.cost.input}</td>
                    </tr>
                    <tr>
                      <td>Output</td>
                      <td className="text-right">
                        {formatNumber(totals.tokens.output)}
                      </td>
                      <td className="text-right">{totals.cost.output}</td>
                    </tr>
                    <tr className="font-bold border-t border-gray-200">
                      <td>TOTAL</td>
                      <td className="text-right">
                        {formatNumber(totals.tokens.total)}
                      </td>
                      <td className="text-right">{totals.cost.total}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Server Info */}
          <div className="text-sm text-gray-600 pt-4">
            <p>Served by: {serverInfo.server}</p>
            <p className="flex items-center justify-center gap-2">
              <Watch className="w-4 h-4" />
              {serverInfo.time}
            </p>
          </div>

          {/* Coupon Section */}
          <div className="pt-4 space-y-1">
            <p className="text-gray-900 flex items-center justify-center gap-2">
              <Gift className="w-4 h-4" />
              COUPON CODE: {couponCode}
            </p>
            <p className="text-xs text-gray-600">
              Save for your next subscription
            </p>
          </div>

          {/* Card Info Section */}
          {showTokenUsage && (
            <div className="space-y-2 border-t border-gray-200 pt-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                PAYMENT INFORMATION
              </h3>
              <div className="space-y-1 text-sm text-gray-700">
                <div className="flex items-center justify-between">
                  <span>CARD NUMBER</span>
                  <span>{paymentInfo.cardNumber}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>AUTH CODE</span>
                  <span className="font-mono">{paymentInfo.authCode}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>CARD TYPE</span>
                  <span>{paymentInfo.cardType}</span>
                </div>
                {totals && (
                  <>
                    <div className="flex items-center justify-between">
                      <span>TOKEN COST</span>
                      <span>{totals.cost.total}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>IMAGE COST</span>
                      <span>${(totalImagesGenerated * 0.17).toFixed(3)}</span>
                    </div>
                    <div className="flex items-center justify-between font-bold">
                      <span>TOTAL AMOUNT</span>
                      <span>{paymentInfo.amount}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Save Compute Line */}
          {interruptedCount > 0 && (
            <div className="pt-4">
              <p className="text-gray-900 max-w-[250px] mx-auto text-center">
                You saved {interruptedCount} times compute by stopping AI early.
              </p>
            </div>
          )}

          {/* Thank You Message */}
          <div className="pt-4">
            <p className="text-gray-900">THANK YOU FOR CHATTING!</p>
          </div>

          {/* Barcode */}
          <div className="pt-4">
            <div className="flex justify-center">
              <Barcode
                value="https://chatgpt.com"
                width={0.9}
                height={45}
                displayValue={false}
              />
            </div>
            <p className="text-sm text-center pt-1 text-gray-600">
              chatgpt.com
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatGPTReceipt;
