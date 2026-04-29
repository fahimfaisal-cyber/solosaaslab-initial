import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { StarButton } from "@/components/ui/star-button";
import { GradientTrace } from "@/components/ui/gradient-trace";
import { AITutor } from "@/components/ui/ai-tutor";
import { DEMO_USER, ensureDemoUser } from "@/lib/demo-user";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your SoloStack Labs learning dashboard.",
};

const quickActions = [
  {
    href: "/study",
    label: "Study Generator",
    description: "Generate AI-powered study notes on any IT topic.",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
    color: "from-cyan-500/20 to-cyan-600/5",
    iconColor: "text-cyan-400",
  },
  {
    href: "/quiz-generator",
    label: "Quiz Generator",
    description: "Upload your own files and generate practice quizzes.",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    color: "from-fuchsia-500/20 to-fuchsia-600/5",
    iconColor: "text-fuchsia-300",
  },
  {
    href: "/labs",
    label: "Cyber Labs",
    description: "Interactive labs: TCP handshake, OSI model & more.",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v18m0 0h10a2 2 0 002-2V9M9 21H5a2 2 0 01-2-2V9m0 0h18" />
      </svg>
    ),
    color: "from-emerald-500/20 to-emerald-600/5",
    iconColor: "text-emerald-400",
  },
  {
    href: "/profile",
    label: "Profile",
    description: "Update your bio, education, and social links.",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    color: "from-violet-500/20 to-violet-600/5",
    iconColor: "text-violet-400",
  },
  {
    href: "/users",
    label: "Users Directory",
    description: "Find and connect with other SoloStack learners.",
    icon: (
      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    color: "from-amber-500/20 to-amber-600/5",
    iconColor: "text-amber-400",
  },
];

export default async function DashboardPage() {
  // TODO: Re-enable Auth.js authentication before production.
  const demoUser = await ensureDemoUser();
  const profile = await prisma.profile.findUnique({
    where: { userId: demoUser.id },
    select: { displayName: true, profileImage: true },
  });

  const displayName = profile?.displayName || DEMO_USER.name || "Student";
  const displayImage = profile?.profileImage || DEMO_USER.image;
  const firstName = displayName.split(" ")[0];
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#0a0e1a]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between animate-fade-in-up">
          <div className="flex items-center gap-4">
            {displayImage ? (
              <Image
                src={displayImage}
                alt={displayName}
                width={56}
                height={56}
                className="rounded-2xl ring-2 ring-cyan-500/30 shadow-lg shadow-cyan-500/10 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-600 text-xl font-bold text-white shadow-lg">
                {firstName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-sm text-slate-500">{greeting},</p>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                {firstName}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">{DEMO_USER.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 self-start sm:self-auto">
            <StarButton href="/study">Generate Study</StarButton>
            <StarButton href="/profile">Edit Profile</StarButton>
          </div>
        </div>

        <GradientTrace className="mb-10" />

        <div className="mb-16">
          <AITutor />
        </div>

        <h2 className="text-xl font-bold text-white tracking-tight mb-6">Explore Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {quickActions.map((action, i) => (
            <SpotlightCard key={i} href={action.href} className="flex flex-col gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br ${action.color} border border-white/5`}>
                <div className={action.iconColor}>{action.icon}</div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">{action.label}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{action.description}</p>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </div>
  );
}
