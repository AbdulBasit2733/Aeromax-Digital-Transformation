import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Starting project image migration...");

  // Find all projects with existing image URLs (skip default placeholder)
  const projects = await prisma.project.findMany({
    where: {
      image: { not: "/aeromax-hero.png" },
    },
  });

  console.log(`Found ${projects.length} projects with images to migrate`);

  for (const project of projects) {
    // Check if already migrated
    const existing = await prisma.projectImage.findFirst({
      where: { projectId: project.id },
    });

    if (!existing) {
      await prisma.projectImage.create({
        data: {
          projectId: project.id,
          url: project.image,
          order: 0,
          isPrimary: true,
        },
      });
      console.log(`✓ Migrated image for project: ${project.title}`);
    } else {
      console.log(`⊘ Skipped project (already migrated): ${project.title}`);
    }
  }

  console.log("Migration complete!");
}

main()
  .catch((e) => {
    console.error("Migration failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
