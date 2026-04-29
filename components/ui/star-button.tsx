"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function StarButton({
  children,
  onClick,
  className,
  href,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  href?: string;
  type?: "button" | "submit" | "reset";
}) {
  const buttonClassName = cn(
    "relative group cursor-pointer inline-flex items-center justify-center rounded-xl bg-gradient-to-b from-slate-800 to-[#0a0e1a] px-6 py-3 font-medium text-white shadow-lg border border-white/10 overflow-hidden",
    className
  );

  const content = (
    <>
      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 via-violet-500/20 to-cyan-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <span className="relative z-10 flex items-center gap-2">{children}</span>
      <div className="absolute inset-x-0 bottom-0 h-px w-full bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
    </>
  );

  if (href) {
    return (
      <Link href={href}>
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={buttonClassName}
          onClick={onClick}
        >
          {content}
        </motion.div>
      </Link>
    );
  }

  return (
    <motion.button
      type={type}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={buttonClassName}
      onClick={onClick}
    >
      {content}
    </motion.button>
  );
}
