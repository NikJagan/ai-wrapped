/* eslint-disable @typescript-eslint/no-explicit-any */

// Type Definitions

type AuthorRole = "user" | "assistant" | "tool" | "system";

interface Author {
  role: AuthorRole;
  name: string | null;
  metadata: Record<string, any>;
}

interface DALLEMetadata {
  gen_id?: string;
  prompt?: string;
}

interface ContentPartMetadata {
  dalle?: DALLEMetadata;
  generation?: any;
}

type ContentPart =
  | string
  | {
      content_type:
        | "audio_asset_pointer"
        | "real_time_user_audio_video_asset_pointer";
      metadata?: ContentPartMetadata;
      [key: string]: any;
    }
  | {
      content_type: "image_asset_pointer";
      metadata?: ContentPartMetadata & {
        dalle?: DALLEMetadata;
        generation?: any;
      };
      [key: string]: any;
    }
  | {
      content_type?: string;
      metadata?: ContentPartMetadata;
      [key: string]: any;
    };

interface MessageContent {
  content_type: string;
  parts: ContentPart[];
}

interface FinishDetails {
  type?: string;
}

interface Attachment {
  mime_type?: string;
}

interface CanvasMetadata {
  textdoc_type?: string;
}

interface ContentReference {
  type?: string;
}

interface MessageMetadata {
  model_slug?: string;
  requested_model_slug?: string;
  gizmo_id?: string;
  voice_mode_message?: boolean;
  model_adjustments?: string[];
  finish_details?: FinishDetails;
  attachments?: Attachment[];
  system_hints?: string[];
  canvas?: CanvasMetadata;
  content_references?: ContentReference[];
  is_user_system_message?: boolean;
  targeted_reply?: boolean;
  [key: string]: any;
}

type Channel =
  | string
  | null
  | {
      [key: string]: any;
    };

interface Message {
  id: string;
  author: Author;
  create_time: number | null;
  update_time: number | null;
  content: MessageContent;
  metadata: MessageMetadata;
  status: string;
  end_turn: boolean | null;
  weight: number;
  recipient: string;
  channel: Channel;
}

interface ConversationNode {
  id: string;
  message: Message | null;
  parent: string | null;
  children: string[];
}

interface ConversationData {
  id: string;
  title: string;
  create_time: number;
  update_time: number;
  mapping: Record<string, ConversationNode>;
  conversation_template_id: string | null;
  gizmo_id: string | null;
  gizmo_type: string | null;
  is_archived: boolean;
  default_model_slug: string | null;
  voice: string | null;
  [key: string]: any;
}

interface TokenUsage {
  userTokens: number;
  assistantTokens: number;
}

interface MonthlyModelUsage {
  [modelSlug: string]: TokenUsage;
}

interface MonthlyUsage {
  [monthYear: string]: MonthlyModelUsage;
}

// Fast heuristic token estimator (~1 token ≈ 4 characters for English text)
class HeuristicTokenCounter {
  public countTokens(text: string): number {
    if (!text) return 0;
    const approx = Math.ceil(text.length / 4);
    return approx < 0 ? 0 : approx;
  }

  public free(): void {}
}

export class ChatGPTDataAnalysis {
  // Class Properties
  private data: ConversationData[] | null;
  private tokenCounter: HeuristicTokenCounter;
  // Cache for date-wise activity to avoid recomputing
  private _dateWiseActivityCache: Record<
    string,
    { totalMessages: number; totalConversations: number }
  > | null = null;

  // Computed metrics cache (populated after computeAllMetrics is called)
  private _metricsCache: any = null;

  // Static Constants
  // Helper function to escape regex special characters
  private static escapeRegExp(string: string): string {
    return string.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
  }

  public static readonly gratitudeWords: string[] = [
    // Multi-word phrases
    "thank you very much",
    "thank you so much",
    "thank you for your assistance",
    "thank you for your help",
    "thank you for your time",
    "thank you kindly",
    "thanks a bunch",
    "thanks a lot",
    "thanks so much",
    "many thanks",
    "much appreciated",
    "appreciate it",

    // Two-word phrases
    "thank you",
    "thanks alot",
    "thank ya",
    "thank u",
    "thanx you",

    // Single words and abbreviations
    "thanks",
    "thankyou",
    "thanku",
    "thanx",
    "thx",
    "thnx",
    "tnx",
    "ty",
    "tysm",
    "tyvm",
    "tq",
    "appreciate",
    "appreciated",
    "grateful",
    "thankful",
    "gracias",
    "merci",
    "danke",
    "thks",
    "thnks",
  ];

  // Build regex only once (sorted by length for optimal matching)
  private static readonly gratitudeRegex: RegExp = (() => {
    return new RegExp(
      `\\b(${[...ChatGPTDataAnalysis.gratitudeWords]
        .sort((a, b) => b.length - a.length) // Sort longest first
        .map((w) => ChatGPTDataAnalysis.escapeRegExp(w))
        .join("|")})\\b`,
      "gi"
    );
  })();

  /**
   * The comprehensive list of AI correction and apology phrases.
   * This list is intentionally all-lowercase and has punctuation removed.
   */
  private static readonly aiCorrectionPhrases: readonly string[] = [
    "you're absolutely right",
    "you're absolutely correct",
    "you're right",
    "you're correct",
    "you are correct",
    "you're right to point out",
    "you're right to question this",
    "excellent point",
    "great observation",
    "astute observation",
    "i apologize",
    "i'm sorry",
    "my apologies",
    "apologies for",
    "sorry for",
    "i apologize for the confusion",
    "i apologize for the error",
    "i apologize for the oversight",
    "i apologize for the misinformation",
    "i apologize for any confusion",
    "i'm sorry for the mix-up",
    "i'm sorry for any inconvenience",
    "i was wrong",
    "i made a mistake",
    "my mistake",
    "i messed up",
    "i seem to have made an error",
    "i regret the error",
    "i stand corrected",
    "i was mistaken",
    "i misstated",
    "that was incorrect",
    "that's incorrect",
    "that wasn't quite right",
    "that's not accurate",
    "i was off",
    "you caught",
    "good catch",
    "thanks for correcting",
    "thank you for the correction",
    "thanks for pointing that out",
    "thank you for pointing that out",
    "you spotted",
    "let me correct that",
    "to correct myself",
    "i need to correct",
    "correction",
    "let me fix that",
    "that should be",
    "i should have said",
  ] as const;

  private static readonly aiCorrectionRegex: RegExp = new RegExp(
    `\\b(${ChatGPTDataAnalysis.aiCorrectionPhrases
      .map((phrase) => ChatGPTDataAnalysis.escapeRegExp(phrase))
      .join("|")})\\b`,
    "i"
  );

  private static readonly userCorrectionStrongRegex: RegExp = new RegExp(
    [
      "\\b(no|nope|nah|wrong|incorrect|false|untrue|inaccurate)\\b",
      "\\b(actually|correction|correcting|correct that)\\b",
      "\\b(that's not|thats not|that is not|that isn't|that isnt)\\b",
      "\\b(not quite|not right|not correct|not accurate|not true|not exactly)\\b",
      "\\b(mistake|error|wrong about|mistaken|misunderstood|missed|missing|overlooked)\\b",
      "\\b(fix|fix that|change|update|revise|amend)\\b",
      "\\b(should be|it should be|it's actually|its actually)\\b",
      "\\b(i think you meant|you meant|did you mean)\\b",
      "\\b(i believe|i'm pretty sure|im pretty sure)\\b",
      "\\b(disagree|don't agree|dont agree)\\b",
      "\\b(that's wrong|thats wrong|you're wrong|youre wrong)\\b",
      "\\b(in reality|in fact|in truth|truth is|the real|the actual|the correct)\\b",
      "\\b(are you sure|is that right|is that correct|is that true)\\b",
      "\\b(that doesn't seem|that doesnt seem|that can't be|that cant be)\\b",
      "\\b(problem|issue|flaw|bug|doesn't work|doesnt work|won't work|wont work)\\b",
      "\\b(let me clarify|to clarify|clarify|what i meant|what i mean|i meant to say)\\b",
    ].join("|"),
    "i"
  );

  private static readonly startsWithNegationRegex =
    /^(no|nope|nah|wrong|incorrect|actually|that's not|thats not)/i;
  private static readonly doubtfulQuestionRegex =
    /(\b(sure|right|correct|accurate)\?)|((are you sure|is that right|is that correct))/i;
  private static readonly contrastWithNegativeRegex =
    /(but|however|though).*(not|no|wrong|incorrect)/i;

  // Constructor
  // --- MODIFIED CONSTRUCTOR ---
  constructor(jsonData: ConversationData[], filterYear?: number) {
    // if filterYear is provided use it, otherwise leave full dataset
    if (filterYear) {
      this.data = this.filterByYear(jsonData, filterYear);
    } else {
      this.data = jsonData;
    }
    this.tokenCounter = new HeuristicTokenCounter();
  }

  // Private Helper Methods
  // --- UNIVERSAL DATE UTILITY FUNCTIONS START HERE ---

  /**
   * Universal date utility functions for consistent date handling.
   * Most functions use UTC, while shift-wise and monthly use local timezone.
   */

  /**
   * Converts Unix timestamp (seconds) to Date object
   * @param timestamp Unix timestamp in seconds (or null/undefined)
   * @returns Date object or null if invalid
   */
  private timestampToDate(timestamp: number | null | undefined): Date | null {
    if (timestamp == null) return null;
    const date = new Date(timestamp * 1000);
    // Check if the date is valid (isNaN checks if the time value is valid)
    return isNaN(date.getTime()) ? null : date;
  }

  /**
   * Gets UTC date string in YYYY-MM-DD format
   * Used for: getMostChattyDay, getAverageDailyMessageCount, getDateWiseActivity
   */
  private getUTCDateString(
    timestamp: number | null | undefined
  ): string | null {
    const date = this.timestampToDate(timestamp);
    if (!date) return null;
    return date.toISOString().split("T")[0];
  }

  /**
   * Gets UTC year from timestamp
   * Used for: isTimestampInYear
   */
  private getUTCYear(timestamp: number | null | undefined): number | null {
    const date = this.timestampToDate(timestamp);
    if (!date) return null;
    return date.getUTCFullYear();
  }

  /**
   * Gets local hour (0-23) from timestamp
   * Used for: getShiftWiseMessageCount (needs local timezone for shift calculation)
   */
  private getLocalHour(timestamp: number | null | undefined): number | null {
    const date = this.timestampToDate(timestamp);
    if (!date) return null;
    return date.getHours();
  }

  /**
   * Gets local month index (0-11) from timestamp
   * Used for: getMonthlyModelWiseTokenUsage (needs local timezone for calendar month)
   */
  private getLocalMonth(timestamp: number | null | undefined): number | null {
    const date = this.timestampToDate(timestamp);
    if (!date) return null;
    return date.getMonth();
  }

  /**
   * Gets local full year from timestamp
   * Used for: getMonthlyModelWiseTokenUsage (needs local timezone for calendar year)
   */
  private getLocalFullYear(
    timestamp: number | null | undefined
  ): number | null {
    const date = this.timestampToDate(timestamp);
    if (!date) return null;
    return date.getFullYear();
  }

  /**
   * Gets local day of month (1-31) from timestamp
   * Used for: getWeeklyModelUsage (needs local timezone for calendar day)
   */
  private getLocalDay(timestamp: number | null | undefined): number | null {
    const date = this.timestampToDate(timestamp);
    if (!date) return null;
    return date.getDate();
  }

  /**
   * Parses YYYY-MM-DD date string to UTC Date object (at midnight UTC)
   * Used for: getLongestStreak, getLongestBreak
   */
  private parseUTCDateString(dateString: string): Date {
    return new Date(dateString + "T00:00:00Z");
  }

  // --- UNIVERSAL DATE UTILITY FUNCTIONS END HERE ---

  // --- NEW HELPER METHODS START HERE ---

  private isTimestampInYear(
    ts: number | null | undefined,
    year: number
  ): boolean {
    const tsYear = this.getUTCYear(ts);
    return tsYear !== null && tsYear === year;
  }

  /**
   * Filter conversations to only include those created in the given year.
   * Entire conversations are included/excluded, preserving conversation structure.
   */
  private filterByYear(
    data: ConversationData[],
    year: number
  ): ConversationData[] {
    return data.filter((conversation) => {
      // Check if conversation was created in the specified year
      return this.isTimestampInYear(conversation.create_time, year);
    });
  }

  // --- NEW HELPER METHODS END HERE ---

  private getModelSlug(
    message: Message,
    node: ConversationNode,
    mapping: Record<string, ConversationNode>
  ): string {
    // Assistant messages have direct metadata
    if (message.author?.role === "assistant") {
      return message.metadata?.model_slug || "unknown";
    }

    // User messages: check first child assistant node
    const childId = node.children?.[0];
    if (childId) {
      const assistantNode = mapping[childId];
      return assistantNode?.message?.metadata?.model_slug || "unknown";
    }

    return "unknown";
  }

  private isUserCorrection(content: string): boolean {
    const lowerContent = content.toLowerCase();

    if (ChatGPTDataAnalysis.userCorrectionStrongRegex.test(lowerContent)) {
      return true;
    }

    if (ChatGPTDataAnalysis.startsWithNegationRegex.test(lowerContent.trim())) {
      return true;
    }

    if (ChatGPTDataAnalysis.doubtfulQuestionRegex.test(lowerContent)) {
      return true;
    }

    if (ChatGPTDataAnalysis.contrastWithNegativeRegex.test(lowerContent)) {
      return true;
    }

    return false;
  }

  // Public Metric Methods

  // Group A: Basic Counts
  public getTotalConversations(): number {
    if (this._metricsCache?.totalConversations !== undefined) {
      return this._metricsCache.totalConversations;
    }
    return this.data?.length ?? 0;
  }

  public getTotalMessages(): number {
    if (this._metricsCache?.totalMessages !== undefined) {
      return this._metricsCache.totalMessages;
    }
    if (!this.data) return 0;

    let totalMessages = 0;
    this.data.forEach((conversation) => {
      totalMessages += Object.values(conversation.mapping || {}).filter(
        (node) => node.message !== null
      ).length;
    });
    return totalMessages;
  }

  public getTotalGPTsConversations(): number {
    if (this._metricsCache?.totalGPTsConversations !== undefined) {
      return this._metricsCache.totalGPTsConversations;
    }
    if (!this.data) return 0;

    const uniqueGPTIds = new Set(
      this.data
        .map((conv) => conv.gizmo_id || conv.conversation_template_id)
        .filter((id) => id?.startsWith("g-"))
    );
    return uniqueGPTIds.size;
  }

  // Method to get total unique Projects count
  public getTotalUniqueProjects(): number {
    if (this._metricsCache?.totalUniqueProjects !== undefined) {
      return this._metricsCache.totalUniqueProjects;
    }
    if (!this.data) return 0;

    const uniqueProjectIds = new Set<string>();

    this.data.forEach((conversation) => {
      if (conversation.gizmo_type === "snorlax") {
        const mapping = conversation.mapping || {};

        Object.values(mapping).forEach((node: ConversationNode) => {
          const gizmoId = node.message?.metadata?.gizmo_id;
          if (gizmoId?.startsWith("g-p-")) {
            uniqueProjectIds.add(gizmoId);
          }
        });
      }
    });

    return uniqueProjectIds.size;
  }

  public getTotalArchivedConversations(): number {
    if (this._metricsCache?.totalArchivedConversations !== undefined) {
      return this._metricsCache.totalArchivedConversations;
    }
    if (!this.data) return 0;

    return this.data.filter((conversation) => conversation.is_archived).length;
  }

  // Group B: Role & Model Analysis
  public getRoleBasedMessageCount(): Record<string, number> {
    if (this._metricsCache?.roleBasedMessageCount !== undefined) {
      return this._metricsCache.roleBasedMessageCount;
    }
    if (!this.data) return {};

    const roleCount: Record<string, number> = {};

    for (const conversation of this.data) {
      const mapping = conversation.mapping ?? {};

      for (const node of Object.values(mapping)) {
        const role = node?.message?.author?.role;

        if (role && typeof role === "string") {
          roleCount[role] = (roleCount[role] ?? 0) + 1;
        }
      }
    }

    return roleCount;
  }

  public getModelWiseMessageCount(): Record<string, number> {
    if (this._metricsCache?.modelWiseMessageCount !== undefined) {
      return this._metricsCache.modelWiseMessageCount;
    }
    if (!this.data) return {};

    const modelCount: Record<string, number> = {};
    this.data.forEach((conversation) => {
      Object.values(conversation.mapping || {}).forEach((node) => {
        if (
          (node?.message?.author?.role === "assistant" ||
            node?.message?.author?.role === "tool") &&
          node?.message?.content?.parts?.length > 0
        ) {
          const modelSlug = node.message.metadata?.model_slug || "unknown";
          modelCount[modelSlug] = (modelCount[modelSlug] || 0) + 1;
        }
      });
    });
    return modelCount;
  }

  public getRequestedModelCount(): Record<string, number> {
    if (this._metricsCache?.requestedModelCount !== undefined) {
      return this._metricsCache.requestedModelCount;
    }
    if (!this.data) return {};

    const modelMessageCount: Record<string, number> = {};

    this.data.forEach((conversation) => {
      Object.values(conversation.mapping || {}).forEach((node) => {
        if (
          node?.message?.author?.role === "assistant" &&
          node.message.metadata?.requested_model_slug
        ) {
          const modelSlug = node.message.metadata.requested_model_slug;
          modelMessageCount[modelSlug] =
            (modelMessageCount[modelSlug] || 0) + 1;
        }
      });
    });

    return modelMessageCount;
  }

  public getModelAdjustmentsCount(): Record<string, number> {
    if (this._metricsCache?.modelAdjustmentsCount !== undefined) {
      return this._metricsCache.modelAdjustmentsCount;
    }
    if (!this.data) return {};

    const adjustmentsCount: Record<string, number> = {};

    this.data.forEach((conversation: ConversationData) => {
      Object.values(conversation.mapping || {}).forEach(
        (node: ConversationNode) => {
          if (node?.message?.author?.role === "assistant") {
            const modelAdjustments =
              node.message.metadata?.model_adjustments || [];
            modelAdjustments.forEach((adjustment: string) => {
              adjustmentsCount[adjustment] =
                (adjustmentsCount[adjustment] || 0) + 1;
            });
          }
        }
      );
    });

    return adjustmentsCount;
  }

  // Group C: Time & Activity Analysis
  public getDateWiseActivity(): Record<
    string,
    { totalMessages: number; totalConversations: number }
  > {
    // Return cached result if available from metrics cache
    if (this._metricsCache?.dateWiseActivity !== undefined) {
      return this._metricsCache.dateWiseActivity;
    }

    // Return cached result if available
    if (this._dateWiseActivityCache !== null) {
      return this._dateWiseActivityCache;
    }

    if (!this.data) return {};

    // Compute and cache the result
    const dateWiseActivity: Record<
      string,
      { totalMessages: number; totalConversations: number }
    > = {};

    this.data.forEach((conversation) => {
      const conversationDate = this.getUTCDateString(conversation.create_time);
      if (conversationDate) {
        if (!dateWiseActivity[conversationDate]) {
          dateWiseActivity[conversationDate] = {
            totalMessages: 0,
            totalConversations: 0,
          };
        }
        dateWiseActivity[conversationDate].totalConversations++;
      }

      Object.values(conversation.mapping || {}).forEach((node) => {
        const messageDate = this.getUTCDateString(node?.message?.create_time);
        if (messageDate) {
          if (!dateWiseActivity[messageDate]) {
            dateWiseActivity[messageDate] = {
              totalMessages: 0,
              totalConversations: 0,
            };
          }
          dateWiseActivity[messageDate].totalMessages++;
        }
      });
    });

    // Cache the result
    this._dateWiseActivityCache = dateWiseActivity;
    return dateWiseActivity;
  }

  public getMostChattyDay(): { date: string; count: number } {
    if (this._metricsCache?.mostChattyDay !== undefined) {
      return this._metricsCache.mostChattyDay;
    }

    // Use cached date-wise activity
    const dateWiseActivity = this.getDateWiseActivity();

    let mostChattyDay = "";
    let maxCount = 0;
    for (const [date, activity] of Object.entries(dateWiseActivity)) {
      if (activity.totalMessages > maxCount) {
        maxCount = activity.totalMessages;
        mostChattyDay = date;
      }
    }
    return {
      date: mostChattyDay,
      count: maxCount,
    };
  }

  public getAverageDailyMessageCount(): number {
    if (this._metricsCache?.averageDailyMessageCount !== undefined) {
      return this._metricsCache.averageDailyMessageCount;
    }

    // Use cached date-wise activity
    const dateWiseActivity = this.getDateWiseActivity();

    const totalDays = Object.values(dateWiseActivity).filter(
      (activity) => activity.totalMessages > 0
    ).length;

    if (totalDays === 0) return 0;

    const totalMessagesCounted = Object.values(dateWiseActivity).reduce(
      (sum, activity) => sum + activity.totalMessages,
      0
    );

    return totalMessagesCounted / totalDays;
  }

  public getShiftWiseMessageCount(): {
    shifts: Record<string, number>;
    totalShiftMessages: number;
  } {
    if (this._metricsCache?.shiftWiseMessageCount !== undefined) {
      return this._metricsCache.shiftWiseMessageCount;
    }
    if (!this.data)
      return {
        shifts: {
          morning: 0,
          afternoon: 0,
          evening: 0,
          night: 0,
          unspecified: 0,
        },
        totalShiftMessages: 0,
      };

    const shifts = {
      morning: 0, // 6 AM to 12 PM
      afternoon: 0, // 12 PM to 5 PM
      evening: 0, // 5 PM to 9 PM
      night: 0, // 9 PM to 6 AM
      unspecified: 0, // For messages without timestamps
    };

    let totalShiftMessages = 0;
    this.data.forEach((conversation) => {
      Object.values(conversation.mapping || {}).forEach((node) => {
        if (node.message !== null) {
          const hour = this.getLocalHour(node.message.create_time);

          if (hour !== null) {
            if (hour >= 6 && hour < 12) {
              shifts.morning++;
            } else if (hour >= 12 && hour < 17) {
              shifts.afternoon++;
            } else if (hour >= 17 && hour < 21) {
              shifts.evening++;
            } else {
              shifts.night++;
            }

            totalShiftMessages++;
          } else {
            shifts.unspecified++;
          }
        }
      });
    });
    return {
      shifts,
      totalShiftMessages,
    };
  }

  public getLongestStreak(): number {
    if (this._metricsCache?.longestStreak !== undefined) {
      return this._metricsCache.longestStreak;
    }

    const dateWiseActivity = this.getDateWiseActivity();

    // Only consider dates where user actually sent messages
    const activeDates = Object.keys(dateWiseActivity)
      .filter((date) => dateWiseActivity[date].totalMessages > 0)
      .sort();

    if (activeDates.length === 0) return 0;

    let longestStreak = 1;
    let currentStreak = 1;

    for (let i = 1; i < activeDates.length; i++) {
      const prevDate = this.parseUTCDateString(activeDates[i - 1]);
      const currDate = this.parseUTCDateString(activeDates[i]);
      const diffDays = Math.floor(
        (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays === 1) {
        currentStreak++;
        longestStreak = Math.max(longestStreak, currentStreak);
      } else {
        currentStreak = 1;
      }
    }

    return longestStreak;
  }

  public getLongestBreak(): number {
    if (this._metricsCache?.longestBreak !== undefined) {
      return this._metricsCache.longestBreak;
    }

    const dateWiseActivity = this.getDateWiseActivity();

    // Only consider dates where user actually sent messages
    const activeDates = Object.keys(dateWiseActivity)
      .filter((date) => dateWiseActivity[date].totalMessages > 0)
      .sort();

    if (activeDates.length <= 1) return 0;

    let longestBreak = 0;

    for (let i = 1; i < activeDates.length; i++) {
      const prevDate = this.parseUTCDateString(activeDates[i - 1]);
      const currDate = this.parseUTCDateString(activeDates[i]);
      const diffDays =
        Math.floor(
          (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
        ) - 1;

      longestBreak = Math.max(longestBreak, diffDays);
    }

    return longestBreak;
  }

  // Group D: Content & Media Analysis
  public getDALLEImageCount(): number {
    if (this._metricsCache?.dalleImageCount !== undefined) {
      return this._metricsCache.dalleImageCount;
    }
    if (!this.data) return 0;

    const dalleGizmoId = "g-2fkFE8rbu";
    let dalleImageCount = 0;

    this.data.forEach((conversation) => {
      Object.values(conversation.mapping || {}).forEach((node) => {
        if (
          node?.message?.author?.role === "assistant" &&
          node?.message?.metadata?.gizmo_id === dalleGizmoId
        ) {
          if (
            node.message.content &&
            node.message.content.parts &&
            Array.isArray(node.message.content.parts)
          ) {
            const parts = node.message.content.parts;
            if (
              parts.some(
                (part) =>
                  typeof part === "string" &&
                  part.toLowerCase().includes("prompt")
              )
            ) {
              dalleImageCount++;
            }
          }
        }
      });
    });

    return dalleImageCount;
  }

  public getDALLEImageCountWithoutGizmo(): number {
    if (this._metricsCache?.dalleImageCountWithoutGizmo !== undefined) {
      return this._metricsCache.dalleImageCountWithoutGizmo;
    }
    if (!this.data) return 0;

    let dalleImageCount = 0;

    this.data.forEach((conversation) => {
      Object.values(conversation.mapping || {}).forEach((node) => {
        if (
          node?.message?.author?.role === "tool" &&
          node?.message?.author?.name === "dalle.text2im"
        ) {
          if (
            node.message.content &&
            node.message.content.parts &&
            Array.isArray(node.message.content.parts)
          ) {
            const parts = node.message.content.parts;
            const dallePart = parts.find(
              (part) =>
                part &&
                typeof part === "object" &&
                part.metadata &&
                part.metadata.dalle &&
                part.metadata.dalle.gen_id &&
                part.metadata.dalle.prompt
            );
            if (dallePart) {
              dalleImageCount++;
            }
          }
        }
      });
    });

    return dalleImageCount;
  }

  public getPictureV2ImageCount(): number {
    if (this._metricsCache?.pictureV2ImageCount !== undefined) {
      return this._metricsCache.pictureV2ImageCount;
    }
    if (!this.data) return 0;

    const pictureV2ToolName = "t2uay3k.sj1i4kz";
    let pictureV2ImageCount = 0;

    this.data.forEach((conversation) => {
      Object.values(conversation.mapping || {}).forEach((node) => {
        if (
          node?.message?.author?.role === "tool" &&
          node?.message?.author?.name === pictureV2ToolName
        ) {
          if (
            node.message.content &&
            node.message.content.parts &&
            Array.isArray(node.message.content.parts)
          ) {
            const parts = node.message.content.parts;
            const imageParts = parts.filter(
              (part) =>
                part &&
                typeof part === "object" &&
                part.content_type === "image_asset_pointer" &&
                part.metadata &&
                (part.metadata.dalle || part.metadata.generation)
            );
            pictureV2ImageCount += imageParts.length;
          }
        }
      });
    });

    return pictureV2ImageCount;
  }

  public getTotalVoiceMessages(): number {
    if (this._metricsCache?.totalVoiceMessages !== undefined) {
      return this._metricsCache.totalVoiceMessages;
    }
    if (!this.data) return 0;

    let totalVoiceMessages = 0;
    this.data.forEach((conversation) => {
      Object.values(conversation.mapping || {}).forEach((node) => {
        if (node?.message) {
          const isVoiceMessage =
            node.message.metadata?.voice_mode_message === true ||
            (node.message.content?.content_type === "multimodal_text" &&
              Array.isArray(node.message.content.parts) &&
              node.message.content.parts.some(
                (part) =>
                  typeof part === "object" &&
                  part !== null &&
                  (part.content_type === "audio_asset_pointer" ||
                    part.content_type ===
                      "real_time_user_audio_video_asset_pointer")
              ));

          if (isVoiceMessage) {
            totalVoiceMessages++;
          }
        }
      });
    });
    return totalVoiceMessages;
  }

  public getRoleBasedVoiceMessageCount(): Record<string, number> {
    if (this._metricsCache?.roleBasedVoiceMessageCount !== undefined) {
      return this._metricsCache.roleBasedVoiceMessageCount;
    }
    if (!this.data) return { user: 0, assistant: 0 };

    const roleVoiceCount: Record<string, number> = {
      user: 0,
      assistant: 0,
    };

    this.data.forEach((conversation) => {
      Object.values(conversation.mapping || {}).forEach((node) => {
        if (node?.message) {
          const role = node.message.author?.role;

          const isVoiceMessage =
            node.message.metadata?.voice_mode_message === true ||
            (node.message.content?.content_type === "multimodal_text" &&
              Array.isArray(node.message.content.parts) &&
              node.message.content.parts.some(
                (part) =>
                  typeof part === "object" &&
                  part !== null &&
                  (part.content_type === "audio_asset_pointer" ||
                    part.content_type ===
                      "real_time_user_audio_video_asset_pointer")
              ));

          if (isVoiceMessage && (role === "user" || role === "assistant")) {
            roleVoiceCount[role]++;
          }
        }
      });
    });

    return roleVoiceCount;
  }

  public getAssistantGeneratedCodeBlockCount(): Record<string, number> {
    if (this._metricsCache?.assistantGeneratedCodeBlockCount !== undefined) {
      return this._metricsCache.assistantGeneratedCodeBlockCount;
    }
    if (!this.data) return {};

    const codeBlockCount: Record<string, number> = {};
    const codeBlockRegex = /```(\w+)/g;

    for (const conversation of this.data) {
      for (const node of Object.values(conversation?.mapping ?? {})) {
        const message = node?.message;
        if (message?.author?.role !== "assistant") continue;
        if (!Array.isArray(message.content?.parts)) continue;

        for (const part of message.content.parts) {
          if (typeof part !== "string") continue;

          for (const match of part.matchAll(codeBlockRegex)) {
            const lang = match[1] || "unknown";
            codeBlockCount[lang] = (codeBlockCount[lang] || 0) + 1;
          }
        }
      }
    }

    return codeBlockCount;
  }

  public getCanvasCodeBlockCount(): {
    total: number;
    byLanguage: { [lang: string]: number };
  } {
    if (this._metricsCache?.canvasCodeBlockCount !== undefined) {
      return this._metricsCache.canvasCodeBlockCount;
    }
    if (!this.data) return { total: 0, byLanguage: {} };

    const canvasCodeBlockCount = {
      total: 0,
      byLanguage: {} as { [lang: string]: number },
    };

    for (const conversation of this.data) {
      const mapping = conversation.mapping ?? {};

      for (const node of Object.values(mapping)) {
        const role = node?.message?.author?.role;
        if (role !== "tool") continue;

        const textdoc_type = node?.message?.metadata?.canvas?.textdoc_type;

        if (textdoc_type?.startsWith("code/")) {
          canvasCodeBlockCount.total++;
          const lang = textdoc_type.split("/").pop() as string;
          canvasCodeBlockCount.byLanguage[lang] =
            (canvasCodeBlockCount.byLanguage[lang] || 0) + 1;
        }
      }
    }
    return canvasCodeBlockCount;
  }

  // Group E: User Interaction Analysis
  public getUserGratitudeCount(): number {
    if (this._metricsCache?.userGratitudeCount !== undefined) {
      return this._metricsCache.userGratitudeCount;
    }
    if (!this.data) return 0;

    let count = 0;

    for (const conversation of this.data) {
      const mapping = conversation.mapping ?? {};

      for (const node of Object.values(mapping)) {
        if (node?.message?.author?.role !== "user") continue;

        const parts = node.message.content?.parts;
        if (!Array.isArray(parts)) continue;

        for (const part of parts) {
          if (typeof part !== "string" || part.length === 0) continue;

          const matches = part.match(ChatGPTDataAnalysis.gratitudeRegex);
          if (matches) count += matches.length;
        }
      }
    }

    return count;
  }

  public getAICorrectionCount(): number {
    if (this._metricsCache?.aiCorrectionCount !== undefined) {
      return this._metricsCache.aiCorrectionCount;
    }
    if (!this.data) return 0;

    let correctionCount = 0;

    for (const conversation of this.data) {
      const mapping = conversation.mapping ?? {};

      for (const node of Object.values(mapping)) {
        const message = node?.message;

        if (message?.author?.role !== "user") continue;
        if (!message.content?.parts?.length) continue;

        const parts = message.content.parts;
        let content = "";
        for (const p of parts) {
          if (typeof p === "string") content += p + " ";
        }

        if (!this.isUserCorrection(content)) continue;

        const childId = node.children?.[0];
        if (!childId) continue;

        const assistantNode = mapping[childId];
        const assistantMessage = assistantNode?.message;

        if (
          assistantMessage?.author?.role === "assistant" &&
          assistantMessage.content?.parts
        ) {
          const assistantParts = assistantMessage.content.parts
            .filter((part): part is string => typeof part === "string")
            .join(" ");

          if (ChatGPTDataAnalysis.aiCorrectionRegex.test(assistantParts)) {
            correctionCount++;
          }
        }
      }
    }

    return correctionCount;
  }

  public getUserAttachmentMimeTypeCount(): Record<string, number> {
    if (this._metricsCache?.userAttachmentMimeTypeCount !== undefined) {
      return this._metricsCache.userAttachmentMimeTypeCount;
    }
    if (!this.data) return {};

    const mimeTypeCount: Record<string, number> = {};

    for (const conversation of this.data) {
      const mapping = conversation.mapping ?? {};

      for (const node of Object.values(mapping)) {
        const message = node?.message;
        if (message?.author?.role !== "user") continue;

        const attachments = message.metadata?.attachments;
        if (!Array.isArray(attachments)) continue;

        for (const attachment of attachments) {
          const mimeType = attachment?.mime_type;
          if (mimeType) {
            mimeTypeCount[mimeType] = (mimeTypeCount[mimeType] || 0) + 1;
          }
        }
      }
    }

    return mimeTypeCount;
  }

  public getUserSystemHintsCount(): Record<string, number> {
    if (this._metricsCache?.userSystemHintsCount !== undefined) {
      return this._metricsCache.userSystemHintsCount;
    }
    if (!this.data) return {};

    const systemHintsCount: Record<string, number> = {};

    this.data.forEach((conversation) => {
      const mapping = conversation.mapping ?? {};

      for (const node of Object.values(mapping)) {
        const message = node?.message;
        if (!message) continue;

        if (message.author?.role !== "user") continue;

        const systemHints = message.metadata?.system_hints;
        if (!Array.isArray(systemHints)) continue;

        systemHints.forEach((hint: string) => {
          if (typeof hint === "string") {
            systemHintsCount[hint] = (systemHintsCount[hint] || 0) + 1;
          }
        });
      }
    });

    return systemHintsCount;
  }

  public getCustomInstructionMessageCount(): number {
    if (this._metricsCache?.customInstructionMessageCount !== undefined) {
      return this._metricsCache.customInstructionMessageCount;
    }
    if (!this.data) return 0;

    return this.data.reduce((count, conversation) => {
      const nodes = Object.values(conversation?.mapping ?? {});
      return (
        count +
        nodes.filter(
          (node) =>
            node?.message?.author?.role === "user" &&
            node?.message?.metadata?.is_user_system_message === true
        ).length
      );
    }, 0);
  }

  public getUserTargetedReplyCount(): number {
    if (this._metricsCache?.userTargetedReplyCount !== undefined) {
      return this._metricsCache.userTargetedReplyCount;
    }
    if (!this.data) return 0;

    return this.data.reduce((count, conversation) => {
      return (
        count +
        Object.values(conversation.mapping || {}).filter(
          (node) =>
            node.message?.author?.role === "user" &&
            node.message?.metadata?.targeted_reply
        ).length
      );
    }, 0);
  }

  // Group F: Advanced/Misc Analysis
  public getMonthlyModelWiseTokenUsage(): MonthlyUsage {
    if (this._metricsCache?.monthlyModelWiseTokenUsage !== undefined) {
      return this._metricsCache.monthlyModelWiseTokenUsage;
    }
    if (!this.data) return {};

    const monthlyUsage: MonthlyUsage = {};
    const monthNames = [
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

    for (const conversation of this.data) {
      const mapping = conversation?.mapping ?? {};

      for (const node of Object.values(mapping)) {
        const message = node?.message;

        // Guard clauses
        if (!message?.create_time || !Array.isArray(message.content?.parts)) {
          continue;
        }

        const role = message.author?.role;
        if (role !== "user" && role !== "assistant") {
          continue;
        }

        // Extract and count tokens
        const messageText = message.content.parts
          .filter((part): part is string => typeof part === "string")
          .join(" ");

        const tokenCount = this.tokenCounter.countTokens(messageText);
        if (tokenCount === 0) {
          continue;
        }

        // Get time and model metadata using local timezone
        const month = this.getLocalMonth(message.create_time);
        const year = this.getLocalFullYear(message.create_time);

        if (month === null || year === null) {
          continue;
        }

        const monthYear = `${monthNames[month]}-${year.toString().slice(-2)}`;
        const modelSlug = this.getModelSlug(message, node, mapping);

        // Initialize nested structure
        monthlyUsage[monthYear] ??= {};
        monthlyUsage[monthYear][modelSlug] ??= {
          userTokens: 0,
          assistantTokens: 0,
        };

        // Accumulate tokens
        if (role === "user") {
          monthlyUsage[monthYear][modelSlug].userTokens += tokenCount;
        } else {
          monthlyUsage[monthYear][modelSlug].assistantTokens += tokenCount;
        }
      }
    }

    return monthlyUsage;
  }

  public getWeeklyModelUsage(): Array<{
    weekKey: string;
    date: Date;
    modelUsage: Record<string, number>;
  }> {
    // Return cached result if available
    if (this._metricsCache?.weeklyModelUsage !== undefined) {
      return this._metricsCache.weeklyModelUsage;
    }

    if (!this.data) return [];

    const weeklyUsage: Record<string, Record<string, number>> = {};
    const weekDates: Record<string, Date> = {};

    for (const conversation of this.data) {
      const mapping = conversation?.mapping ?? {};

      for (const node of Object.values(mapping)) {
        const message = node?.message;

        // Guard clauses kept in sync with getMonthlyModelWiseTokenUsage
        if (!message?.create_time || !Array.isArray(message.content?.parts)) {
          continue;
        }

        const role = message.author?.role;
        if (role !== "user" && role !== "assistant") {
          continue;
        }

        // Convert timestamp once and skip invalid dates
        const messageDateObj = this.timestampToDate(message.create_time);
        if (!messageDateObj) continue;

        // Calculate week start (Monday) using local date
        const dayOfWeek = messageDateObj.getDay(); // 0 = Sunday, 1 = Monday, etc.
        const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Days to subtract to get to Monday

        const weekStartDate = new Date(messageDateObj);
        weekStartDate.setDate(weekStartDate.getDate() + diff);
        weekStartDate.setHours(0, 0, 0, 0);

        // Create week key in YYYY-MM-DD format using local date
        const weekYear = weekStartDate.getFullYear();
        const weekMonth = weekStartDate.getMonth() + 1;
        const weekDay = weekStartDate.getDate();
        const weekKey = `${weekYear}-${String(weekMonth).padStart(
          2,
          "0"
        )}-${String(weekDay).padStart(2, "0")}`;

        // Store the actual Date object
        weekDates[weekKey] ??= weekStartDate;

        // Extract model name for this message
        const modelSlug = this.getModelSlug(message, node, mapping);

        // Skip if model slug is unknown
        if (modelSlug === "unknown") {
          continue;
        }

        // Initialize nested structure
        weeklyUsage[weekKey] ??= {};
        weeklyUsage[weekKey][modelSlug] =
          (weeklyUsage[weekKey][modelSlug] || 0) + 1;
      }
    }

    // Convert aggregated data into a sorted array (using stored Date objects)
    const result = Object.entries(weeklyUsage)
      .map(([weekKey, modelUsage]) => ({
        weekKey,
        date: weekDates[weekKey],
        modelUsage,
      }))
      .sort((a, b) => a.date.getTime() - b.date.getTime());

    // Cache the result if metrics cache exists
    if (this._metricsCache) {
      this._metricsCache.weeklyModelUsage = result;
    }

    return result;
  }

  public getToolNameCount(): Record<string, number> {
    if (this._metricsCache?.toolNameCount !== undefined) {
      return this._metricsCache.toolNameCount;
    }
    if (!this.data) return {};

    const toolNameCount: Record<string, number> = {};

    this.data.forEach((conversation) => {
      Object.values(conversation.mapping || {}).forEach((node) => {
        if (
          node?.message?.author?.role === "tool" &&
          node.message.author.name
        ) {
          const toolName = node.message.author.name;
          toolNameCount[toolName] = (toolNameCount[toolName] || 0) + 1;
        }
      });
    });

    return toolNameCount;
  }

  public getFinishDetailsTypeCount(): Record<string, number> {
    if (this._metricsCache?.finishDetailsTypeCount !== undefined) {
      return this._metricsCache.finishDetailsTypeCount;
    }
    if (!this.data) return {};

    const finishDetailsTypeCount: Record<string, number> = {};

    this.data.forEach((conversation: ConversationData) => {
      Object.values(conversation.mapping || {}).forEach(
        (node: ConversationNode) => {
          const finishType = node?.message?.metadata?.finish_details?.type;
          if (finishType) {
            finishDetailsTypeCount[finishType] =
              (finishDetailsTypeCount[finishType] || 0) + 1;
          }
        }
      );
    });

    return finishDetailsTypeCount;
  }

  public getContentReferenceTypes(): Record<string, number> {
    if (this._metricsCache?.contentReferenceTypes !== undefined) {
      return this._metricsCache.contentReferenceTypes;
    }
    if (!this.data) return {};

    const typeCount: Record<string, number> = {};

    for (const conversation of this.data) {
      const mapping = conversation.mapping ?? {};

      for (const node of Object.values(mapping)) {
        const references = node?.message?.metadata?.content_references;
        if (!Array.isArray(references)) continue;

        for (const ref of references) {
          const refType = ref?.type;
          if (refType) {
            typeCount[refType] = (typeCount[refType] || 0) + 1;
          }
        }
      }
    }

    return typeCount;
  }

  public getRecipientCount(): Record<string, number> {
    if (this._metricsCache?.recipientCount !== undefined) {
      return this._metricsCache.recipientCount;
    }
    if (!this.data) return {};

    const recipientCount: Record<string, number> = {};

    for (const conversation of this.data) {
      const mapping = conversation.mapping ?? {};

      for (const node of Object.values(mapping)) {
        const recipient = node?.message?.recipient;
        if (typeof recipient === "string" && recipient.trim() !== "") {
          recipientCount[recipient] = (recipientCount[recipient] || 0) + 1;
        }
      }
    }

    return recipientCount;
  }

  public getEmDashCount(): number {
    if (this._metricsCache?.emDashCount !== undefined) {
      return this._metricsCache.emDashCount;
    }
    if (!this.data) return 0;

    let emDashCount = 0;
    // Match em-dash characters: — (U+2014)
    const emDashRegex = /—/g;

    for (const conversation of this.data) {
      const mapping = conversation.mapping ?? {};

      for (const node of Object.values(mapping)) {
        const message = node?.message;

        // Only count em-dashes from assistant messages
        if (message?.author?.role !== "assistant") continue;
        if (!Array.isArray(message.content?.parts)) continue;

        for (const part of message.content.parts) {
          if (typeof part !== "string") continue;

          // Count all em-dashes in this part
          const matches = part.match(emDashRegex);
          if (matches) {
            emDashCount += matches.length;
          }
        }
      }
    }

    return emDashCount;
  }

  // Lifecycle Methods
  /**
   * Computes metrics based on the processing mode and caches them, then frees raw data from memory.
   * Call this after analysis is complete to optimize memory usage.
   * @param mode - 'normal' or 'detailed' processing mode
   */
  public computeAllMetrics(mode: "normal" | "detailed" = "detailed"): void {
    if (!this.data) {
      return; // Already computed and freed
    }

    // Metrics used in BOTH modes or NORMAL mode
    const commonMetrics = {
      totalConversations: this.getTotalConversations(),
      totalMessages: this.getTotalMessages(),
      roleBasedMessageCount: this.getRoleBasedMessageCount(),
      roleBasedVoiceMessageCount: this.getRoleBasedVoiceMessageCount(),
      totalVoiceMessages: this.getTotalVoiceMessages(),
      averageDailyMessageCount: this.getAverageDailyMessageCount(),
      shiftWiseMessageCount: this.getShiftWiseMessageCount(),
      mostChattyDay: this.getMostChattyDay(),
      dateWiseActivity: this.getDateWiseActivity(),
      dalleImageCount: this.getDALLEImageCount(),
      dalleImageCountWithoutGizmo: this.getDALLEImageCountWithoutGizmo(),
      pictureV2ImageCount: this.getPictureV2ImageCount(),
      assistantGeneratedCodeBlockCount:
        this.getAssistantGeneratedCodeBlockCount(),
      canvasCodeBlockCount: this.getCanvasCodeBlockCount(),
      toolNameCount: this.getToolNameCount(),
      totalGPTsConversations: this.getTotalGPTsConversations(),
      totalUniqueProjects: this.getTotalUniqueProjects(),
      modelWiseMessageCount: this.getModelWiseMessageCount(),
      finishDetailsTypeCount: this.getFinishDetailsTypeCount(),
      userTargetedReplyCount: this.getUserTargetedReplyCount(),
      weeklyModelUsage: this.getWeeklyModelUsage(),
      emDashCount: this.getEmDashCount(),
    };

    // Metrics used ONLY in DETAILED mode
    const detailedMetrics =
      mode === "detailed"
        ? {
            longestStreak: this.getLongestStreak(),
            longestBreak: this.getLongestBreak(),
            userAttachmentMimeTypeCount: this.getUserAttachmentMimeTypeCount(),
            requestedModelCount: this.getRequestedModelCount(),
            userSystemHintsCount: this.getUserSystemHintsCount(),
            customInstructionMessageCount:
              this.getCustomInstructionMessageCount(),
            contentReferenceTypes: this.getContentReferenceTypes(),
            userGratitudeCount: this.getUserGratitudeCount(),
            aiCorrectionCount: this.getAICorrectionCount(),
            monthlyModelWiseTokenUsage: this.getMonthlyModelWiseTokenUsage(),
          }
        : {};

    // Combine metrics based on mode
    this._metricsCache = {
      ...commonMetrics,
      ...detailedMetrics,
    };

    // Free raw data from memory
    this.data = null;
    this._dateWiseActivityCache = null;
  }

  public cleanup(): void {
    this.tokenCounter.free();
    this.data = null;
    this._dateWiseActivityCache = null;
    this._metricsCache = null;
  }
}
