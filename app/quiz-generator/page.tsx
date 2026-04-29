"use client";

import { useMemo, useRef, useState } from "react";

type QuizQuestion = {
  type: "multiple_choice" | "true_false" | "short_answer";
  question: string;
  options?: string[];
  answer: string;
  explanation: string;
};

type QuizResponse = {
  id: string;
  title: string;
  sourceFileName: string;
  quizType: string;
  difficulty: string;
  questionCount: number;
  questions: QuizQuestion[];
  createdAt: string;
};

const ACCEPTED_TYPES =
  ".pdf,.png,.jpg,.jpeg,.ppt,.pptx,.txt,.md,.csv";

export default function QuizGeneratorPage() {
  // TODO: Re-enable Auth.js authentication before production.
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [quizType, setQuizType] = useState("Mixed");
  const [difficulty, setDifficulty] = useState("Beginner");
  const [questionCount, setQuestionCount] = useState("10");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<QuizResponse | null>(null);
  const [showAnswers, setShowAnswers] = useState(false);

  const canGenerate = useMemo(() => !!file && !isLoading, [file, isLoading]);

  const onFileSelected = (selectedFile: File | null) => {
    setFile(selectedFile);
    setError(null);
  };

  const handleDrop: React.DragEventHandler<HTMLLabelElement> = (event) => {
    event.preventDefault();
    const dropped = event.dataTransfer.files?.[0] ?? null;
    onFileSelected(dropped);
  };

  const handleGenerate = async () => {
    if (!file) {
      setError("Please upload a file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("quizType", quizType);
    formData.append("difficulty", difficulty);
    formData.append("questionCount", questionCount);

    setIsLoading(true);
    setError(null);
    setQuiz(null);
    setShowAnswers(false);

    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate quiz.");
      }

      setQuiz(data.quiz as QuizResponse);
    } catch (err: any) {
      setError(err.message || "Failed to generate quiz.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyQuiz = async () => {
    if (!quiz) return;
    const text = [
      `Title: ${quiz.title}`,
      `Difficulty: ${quiz.difficulty}`,
      "",
      ...quiz.questions.map((q, idx) => {
        const options =
          q.options && q.options.length
            ? `\nOptions:\n${q.options.map((opt) => `- ${opt}`).join("\n")}`
            : "";
        return `${idx + 1}. ${q.question}${options}\nAnswer: ${q.answer}\nExplanation: ${q.explanation}`;
      }),
    ].join("\n\n");

    await navigator.clipboard.writeText(text);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#070b15]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white tracking-tight">Quiz Generator</h1>
          <p className="mt-2 text-slate-400">
            Upload your learning file and generate a custom quiz instantly.
          </p>
        </div>

        <div className="rounded-2xl border border-cyan-500/20 bg-[#0d1220]/80 p-6 shadow-[0_0_40px_rgba(14,165,233,0.08)]">
          <label
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-cyan-500/40 bg-[#0a1020] px-6 py-10 text-center hover:bg-[#0c1429] transition-colors"
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPTED_TYPES}
              className="hidden"
              onChange={(e) => onFileSelected(e.target.files?.[0] ?? null)}
            />
            <p className="text-sm font-medium text-cyan-300">Drag and drop a file here</p>
            <p className="mt-1 text-xs text-slate-400">or click to browse</p>
            <p className="mt-2 text-xs text-slate-500">PDF, PNG, JPG, JPEG, PPT, PPTX, TXT</p>
          </label>

          {file && (
            <p className="mt-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200">
              Uploaded: {file.name}
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm text-slate-300">Quiz Type</label>
              <select
                value={quizType}
                onChange={(e) => setQuizType(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0a1020] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option>Multiple Choice</option>
                <option>True/False</option>
                <option>Short Answer</option>
                <option>Mixed</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0a1020] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">Questions</label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#0a1020] px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="15">15</option>
                <option value="20">20</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 disabled:opacity-50"
            >
              {isLoading ? "Generating..." : "Generate Quiz"}
            </button>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 disabled:opacity-50"
            >
              Regenerate
            </button>
          </div>
        </div>

        {quiz && (
          <div className="mt-8 rounded-2xl border border-violet-500/20 bg-[#0d1220]/80 p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">{quiz.title}</h2>
                <p className="text-sm text-slate-400">
                  {quiz.difficulty} • {quiz.questions.length} questions • Source: {quiz.sourceFileName}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAnswers((v) => !v)}
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200"
                >
                  {showAnswers ? "Hide Answers" : "Show Answers"}
                </button>
                <button
                  type="button"
                  onClick={handleCopyQuiz}
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200"
                >
                  Copy Quiz
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {quiz.questions.map((q, idx) => (
                <div key={`${q.question}-${idx}`} className="rounded-xl border border-white/10 bg-[#0a1020] p-4">
                  <p className="text-sm font-semibold text-white">{idx + 1}. {q.question}</p>
                  {q.options && q.options.length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm text-slate-300">
                      {q.options.map((opt) => (
                        <li key={opt}>- {opt}</li>
                      ))}
                    </ul>
                  )}
                  {showAnswers && (
                    <div className="mt-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
                      <p className="text-sm text-emerald-200"><span className="font-semibold">Answer:</span> {q.answer}</p>
                      <p className="mt-1 text-xs text-emerald-100/90">{q.explanation}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
