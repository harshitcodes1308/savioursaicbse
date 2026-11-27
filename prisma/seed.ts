import { PrismaClient } from "@prisma/client";
import { CBSE_SYLLABUS } from "../src/data/cbse-syllabus";

const prisma = new PrismaClient();

/**
 * Adds the CBSE Class 10 subjects and chapters. Safe to run repeatedly:
 * subjects are matched by code and only missing chapters are added, so
 * existing study plans keep their chapter links.
 */
async function main() {
    for (const [index, entry] of CBSE_SYLLABUS.entries()) {
        const subject = await prisma.subject.upsert({
            where: { code: entry.code },
            update: { name: entry.name, description: entry.description, order: index + 1 },
            create: { code: entry.code, name: entry.name, description: entry.description, order: index + 1 },
        });

        const existing = await prisma.chapter.findMany({ where: { subjectId: subject.id }, select: { name: true } });
        const have = new Set(existing.map((chapter) => chapter.name));
        const missing = entry.chapters
            .map((name, order) => ({ subjectId: subject.id, name, order: order + 1 }))
            .filter((chapter) => !have.has(chapter.name));
        if (missing.length) await prisma.chapter.createMany({ data: missing });

        console.log(`${entry.name}: ${entry.chapters.length} chapters (${missing.length} added)`);
    }
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
