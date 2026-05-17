import { NextRequest, NextResponse } from "next/server";
import { anthropic, CLAUDE_MODEL } from "@/lib/anthropic";

export const runtime = "nodejs";

const ANALYZE_PROMPT = `Sən qida analiz mütəxəssisisən. İstifadəçi yeməyini Azərbaycan dilində təsvir edir.
Yalnız JSON cavab ver, başqa heç nə yazma. Format:
{"calories": int, "protein_g": float, "carbs_g": float, "fat_g": float, "notes": "qısa"}`;

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY yoxdur" }, { status: 500 });
  }

  const { description } = (await req.json()) as { description: string };
  if (!description?.trim()) {
    return NextResponse.json({ error: "Yemək təsviri boşdur" }, { status: 400 });
  }

  try {
    const completion = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 300,
      system: ANALYZE_PROMPT,
      messages: [{ role: "user", content: description }],
    });

    const text = completion.content
      .filter((b) => b.type === "text")
      .map((b) => (b as { text: string }).text)
      .join("");

    const match = text.match(/\{[\s\S]*\}/);
    if (!match) {
      return NextResponse.json({ error: "AI cavabı oxunmadı" }, { status: 500 });
    }
    const parsed = JSON.parse(match[0]);
    return NextResponse.json(parsed);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Analiz xətası";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
