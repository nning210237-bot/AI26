import { NextResponse } from "next/server";
import { buildOSCEGenerationPrompt } from "@/lib/oscePromptEngine";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const prompt = buildOSCEGenerationPrompt({
      title: body.title,
      theme: body.theme,
      level: body.level,
      mode: body.mode || "OSCE",
      stationCount: Number(body.stationCount || 1),
      durationMinutes: Number(body.durationMinutes || 15),
      readingMinutes: Number(body.readingMinutes || 2),
      includeMedia: Boolean(body.includeMedia),
      mediaTypes: body.mediaTypes || [],
      teacherNeeds: body.teacherNeeds || ""
    });

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1",
        input: prompt,
        temperature: 0.2
      })
    });

    const data = await response.json();

    const text =
      data.output_text ||
      data.output?.[0]?.content?.[0]?.text ||
      "";

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { error: "AI回傳內容不是合法JSON", raw: text },
        { status: 422 }
      );
    }

    return NextResponse.json(parsed);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "生成失敗" },
      { status: 500 }
    );
  }
}
