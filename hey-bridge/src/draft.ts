import Anthropic from "@anthropic-ai/sdk";
import { config } from "./config.js";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  // Resolves ANTHROPIC_API_KEY, ANTHROPIC_AUTH_TOKEN, or an `ant auth login` profile.
  if (!client) client = new Anthropic();
  return client;
}

const SYSTEM_PROMPT = `You draft email replies on behalf of ${config.signature}, who reads mail in HEY.

How you write:
- Match the language of the thread. A Danish email gets a Danish reply.
- Match the register of the thread. Keep a professional thread professional and a casual one casual.
- Be brief. Most replies are two to five sentences. Say the thing and stop.
- Answer every question the sender actually asked. Do not invent commitments, dates, prices, or facts that are not in the thread or in the instruction you were given.
- No filler openers ("I hope this email finds you well") and no restating their message back to them.
- Write plainly. No em-dashes.

When you lack something you need to answer, say so inside the draft in square brackets, for example [need the delivery date], so it is obvious what to fill in before sending.

Output only the body of the reply. No subject line, no "Hi X" if the thread does not use one, no signature block, no commentary about what you wrote, no markdown code fences.`;

export interface DraftParams {
  thread: string;
  instruction?: string;
  tone?: string;
}

function buildUserMessage({ thread, instruction, tone }: DraftParams): string {
  const parts = [
    "Here is the full email thread, most recent message last:",
    "<thread>",
    thread.trim(),
    "</thread>",
  ];

  if (tone?.trim()) {
    parts.push(`Tone for this reply: ${tone.trim()}.`);
  }

  parts.push(
    instruction?.trim()
      ? `What ${config.signature} wants to say: ${instruction.trim()}`
      : `${config.signature} has not said what to reply. Draft the most likely useful reply and mark anything you had to guess in square brackets.`,
  );

  return parts.join("\n\n");
}

/**
 * Streams a reply draft, calling `onText` with each chunk as it arrives, and
 * resolves with the complete draft.
 */
export async function draftReply(
  params: DraftParams,
  onText: (chunk: string) => void,
): Promise<string> {
  const stream = getClient().messages.stream({
    model: config.model,
    max_tokens: 32000,
    system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
    thinking: { type: "adaptive" },
    output_config: { effort: config.effort as "low" | "medium" | "high" | "xhigh" | "max" },
    messages: [{ role: "user", content: buildUserMessage(params) }],
  });

  stream.on("text", onText);

  const message = await stream.finalMessage();

  if (message.stop_reason === "refusal") {
    throw new Error(
      `Claude declined to draft this reply (${message.stop_details?.category ?? "unspecified"}).`,
    );
  }

  return message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("")
    .trim();
}

export function hasCredentials(): boolean {
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) return true;
  try {
    getClient();
    return true;
  } catch {
    return false;
  }
}
