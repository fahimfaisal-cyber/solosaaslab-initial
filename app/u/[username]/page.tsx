import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  return {
    title: `${username}'s Profile - SoloStack Labs`,
  };
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  const profile = await prisma.profile.findUnique({
    where: { username },
    include: {
      user: {
        select: { image: true },
      },
    },
  });

  if (!profile) {
    notFound();
  }

  const skills = profile.skills as string[];
  const extraLinks = profile.extraLinks as { platform: string; url: string }[];
  const displayImage = profile.profileImage || profile.user.image;
  
  const displayLevel = profile.educationLevel === "Other" ? profile.customEducationLevel : profile.educationLevel;
  const displayDegree = profile.degree === "Other" ? profile.customDegree : profile.degree;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 cyber-grid min-h-[calc(100vh-4rem)]">
      <div className="glass-card rounded-3xl p-8 relative overflow-hidden animate-fade-in-up">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start">
          <div className="shrink-0">
            {displayImage ? (
              <Image
                src={displayImage}
                alt={profile.username}
                width={120}
                height={120}
                className="rounded-3xl ring-4 ring-cyan-500/30 shadow-2xl shadow-cyan-500/20 object-cover h-[120px] w-[120px]"
              />
            ) : (
              <div className="w-[120px] h-[120px] bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl flex items-center justify-center text-4xl font-bold text-slate-500 ring-4 ring-slate-700">
                {profile.username.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="flex-1 w-full">
            <h1 className="text-3xl font-bold text-white tracking-tight">
              {profile.displayName || profile.username}
            </h1>
            <p className="text-cyan-400 font-medium mt-1">@{profile.username}</p>
            
            {profile.bio && (
              <p className="mt-4 text-slate-300 leading-relaxed max-w-2xl">
                {profile.bio}
              </p>
            )}

            {/* Social Links */}
            <div className="flex flex-wrap gap-3 mt-5">
              {profile.linkedinUrl && (
                <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-[#0077B5]/10 text-[#0077B5] hover:bg-[#0077B5]/20 border border-[#0077B5]/30 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
                  LinkedIn
                </a>
              )}
              {profile.githubUrl && (
                <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-white/5 text-white hover:bg-white/10 border border-white/20 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                  GitHub
                </a>
              )}
              {extraLinks?.map((link, i) => (
                <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="px-3 py-1.5 bg-cyan-500/5 text-cyan-400 hover:bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-xs font-medium flex items-center transition-colors">
                  {link.platform}
                </a>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Education section */}
              {profile.university || displayLevel || displayDegree || profile.major ? (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <span className="text-violet-400">🏫</span> Education
                  </h3>
                  <div className="space-y-2 p-4 glass-card rounded-2xl border border-white/5">
                    {profile.university && (
                      <p className="text-sm font-medium text-white">
                        {profile.university}
                      </p>
                    )}
                    {(displayLevel || displayDegree || profile.major) && (
                      <p className="text-sm text-slate-400">
                        {[displayLevel, displayDegree, profile.major].filter(Boolean).join(" • ")}
                      </p>
                    )}
                  </div>
                </div>
              ) : null}

              {/* Skills section */}
              {skills && skills.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <span className="text-emerald-400">⚡</span> Skills & Interests
                  </h3>
                  <div className="flex flex-wrap gap-2 p-4 glass-card rounded-2xl border border-white/5">
                    {skills.map((skill, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-white/5 text-slate-300 border border-white/10 rounded-lg text-xs font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="mt-12 pt-6 border-t border-white/5 text-center sm:text-left">
               <p className="text-xs text-slate-500">
                 For support or to report this profile, contact: <a href="mailto:editor@solostack.tech" className="text-cyan-400 hover:underline">editor@solostack.tech</a>
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
