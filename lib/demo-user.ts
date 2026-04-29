import { prisma } from "@/lib/prisma";

export const DEMO_USER = {
  email: "demo@solostack.local",
  name: "Student",
  image: null as string | null,
};

export async function ensureDemoUser() {
  // TODO: Re-enable Auth.js authentication before production.
  return prisma.user.upsert({
    where: { email: DEMO_USER.email },
    update: { name: DEMO_USER.name },
    create: {
      email: DEMO_USER.email,
      name: DEMO_USER.name,
      image: DEMO_USER.image,
    },
  });
}
