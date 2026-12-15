import { NextResponse } from "next/server";
import { z } from "zod";
import { generateAiReply } from "@/lib/ai-client";
import { findBestQaMatch } from "@/lib/qa-matcher";
import {
  createChatMessage,
  createQaEntry,
  getSiteContent,
  incrementQaHits,
  listProducts,
  listQaEntries,
} from "@/lib/repository";

export const dynamic = "force-dynamic";

const assistantRequestSchema = z.object({
  message: z.string().min(1).max(1000),
  sessionId: z.string().min(1).max(120).default("default"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = assistantRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Введите текст вопроса" },
        { status: 400 }
      );
    }

    const userMessage = parsed.data.message.trim();
    const sessionId = parsed.data.sessionId;

    // Step 1: Search approved Q&A entries in database first
    const qaList = await listQaEntries();
    const matchedQa = findBestQaMatch(userMessage, qaList);

    if (matchedQa) {
      await incrementQaHits(matchedQa.id);
      const savedMsg = await createChatMessage({
        sessionId,
        userMessage,
        assistantReply: matchedQa.answer,
        source: "knowledge_base",
        qaEntryId: matchedQa.id,
      });

      return NextResponse.json({
        reply: matchedQa.answer,
        source: "knowledge_base",
        qaEntryId: matchedQa.id,
        messageId: savedMsg.id,
        savedToKnowledgeBase: false,
      });
    }

    // Step 2: Not found in DB -> ask Gemini 3.1 Flash Lite / Groq agent
    const [content, products] = await Promise.all([
      getSiteContent(),
      listProducts(),
    ]);

    const aiResult = await generateAiReply(userMessage, content, products);

    // Step 3: Save both question & generated answer into Q&A DB + chat_messages log
    const createdQa = await createQaEntry({
      question: userMessage,
      answer: aiResult.reply,
      keywords: "",
      source: "ai",
      isApproved: true,
    });

    const savedMsg = await createChatMessage({
      sessionId,
      userMessage,
      assistantReply: aiResult.reply,
      source: aiResult.provider,
      qaEntryId: createdQa.id,
    });

    return NextResponse.json({
      reply: aiResult.reply,
      source: aiResult.provider,
      qaEntryId: createdQa.id,
      messageId: savedMsg.id,
      savedToKnowledgeBase: true,
    });
  } catch (err) {
    console.error("POST /api/assistant error:", err);
    return NextResponse.json(
      { error: "Не удалось обработать запрос ассистента" },
      { status: 500 }
    );
  }
}
