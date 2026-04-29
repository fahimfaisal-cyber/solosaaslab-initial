import { prisma } from "@/lib/prisma";
import StudyClient from "@/components/study/StudyClient";
import { Metadata } from "next";
import { ensureDemoUser } from "@/lib/demo-user";

export const metadata: Metadata = {
  title: "AI Study Generator - SoloStack Labs",
};

export default async function StudyPage() {
  // TODO: Re-enable Auth.js authentication before production.
  const demoUser = await ensureDemoUser();

  const history = await prisma.studyItem.findMany({
    where: { userId: demoUser.id },
    orderBy: { createdAt: "desc" },
  });

  const serializedHistory = history.map((item) => ({
    id: item.id,
    inputText: item.inputText,
    summary: item.summary,
    keyPoints: item.keyPoints as string[],
    quiz: item.quiz as { question: string; answer: string }[],
    flashcards: item.flashcards as { question: string; answer: string }[],
    createdAt: item.createdAt,
  }));

  return <StudyClient initialHistory={serializedHistory} />;
}
