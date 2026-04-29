import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");

    if (!q) {
      const profiles = await prisma.profile.findMany({
        take: 50,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { image: true } } },
      });
      return NextResponse.json({ profiles });
    }

    const profiles = await prisma.profile.findMany({
      where: {
        OR: [
          { username: { contains: q, mode: "insensitive" } },
          { displayName: { contains: q, mode: "insensitive" } },
          { university: { contains: q, mode: "insensitive" } },
          { major: { contains: q, mode: "insensitive" } },
          // Note: searching inside JSON array in Prisma Postgres requires specific raw queries or array-contains, 
          // we'll keep it simple and rely on text fields for now to avoid Prisma JSON filtering complexities.
        ],
      },
      take: 50,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { image: true } } },
    });

    return NextResponse.json({ profiles });
  } catch (error: any) {
    console.error("GET /api/users/search error:", error);
    return NextResponse.json({ profiles: [] });
  }
}
