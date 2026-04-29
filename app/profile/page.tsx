import { prisma } from "@/lib/prisma";
import ProfileForm from "@/components/profile/ProfileForm";
import { Metadata } from "next";
import { DEMO_USER, ensureDemoUser } from "@/lib/demo-user";

export const metadata: Metadata = {
  title: "Edit Profile - SoloStack Labs",
};

export default async function ProfilePage() {
  // TODO: Re-enable Auth.js authentication before production.
  const demoUser = await ensureDemoUser();

  const profile = await prisma.profile.findUnique({
    where: { userId: demoUser.id },
  });

  const serializedProfile = profile
    ? {
        ...profile,
        skills: (profile.skills as string[]) || [],
        extraLinks: (profile.extraLinks as { platform: string; url: string }[]) || [],
      }
    : null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8 cyber-grid min-h-[calc(100vh-4rem)]">
      <div className="mb-8 animate-fade-in-up">
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
          <span className="text-violet-400">⚙️</span> Profile Settings
        </h1>
        <p className="mt-2 text-slate-400">
          Customize how you appear to others on SoloStack Labs.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6 md:p-8 animate-fade-in-up delay-100">
        <ProfileForm initialData={serializedProfile} userImage={DEMO_USER.image} />
      </div>
    </div>
  );
}
