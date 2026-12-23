import "dotenv/config";
import { CreditTransactionType, PrismaClient, ServiceStatus, UserRole } from "@prisma/client";
import { hashPassword } from "../src/lib/security/password.js";

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { slug: "tech-coding", name: "Tech & Coding", description: "Programming, web development, and software mentoring" },
  { slug: "design-creative", name: "Design & Creative", description: "Graphic design, UI/UX, photography, and media" },
  { slug: "languages", name: "Languages", description: "Conversation practice, writing, and translation" },
  { slug: "academics", name: "Academics & Tutoring", description: "Math, science, and study coaching" },
  { slug: "career", name: "Career & Business", description: "Resume reviews, interview prep, and mentoring" },
  { slug: "practical", name: "Practical & Local", description: "Home repairs, organization, and everyday help" },
];

async function main() {
  for (const category of DEFAULT_CATEGORIES) {
    await prisma.serviceCategory.upsert({
      where: { slug: category.slug },
      update: { name: category.name, description: category.description },
      create: category,
    });
  }

  const demoEmail = "demo@hours.local";
  const adminEmail = "admin@hours.local";

  const demoPasswordHash = await hashPassword("DemoPass123!");
  const adminPasswordHash = await hashPassword("AdminPass123!");

  const demoUser = await prisma.user.upsert({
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
          bio: "Computer Science student sharing Python and web development help.",
          location: "Kathmandu",
          interests: "Backend architecture, UI design, English speaking",
        },
      },
      wallet: {
        create: {
          availableCredits: 5,
          lockedCredits: 0,
          totalEarned: 5,
          totalSpent: 0,
        },
      },
    },
    include: { wallet: true },
  });

  if (demoUser.wallet) {
    await prisma.creditTransaction.upsert({
      where: { idempotencyKey: `seed-init-${demoUser.id}` },
      update: {},
      create: {
        walletId: demoUser.wallet.id,
        userId: demoUser.id,
        type: CreditTransactionType.INITIAL_ALLOCATION,
        amount: 5,
        balanceAfter: 5,
        lockedAfter: 0,
        idempotencyKey: `seed-init-${demoUser.id}`,
        referenceType: "SYSTEM",
        note: "Welcome credit allocation",
      },
    });
  }

  const techCat = await prisma.serviceCategory.findUnique({ where: { slug: "tech-coding" } });
  if (techCat) {
    const existingService = await prisma.service.findFirst({
      where: { providerId: demoUser.id, title: "Python Programming Tutoring" },
    });
    if (!existingService) {
      await prisma.service.create({
        data: {
          providerId: demoUser.id,
          categoryId: techCat.id,
          title: "Python Programming Tutoring",
          description: "1-on-1 Python fundamentals, debugging, and project mentoring.",
          requirements: "Bring your laptop or code snippet you want help with.",
          creditValue: 2,
          durationMinutes: 90,
          availability: "Weekdays 5pm - 8pm",
          status: ServiceStatus.PUBLISHED,
        },
      });
    }
  }

  const adminUser = await prisma.user.upsert({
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
      wallet: {
        create: {
          availableCredits: 10,
          lockedCredits: 0,
          totalEarned: 10,
          totalSpent: 0,
        },
      },
    },
  });

  console.log(`Seed completed: ${demoUser.email}, ${adminUser.email}, and ${DEFAULT_CATEGORIES.length} categories ready.`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
