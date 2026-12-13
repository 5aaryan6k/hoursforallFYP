import "dotenv/config";
import { PrismaClient, UserRole } from "@prisma/client";
import { hashPassword } from "../src/lib/security/password.js";

const prisma = new PrismaClient();

async function main() {
  const demoEmail = "demo@hours.local";
  const adminEmail = "admin@hours.local";

  const demoPasswordHash = await hashPassword("DemoPass123!");
  const adminPasswordHash = await hashPassword("AdminPass123!");

  await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      email: demoEmail,
      passwordHash: demoPasswordHash,
      role: UserRole.USER,
      emailVerified: true,
      profile: {
        create: {
          displayName: "Demo Member",
          bio: "Sample Hours community member.",
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
      emailVerified: true,
      profile: {
        create: {
          displayName: "Platform Admin",
        },
      },
    },
  });

  console.log("Seed completed: demo@hours.local and admin@hours.local ready.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
