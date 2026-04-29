import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Users - SoloStack Labs",
};

export default async function UsersSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  let profiles = [];

  if (!q) {
    profiles = await prisma.profile.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { image: true } } },
    });
  } else {
    profiles = await prisma.profile.findMany({
      where: {
        OR: [
          { username: { contains: q, mode: "insensitive" } },
          { displayName: { contains: q, mode: "insensitive" } },
          { university: { contains: q, mode: "insensitive" } },
          { major: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 20,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { image: true } } },
    });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 cyber-grid min-h-[calc(100vh-4rem)]">
      <div className="mb-8 animate-fade-in-up">
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
          <span className="text-emerald-400">👥</span> Directory
        </h1>
        <p className="mt-2 text-slate-400">
          Find and connect with other SoloStack Labs learners.
        </p>
      </div>

      <div className="mb-8 animate-fade-in-up delay-100">
        <form className="relative max-w-xl">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            name="q"
            defaultValue={q || ""}
            placeholder="Search by name, username, university, or major..."
            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-12 pr-4 py-3 text-sm text-white focus:ring-2 focus:ring-cyan-500/50 outline-none shadow-lg"
          />
          <button type="submit" className="hidden" />
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up delay-200">
        {profiles.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-500 glass-card rounded-2xl">
            No users found matching "{q}".
          </div>
        ) : (
          profiles.map((profile) => {
            const skills = profile.skills as string[];
            return (
              <Link
                key={profile.id}
                href={`/u/${profile.username}`}
                className="group glass-card rounded-2xl p-6 hover:scale-[1.02] hover:shadow-xl hover:border-cyan-500/30 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  {profile.user.image ? (
                    <Image
                      src={profile.user.image}
                      alt={profile.username}
                      width={48}
                      height={48}
                      className="rounded-xl ring-2 ring-cyan-500/10 group-hover:ring-cyan-500/30 transition-all"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-slate-400 font-bold group-hover:bg-slate-700 transition-colors">
                      {profile.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-white truncate group-hover:text-cyan-300 transition-colors">
                      {profile.displayName || profile.username}
                    </h3>
                    <p className="text-xs text-slate-500 truncate">@{profile.username}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {profile.university && (
                    <p className="text-xs text-slate-300 flex items-center gap-2 truncate">
                      <span className="text-violet-400">🏫</span> {profile.university}
                    </p>
                  )}
                  {profile.major && (
                    <p className="text-xs text-slate-300 flex items-center gap-2 truncate">
                      <span className="text-emerald-400">🎓</span> {profile.major}
                    </p>
                  )}
                </div>

                {skills && skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5 h-6 overflow-hidden">
                    {skills.slice(0, 3).map((skill, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 bg-white/5 border border-white/5 rounded text-[10px] text-slate-400"
                      >
                        {skill}
                      </span>
                    ))}
                    {skills.length > 3 && (
                      <span className="px-2 py-0.5 bg-white/5 border border-white/5 rounded text-[10px] text-slate-400">
                        +{skills.length - 3}
                      </span>
                    )}
                  </div>
                )}
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
