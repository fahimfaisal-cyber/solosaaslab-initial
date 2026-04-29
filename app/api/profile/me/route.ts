import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDemoUser } from "@/lib/demo-user";

export const dynamic = "force-dynamic";

const USERNAME_REGEX = /^[a-z0-9_.]+$/;

const demoProfileFallback = {
  id: "demo-user",
  name: "Student",
  username: "demo_user",
  bio: "Demo user profile",
};

export async function GET() {
  try {
    // TODO: Re-enable Auth.js authentication before production.
    const demoUser = await ensureDemoUser();

    const profile = await prisma.profile.findUnique({
      where: { userId: demoUser.id },
      include: {
        user: {
          select: { image: true, name: true, email: true },
        },
      },
    });

    if (!profile) {
      return NextResponse.json(demoProfileFallback);
    }

    return NextResponse.json({ profile });
  } catch (error: any) {
    console.error("GET /api/profile/me error:", error);
    return NextResponse.json(demoProfileFallback);
  }
}

export async function PUT(request: Request) {
  try {
    const demoUser = await ensureDemoUser();

    const data = await request.json();
    const {
      username,
      displayName,
      bio,
      educationLevel,
      customEducationLevel,
      university,
      degree,
      customDegree,
      major,
      skills,
      profileImage,
      linkedinUrl,
      githubUrl,
      extraLinks,
    } = data;

    // Validate username
    if (!username || username.length < 3 || username.length > 30) {
      return NextResponse.json(
        { error: "Username must be between 3 and 30 characters." },
        { status: 400 }
      );
    }

    if (!USERNAME_REGEX.test(username)) {
      return NextResponse.json(
        {
          error:
            "Username can only contain lowercase letters, numbers, underscores, and dots.",
        },
        { status: 400 }
      );
    }

    // Check if username is taken by someone else
    const existing = await prisma.profile.findUnique({
      where: { username },
    });

    if (existing && existing.userId !== demoUser.id) {
      return NextResponse.json(
        { error: "Username is already taken." },
        { status: 400 }
      );
    }

    // Parse skills into array if it's string
    let parsedSkills = skills;
    if (typeof skills === "string") {
      parsedSkills = skills
        .split(",")
        .map((s: string) => s.trim())
        .filter((s: string) => s.length > 0);
    }

    const profileData = {
      username,
      displayName,
      bio,
      educationLevel,
      customEducationLevel,
      university,
      degree,
      customDegree,
      major,
      skills: parsedSkills,
      profileImage,
      linkedinUrl,
      githubUrl,
      extraLinks,
    };

    const profile = await prisma.profile.upsert({
      where: { userId: demoUser.id },
      update: profileData,
      create: {
        userId: demoUser.id,
        ...profileData,
      },
    });

    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    console.error("PUT /api/profile/me error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
