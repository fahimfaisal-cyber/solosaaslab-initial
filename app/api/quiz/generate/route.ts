import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { PDFParse } from "pdf-parse";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type QuizQuestion = {
  type: "multiple_choice" | "true_false" | "short_answer";
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
};

type QuizPayload = {
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  questions: QuizQuestion[];
};

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/jpg"]);
const PDF_TYPES = new Set(["application/pdf"]);
const PPT_TYPES = new Set([
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

function toBase64(buffer: Buffer): string {
  return buffer.toString("base64");
}

function coerceText(buffer: Buffer): string {
  return buffer.toString("utf-8");
}

function normalizeQuizType(value: string): string {
  const allowed = new Set(["Multiple Choice", "True/False", "Short Answer", "Mixed"]);
  return allowed.has(value) ? value : "Mixed";
}

function normalizeDifficulty(value: string): "Beginner" | "Intermediate" | "Advanced" {
  if (value === "Intermediate" || value === "Advanced") return value;
  return "Beginner";
}

function normalizeQuestionCount(value: string): number {
  const parsed = Number(value);
  if ([5, 10, 15, 20].includes(parsed)) return parsed;
  return 10;
}

function quizTypeInstruction(quizType: string): string {
  switch (quizType) {
    case "Multiple Choice":
      return "Use only multiple_choice questions with exactly 4 options each.";
    case "True/False":
      return "Use only true_false questions. Use answer as True or False.";
    case "Short Answer":
      return "Use only short_answer questions without options.";
    default:
      return "Use a balanced mix of multiple_choice, true_false, and short_answer questions.";
  }
}

function validateQuizPayload(payload: unknown, expectedCount: number): QuizPayload | null {
  if (!payload || typeof payload !== "object") return null;
  const quiz = payload as QuizPayload;
  if (!quiz.title || !Array.isArray(quiz.questions)) return null;
  if (quiz.questions.length === 0) return null;
  if (quiz.questions.length > expectedCount + 2) return null;
  for (const question of quiz.questions) {
    if (!question.question || !question.answer || !question.explanation) return null;
  }
  return quiz;
}

async function extractTextFromImage(
  model: ReturnType<GoogleGenerativeAI["getGenerativeModel"]>,
  fileBuffer: Buffer,
  mimeType: string
): Promise<string> {
  const prompt = `
Extract all readable learning content from this image.
Return plain text only, preserving key facts, definitions, and steps.
If text is unclear, include only what is confidently readable.
`;

  const result = await model.generateContent([
    prompt,
    { inlineData: { data: toBase64(fileBuffer), mimeType } },
  ]);
  return result.response.text();
}

async function extractTextFromFile(
  fileBuffer: Buffer,
  mimeType: string,
  fileName: string,
  extractorModel: ReturnType<GoogleGenerativeAI["getGenerativeModel"]>
): Promise<string> {
  if (PDF_TYPES.has(mimeType) || fileName.toLowerCase().endsWith(".pdf")) {
    const parser = new PDFParse({ data: fileBuffer });
    const parsed = await parser.getText();
    await parser.destroy();
    return parsed.text ?? "";
  }

  if (IMAGE_TYPES.has(mimeType)) {
    return extractTextFromImage(extractorModel, fileBuffer, mimeType);
  }

  if (mimeType.startsWith("text/") || /\.(txt|md|csv|log)$/i.test(fileName)) {
    return coerceText(fileBuffer);
  }

  if (PPT_TYPES.has(mimeType) || /\.(ppt|pptx)$/i.test(fileName)) {
    // TODO: Add PPT/PPTX extraction support before production.
    throw new Error("PPT/PPTX extraction is not enabled yet. Please upload PDF, image, or text file.");
  }

  throw new Error("Unsupported file type. Please upload PDF, PNG, JPG, JPEG, or text file.");
}

export async function POST(request: Request) {
  try {
    // TODO: Re-enable Auth.js authentication before production.
    const formData = await request.formData();
    const file = formData.get("file");
    const quizType = normalizeQuizType(String(formData.get("quizType") ?? "Mixed"));
    const difficulty = normalizeDifficulty(String(formData.get("difficulty") ?? "Beginner"));
    const questionCount = normalizeQuestionCount(String(formData.get("questionCount") ?? "10"));

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please upload a file." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing. Please configure it in .env.local." },
        { status: 500 }
      );
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    if (!fileBuffer.length) {
      return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const extractorModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const quizModel = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" },
    });

    const extractedText = await extractTextFromFile(
      fileBuffer,
      file.type || "application/octet-stream",
      file.name,
      extractorModel
    );

    const trimmedContent = extractedText.trim().slice(0, 60000);
    if (!trimmedContent) {
      return NextResponse.json(
        { error: "Could not extract readable content from this file." },
        { status: 400 }
      );
    }

    const prompt = `
Act as an expert IT and cybersecurity tutor.
Create a quiz from the uploaded learning content.

Quiz settings:
- Type: ${quizType}
- Difficulty: ${difficulty}
- Question count: ${questionCount}

Rules:
- Questions must come from the uploaded content.
- Use beginner-friendly language.
- If content is IT/cybersecurity related, make examples practical.
- Do not invent facts not found in the file.
- Include explanations for answers.
- ${quizTypeInstruction(quizType)}

Return JSON only using this exact shape:
{
  "title": "Quiz title",
  "difficulty": "Beginner/Intermediate/Advanced",
  "questions": [
    {
      "type": "multiple_choice",
      "question": "...",
      "options": ["A", "B", "C", "D"],
      "answer": "...",
      "explanation": "..."
    }
  ]
}

Learning content:
${trimmedContent}
`;

    const result = await quizModel.generateContent(prompt);
    const text = result.response.text();

    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { error: "Failed to parse Gemini response. Please try again." },
        { status: 500 }
      );
    }

    const quizPayload = validateQuizPayload(parsed, questionCount);
    if (!quizPayload) {
      return NextResponse.json(
        { error: "Gemini returned invalid quiz structure. Please regenerate." },
        { status: 500 }
      );
    }

    const quizData = {
      title: quizPayload.title,
      sourceFileName: file.name,
      quizType,
      difficulty,
      questionCount,
      questions: quizPayload.questions,
    };

    let savedQuiz: {
      id: string;
      title: string;
      sourceFileName: string;
      quizType: string;
      difficulty: string;
      questionCount: number;
      createdAt: Date;
    };

    try {
      savedQuiz = await prisma.quiz.create({ data: quizData });
    } catch (dbError) {
      console.error("Quiz save failed, returning generated quiz only:", dbError);
      savedQuiz = {
        id: "demo-quiz",
        title: quizData.title,
        sourceFileName: quizData.sourceFileName,
        quizType: quizData.quizType,
        difficulty: quizData.difficulty,
        questionCount: quizData.questionCount,
        createdAt: new Date(),
      };
    }

    return NextResponse.json({
      success: true,
      quiz: {
        id: savedQuiz.id,
        title: savedQuiz.title,
        sourceFileName: savedQuiz.sourceFileName,
        quizType: savedQuiz.quizType,
        difficulty: savedQuiz.difficulty,
        questionCount: savedQuiz.questionCount,
        questions: quizPayload.questions,
        createdAt: savedQuiz.createdAt,
      },
    });
  } catch (error: any) {
    console.error("POST /api/quiz/generate error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate quiz." },
      { status: 500 }
    );
  }
}
