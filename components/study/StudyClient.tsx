"use client";

import { useState } from "react";
import { StarButton } from "@/components/ui/star-button";

type StudyItem = {
  id: string;
  inputText: string;
  summary: string;
  keyPoints: string[];
  quiz: { question: string; answer: string }[];
  flashcards: { question: string; answer: string }[];
  createdAt: Date;
};

export default function StudyClient({
  initialHistory,
}: {
  initialHistory: StudyItem[];
}) {
  const [topic, setTopic] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<StudyItem[]>(initialHistory);
  const [activeItem, setActiveItem] = useState<StudyItem | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("Please enter a topic or notes.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setActiveItem(null);

    try {
      const response = await fetch("/api/study/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: topic }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate study materials.");
      }

      const newItem = data.item as StudyItem;
      setHistory([newItem, ...history]);
      setActiveItem(newItem);
      setTopic("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 cyber-grid min-h-[calc(100vh-4rem)]">
      <div className="mb-8 animate-fade-in-up">
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
          <span className="text-cyan-400">⚡</span> AI Study Generator
        </h1>
        <p className="mt-2 text-slate-400">
          Turn any topic or raw notes into structured study materials in seconds.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Input Form & History */}
        <div className="space-y-6 lg:col-span-1 animate-fade-in-up delay-100">
          <div className="glass-card rounded-2xl p-6 shadow-2xl">
            <h2 className="text-lg font-semibold text-white mb-4">New Topic</h2>
            <textarea
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none transition-all"
              rows={5}
              placeholder="E.g., How does the TCP 3-way handshake work?"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isGenerating}
            />
            {error && (
              <p className="mt-3 text-sm text-red-400 bg-red-500/10 p-2 rounded-lg border border-red-500/20">
                {error}
              </p>
            )}
            <div 
              className={isGenerating ? "opacity-50 pointer-events-none mt-4" : "mt-4"}
            >
              <StarButton
                onClick={handleGenerate}
                className="w-full justify-center"
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                  </span>
                ) : (
                  "Generate Study Content"
                )}
              </StarButton>
            </div>
          </div>

          {/* History */}
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500 mb-4">
              History
            </h2>
            {history.length === 0 ? (
              <p className="text-sm text-slate-500 italic">No previous study items.</p>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {history.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveItem(item)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      activeItem?.id === item.id
                        ? "bg-cyan-500/10 border-cyan-500/30 text-white"
                        : "bg-white/5 border-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <p className="text-sm font-medium line-clamp-1">{item.inputText}</p>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Output Display */}
        <div className="lg:col-span-2 animate-fade-in-up delay-200">
          {activeItem ? (
            <div className="space-y-6">
              {/* Summary */}
              <div className="glass-card rounded-2xl p-6 border border-cyan-500/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 text-cyan-400">
                  <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 20 20"><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z"></path></svg>
                </div>
                <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                  <span className="text-cyan-400">📝</span> Summary
                </h2>
                <p className="text-slate-300 leading-relaxed relative z-10 text-sm">
                  {activeItem.summary}
                </p>
              </div>

              {/* Key Points */}
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <span className="text-violet-400">📌</span> Key Points
                </h2>
                <ul className="space-y-3">
                  {activeItem.keyPoints.map((point, idx) => (
                    <li key={idx} className="flex gap-3 text-sm text-slate-300">
                      <span className="mt-0.5 w-1.5 h-1.5 rounded-full bg-violet-400 shrink-0"></span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quiz & Flashcards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Quiz */}
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="text-emerald-400">🎯</span> Quiz
                  </h2>
                  <div className="space-y-4">
                    {activeItem.quiz.map((q, idx) => (
                      <div key={idx} className="bg-slate-900/50 p-4 rounded-xl border border-slate-800">
                        <p className="text-sm font-medium text-white mb-2">Q: {q.question}</p>
                        <p className="text-sm text-emerald-300/90 bg-emerald-500/10 p-2 rounded border border-emerald-500/20">
                          A: {q.answer}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Flashcards */}
                <div className="glass-card rounded-2xl p-6">
                  <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                    <span className="text-amber-400">📇</span> Flashcards
                  </h2>
                  <div className="space-y-4">
                    {activeItem.flashcards.map((f, idx) => (
                      <div key={idx} className="group perspective">
                        <div className="relative preserve-3d group-hover:my-rotate-y-180 w-full duration-700">
                          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 min-h-[120px] flex items-center justify-center text-center">
                            <p className="text-sm font-medium text-white">{f.question}</p>
                          </div>
                          {/* We simulate a basic hover reveal by just showing answer on hover without complex 3D if it gets messy, but a simple text toggle works too */}
                          <div className="absolute inset-0 bg-amber-500/10 backdrop-blur-sm border border-amber-500/30 p-4 rounded-xl flex items-center justify-center text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <p className="text-sm text-amber-100 font-medium">{f.answer}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 glass-card rounded-2xl border-dashed border-2 border-slate-700">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <h3 className="text-lg font-medium text-white mb-2">Ready to learn?</h3>
              <p className="text-sm text-slate-400 max-w-sm">
                Enter a topic on the left and our AI tutor will generate a complete study guide, quiz, and flashcards for you.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
