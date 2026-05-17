import { NextRequest, NextResponse } from "next/server";
import { anthropic, CLAUDE_MODEL, SYSTEM_PROMPT } from "@/lib/anthropic";
import { createClient } from "@/lib/supabase/server";
import { format, subDays } from "date-fns";

export const runtime = "nodejs";

type ChatBody = {
  message: string;
  module?: "sleep" | "books" | "nutrition" | "activity" | "general";
  history?: { role: "user" | "assistant"; content: string }[];
};

async function buildContext(module: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, context: "" };

  const weekAgo = format(subDays(new Date(), 7), "yyyy-MM-dd");
  const parts: string[] = [];

  if (module === "sleep" || module === "general") {
    const { data } = await supabase
      .from("sleep_entries")
      .select("sleep_date, duration_minutes, quality, notes")
      .gte("sleep_date", weekAgo)
      .order("sleep_date", { ascending: false })
      .limit(7);
    if (data?.length) parts.push("Son 7 günün yuxu məlumatı:\n" + JSON.stringify(data));
  }

  if (module === "nutrition" || module === "general") {
    const { data } = await supabase
      .from("meals")
      .select("meal_date, meal_type, description, calories, protein_g, carbs_g, fat_g")
      .gte("meal_date", weekAgo)
      .order("meal_date", { ascending: false })
      .limit(30);
    if (data?.length) parts.push("Son 7 günün qida qəbulu:\n" + JSON.stringify(data));
  }

  if (module === "activity" || module === "general") {
    const { data } = await supabase
      .from("activities")
      .select("activity_date, type, duration_minutes, steps, distance_km, intensity")
      .gte("activity_date", weekAgo)
      .order("activity_date", { ascending: false });
    if (data?.length) parts.push("Son 7 günün aktivliyi:\n" + JSON.stringify(data));
  }

  if (module === "books" || module === "general") {
    const { data } = await supabase
      .from("books")
      .select("title, author, status, current_page, total_pages, rating")
      .order("created_at", { ascending: false })
      .limit(20);
    if (data?.length) parts.push("Kitab kolleksiyan:\n" + JSON.stringify(data));
  }

  return { user, context: parts.join("\n\n") };
}

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY tapılmadı. .env.local faylına əlavə et." },
      { status: 500 },
    );
  }

  const body = (await req.json()) as ChatBody;
  if (!body.message?.trim()) {
    return NextResponse.json({ error: "Mesaj boşdur" }, { status: 400 });
  }

  const module = body.module ?? "general";
  const { user, context } = await buildContext(module);

  const systemBlocks = [
    { type: "text" as const, text: SYSTEM_PROMPT },
    ...(context
      ? [{ type: "text" as const, text: `İstifadəçinin son data-sı:\n${context}` }]
      : []),
  ];

  const messages = [
    ...(body.history ?? []).map((m) => ({ role: m.role, content: m.content })),
    { role: "user" as const, content: body.message },
  ];

  try {
    const completion = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 1024,
      system: systemBlocks,
      messages,
    });

    const text = completion.content
      .filter((b) => b.type === "text")
      .map((b) => (b as { text: string }).text)
      .join("\n");

    if (user) {
      const supabase = await createClient();
      await supabase.from("ai_messages").insert([
        { user_id: user.id, role: "user", content: body.message, context_module: module },
        { user_id: user.id, role: "assistant", content: text, context_module: module },
      ]);
    }

    return NextResponse.json({ reply: text });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "AI xətası";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
