import type { Metadata } from "next";

export const metadata: Metadata = { title: "Quiz" };

export default async function QuizPage() {
  // TODO: Re-enable Auth.js authentication before production.

  return (
    <div className="min-h-[calc(100vh-4rem)] cyber-grid flex items-center justify-center">
      <div className="glass-card rounded-2xl p-10 text-center max-w-md mx-4 border border-violet-500/20">
        <div className="text-4xl mb-4">✅</div>
        <h1 className="text-xl font-bold text-white mb-2">Quiz Engine</h1>
        <p className="text-slate-400 text-sm">
          Coming soon — adaptive multiple choice quizzes on IT topics.
        </p>
      </div>
    </div>
  );
}
