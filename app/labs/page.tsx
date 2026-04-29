import type { Metadata } from "next";
import Link from "next/link";
import {
  Shield,
  Globe,
  TerminalSquare,
  Search,
  KeyRound,
  CloudCog,
} from "lucide-react";
import { InteractiveRobotSpline } from "@/components/ui/interactive-3d-robot";

export const metadata: Metadata = {
  title: "Cyber Labs",
  description:
    "Practice networking and cybersecurity concepts in safe, beginner-friendly labs.",
};

const categories = [
  {
    title: "Network Security",
    description: "Start with the TCP 3-way handshake and learn how reliable connections begin.",
    difficulty: "Beginner",
    cta: "Start",
    href: "/labs/tcp-handshake",
    icon: Shield,
  },
  {
    title: "Web Security",
    description: "Explore OWASP basics, request flows, and browser-level defenses.",
    difficulty: "Intermediate",
    cta: "Coming soon",
    href: null,
    icon: Globe,
  },
  {
    title: "Linux Basics",
    description: "Build confidence with shell commands, permissions, and process hygiene.",
    difficulty: "Beginner",
    cta: "Coming soon",
    href: null,
    icon: TerminalSquare,
  },
  {
    title: "Digital Forensics",
    description: "Practice evidence collection, timeline review, and incident reconstruction.",
    difficulty: "Advanced",
    cta: "Coming soon",
    href: null,
    icon: Search,
  },
  {
    title: "Cryptography",
    description: "Learn keys, hashing, and encryption workflows through practical scenarios.",
    difficulty: "Intermediate",
    cta: "Coming soon",
    href: null,
    icon: KeyRound,
  },
  {
    title: "Cloud Security",
    description: "Identify cloud misconfigurations and secure service-to-service access.",
    difficulty: "Advanced",
    cta: "Coming soon",
    href: null,
    icon: CloudCog,
  },
];

export default function LabsPage() {
  // TODO: Re-enable Auth.js authentication before production.
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#070b15]">
      <section className="relative isolate overflow-hidden">
        <div className="relative mx-auto h-[500px] w-full max-w-[1400px] px-4 sm:h-[560px] sm:px-6 lg:h-[600px] lg:px-8">
          <div className="absolute inset-0 rounded-none lg:rounded-3xl">
            <div className="pointer-events-none absolute inset-0 z-0">
              <InteractiveRobotSpline />
            </div>
            <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#060a14] via-[#070d1a]/90 to-[#070d1a]/60" />
            <div className="absolute inset-0 z-[2] bg-[radial-gradient(circle_at_20%_30%,rgba(56,189,248,0.18),transparent_45%),radial-gradient(circle_at_75%_55%,rgba(139,92,246,0.2),transparent_40%)]" />
          </div>

          <div className="relative z-10 flex h-full max-w-2xl flex-col justify-center">
            <span className="inline-flex w-fit rounded-full border border-cyan-400/40 bg-cyan-500/10 px-4 py-1 text-xs font-semibold tracking-wide text-cyan-200">
              SoloStack Labs // Interactive Cyber Training
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Cyber Labs
            </h1>
            <p className="mt-4 max-w-xl text-base text-slate-200 sm:text-lg">
              Practice networking and cybersecurity concepts in safe, beginner-friendly labs.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/labs/tcp-handshake"
                className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/25 hover:opacity-90"
              >
                Start Lab
              </Link>
              <a
                href="#lab-categories"
                className="rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-100 hover:bg-white/10"
              >
                View Challenges
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="lab-categories" className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon;
            const isActive = category.cta === "Start";

            return (
              <article
                key={category.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl shadow-[0_10px_40px_rgba(8,15,35,0.45)]"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="inline-flex rounded-xl border border-cyan-400/30 bg-cyan-500/10 p-2.5 text-cyan-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">
                    {category.difficulty}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-white">{category.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{category.description}</p>

                {category.href ? (
                  <Link
                    href={category.href}
                    className="mt-5 inline-flex rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    {category.cta}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={`mt-5 rounded-lg px-3.5 py-2 text-xs font-semibold ${
                      isActive
                        ? "bg-gradient-to-r from-cyan-500 to-violet-600 text-white"
                        : "border border-white/15 bg-white/5 text-slate-200"
                    }`}
                  >
                    {category.cta}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
