/* eslint-disable @typescript-eslint/no-explicit-any */

// Turns exports from different AI apps into the ChatGPT conversation shape
// that lib/data-analysis.ts already understands, so every card works on them.
//
// Supported:
//   - ChatGPT export: conversations.json, or split files conversations-000.json, -001, ...
//   - Claude export (claude.ai > Settings > Privacy > Export data): conversations.json

export type ExportSource = "chatgpt" | "claude" | "unknown";

export function detectSource(data: unknown): ExportSource {
  if (!Array.isArray(data) || data.length === 0) return "unknown";
  const sample = data.find((c) => c && typeof c === "object") as any;
  if (!sample) return "unknown";
  if (sample.mapping && typeof sample.mapping === "object") return "chatgpt";
  if (Array.isArray(sample.chat_messages)) return "claude";
  return "unknown";
}

function toSeconds(iso: string | null | undefined): number | null {
  if (!iso) return null;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? null : ms / 1000;
}

function claudeMessageText(msg: any): string {
  if (typeof msg?.text === "string" && msg.text.length > 0) return msg.text;
  if (Array.isArray(msg?.content)) {
    return msg.content
      .filter((part: any) => part && part.type === "text" && typeof part.text === "string")
      .map((part: any) => part.text)
      .join("\n");
  }
  return "";
}

// Claude's export doesn't record which model answered, so every reply is tagged "claude".
export function claudeToChatGPT(conversations: any[]): any[] {
  return conversations
    .filter((c) => c && Array.isArray(c.chat_messages))
    .map((conv) => {
      const createTime = toSeconds(conv.created_at) ?? 0;
      const mapping: Record<string, any> = {};
      const rootId = `root-${conv.uuid}`;
      mapping[rootId] = { id: rootId, message: null, parent: null, children: [] };
      let parentId = rootId;

      for (const msg of conv.chat_messages) {
        const role = msg?.sender === "human" ? "user" : msg?.sender === "assistant" ? "assistant" : null;
        if (!role) continue;
        const id = String(msg.uuid ?? `${conv.uuid}-${Object.keys(mapping).length}`);
        const files = [...(msg.attachments ?? []), ...(msg.files ?? [])];
        mapping[id] = {
          id,
          parent: parentId,
          children: [],
          message: {
            id,
            author: { role, name: null, metadata: {} },
            create_time: toSeconds(msg.created_at) ?? createTime,
            update_time: toSeconds(msg.updated_at),
            content: { content_type: "text", parts: [claudeMessageText(msg)] },
            metadata: {
              ...(role === "assistant" ? { model_slug: "claude" } : {}),
              ...(files.length ? { attachments: files.map((f: any) => ({ mime_type: f?.file_type ?? "" })) } : {}),
            },
            status: "finished_successfully",
            end_turn: role === "assistant" ? true : null,
            weight: 1,
            recipient: "all",
            channel: null,
          },
        };
        mapping[parentId].children.push(id);
        parentId = id;
      }

      return {
        id: String(conv.uuid),
        title: conv.name || "Untitled",
        create_time: createTime,
        update_time: toSeconds(conv.updated_at) ?? createTime,
        mapping,
        conversation_template_id: null,
        gizmo_id: null,
        gizmo_type: null,
        is_archived: false,
        default_model_slug: "claude",
        voice: null,
        source: "claude",
      };
    });
}

// Parses one or more uploaded JSON files and returns one merged list of conversations.
export function parseExports(fileContents: string[]): { conversations: any[]; sources: ExportSource[] } {
  const conversations: any[] = [];
  const sources: ExportSource[] = [];
  for (const content of fileContents) {
    const data = JSON.parse(content);
    const source = detectSource(data);
    if (source === "chatgpt") {
      conversations.push(...(data as any[]));
    } else if (source === "claude") {
      conversations.push(...claudeToChatGPT(data as any[]));
    } else {
      throw new Error(
        "One of the files isn't a ChatGPT or Claude conversations export. Upload conversations.json (or conversations-000.json, -001 ...)."
      );
    }
    if (!sources.includes(source)) sources.push(source);
  }
  return { conversations, sources };
}
