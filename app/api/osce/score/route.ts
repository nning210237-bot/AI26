import { NextResponse } from "next/server";
import {
  buildScoringPrompt,
  calculateScore,
  mapScoreToEPALevel,
  ItemScore,
  ChecklistItem
} from "@/lib/osceScoringEngine";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const checklist: ChecklistItem[] = body.checklist || [];
    const prompt = buildScoringPrompt({
      theme: body.theme,
      level: body.level,
      studentTranscript: body.studentTranscript,
      checklist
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
        temperature: 0
      })
    });

    const data = await response.json();
    const text =
      data.output_text ||
      data.output?.[0]?.content?.[0]?.text ||
      "";

    let aiResult;
    try {
      aiResult = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { error: "AI評分回傳內容不是合法JSON", raw: text },
        { status: 422 }
      );
    }

    const itemScores: ItemScore[] = aiResult.itemScores || [];
    const totalScore = calculateScore(itemScores, checklist);
    const epaLevel = mapScoreToEPALevel(totalScore);

    return NextResponse.json({
      totalScore,
      epaLevel,
      domainScores: aiResult.domainScores || [],
      itemScores,
      strengths: aiResult.strengths || [],
      improvements: aiResult.improvements || [],
      ilp: aiResult.ilp || ""
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "評分失敗" },
      { status: 500 }
    );
  }
}
