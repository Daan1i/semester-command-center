import { NextResponse } from "next/server";

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI Advisor is not configured yet. Add OPENROUTER_API_KEY to your environment." },
      { status: 503 },
    );
  }

  const body = (await request.json()) as {
    messages?: ChatMessage[];
    context?: { courses?: unknown[]; assignments?: unknown[] };
  };
  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json({ error: "Send a message to get started." }, { status: 400 });
  }

  const messages = body.messages.filter(
    (message) =>
      (message.role === "user" || message.role === "assistant") &&
      typeof message.content === "string" &&
      message.content.trim().length > 0,
  );
  if (messages.length === 0 || messages.length !== body.messages.length) {
    return NextResponse.json({ error: "The conversation contains an invalid message." }, { status: 400 });
  }

  const context = JSON.stringify({
    courses: body.context?.courses ?? [],
    assignments: body.context?.assignments ?? [],
  });
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      "X-Title": "Semesterspace",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a supportive academic planning advisor. Use the student's current semester context below to give practical, kind, concise guidance. Never invent school policies or deadlines. Context: ${context}`,
        },
        ...messages,
      ],
    }),
  });

  if (!response.ok) {
    console.error("OpenRouter request failed:", response.status, await response.text());
    return NextResponse.json({ error: "The advisor service couldn't respond. Please try again shortly." }, { status: 502 });
  }

  const result = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const reply = result.choices?.[0]?.message?.content;
  if (!reply) {
    return NextResponse.json({ error: "The advisor returned an empty response. Please try again." }, { status: 502 });
  }

  return NextResponse.json({ reply });
}
