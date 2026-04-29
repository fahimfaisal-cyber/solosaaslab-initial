"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { Send, Sparkles, BookOpen, Layers, Lightbulb } from "lucide-react";

const SUGGESTIONS = [
  { icon: <BookOpen className="w-4 h-4" />, label: "/explain", desc: "Explain a concept" },
  { icon: <Layers className="w-4 h-4" />, label: "/quiz", desc: "Test my knowledge" },
  { icon: <Sparkles className="w-4 h-4" />, label: "/simplify", desc: "Make it simpler" },
  { icon: <Lightbulb className="w-4 h-4" />, label: "/examples", desc: "Give me examples" },
];

export function AITutor() {
  const [input, setInput] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col items-center">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 mb-6"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <h2 className="text-xl font-semibold text-white tracking-tight">AI Tutor</h2>
      </motion.div>

      <motion.div 
        animate={{
          boxShadow: isFocused 
            ? "0 0 0 1px rgba(34, 211, 238, 0.3), 0 0 40px -10px rgba(34, 211, 238, 0.15)"
            : "0 0 0 1px rgba(255, 255, 255, 0.05), 0 0 0 0 rgba(34, 211, 238, 0)",
        }}
        className="relative w-full bg-[#0a0e1a]/80 backdrop-blur-xl rounded-2xl overflow-hidden transition-shadow duration-300"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
        
        <div className="p-4">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Ask anything about your study..."
            className="w-full bg-transparent text-white placeholder-slate-500 resize-none outline-none text-[15px] leading-relaxed min-h-[100px]"
          />
        </div>

        <div className="flex items-center justify-between px-4 pb-4">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {SUGGESTIONS.map((sug, i) => (
              <button
                key={i}
                onClick={() => setInput(sug.label + " ")}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-medium transition-colors whitespace-nowrap"
              >
                {sug.icon}
                <span className="text-cyan-400">{sug.label}</span>
                <span className="text-slate-500 hidden sm:inline-block ml-1">{sug.desc}</span>
              </button>
            ))}
          </div>

          <button 
            disabled={!input.trim()}
            className="shrink-0 w-10 h-10 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#0a0e1a] flex items-center justify-center transition-colors disabled:opacity-50 disabled:hover:bg-cyan-500 ml-4"
          >
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
