import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { ensureDemoUser } from "@/lib/demo-user";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    // TODO: Re-enable Auth.js authentication before production.
    const demoUser = await ensureDemoUser();

    const { text } = await request.json();
    if (!text || text.trim() === "") {
      return NextResponse.json(
        { error: "Input text is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing. Please configure it in .env.local" },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const prompt = `Act as an expert IT tutor.
Given the following topic or notes, generate:

1. A simple easy-to-understand summary
2. 5 key bullet points
3. 5 quiz questions (with answers)
4. 5 flashcards (Q/A format)

Keep answers clear, beginner-friendly, and structured.

Topic:
${text}

Return JSON strictly following this exact schema structure:
{
  "summary": "string",
  "keyPoints": ["string", "string"],
  "quiz": [
    { "question": "string", "answer": "string" }
  ],
  "flashcards": [
    { "question": "string", "answer": "string" }
  ]
}`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    let parsedData;
    
    try {
      parsedData = JSON.parse(responseText);
    } catch (e) {
      console.error("Failed to parse Gemini response:", responseText);
      return NextResponse.json(
        { error: "Failed to generate structured data from AI" },
        { status: 500 }
      );
    }

    const itemPayload = {
      userId: demoUser.id,
      inputText: text,
      summary: parsedData.summary || "No summary provided.",
      keyPoints: parsedData.keyPoints || [],
      quiz: parsedData.quiz || [],
      flashcards: parsedData.flashcards || [],
    };

    try {
      const studyItem = await prisma.studyItem.create({ data: itemPayload });
      return NextResponse.json({ success: true, item: studyItem });
    } catch (dbError) {
      console.error("Study item save failed, returning generated content only:", dbError);
      return NextResponse.json({
        success: true,
        item: {
          id: "demo-study-item",
          ...itemPayload,
          createdAt: new Date().toISOString(),
        },
      });
    }
  } catch (error: any) {
    console.error("Study Generate API Error:", error);
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
