"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function GradientTrace({ className }: { className?: string }) {
  return (
    <div className={cn("relative w-full h-[1px] bg-white/5 overflow-hidden", className)}>
      <motion.div
        initial={{ left: "-10%" }}
        animate={{ left: "110%" }}
        transition={{
          duration: 3,
          ease: "linear",
          repeat: Infinity,
          repeatDelay: 1,
        }}
        className="absolute top-0 h-full w-[20%] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"
      />
    </div>
  );
}
