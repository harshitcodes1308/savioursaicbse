import { CBSE_CHAPTERS } from "../lib/cbse-data";

/**
 * CBSE Class 10 subjects as stored in the database (Smart Planner, Subjects,
 * Study Activity). Chapter names come from `CBSE_CHAPTERS`.
 */
export interface SyllabusSubject {
    code: string;
    name: string;
    description: string;
    color: string;
    chapters: string[];
}

export const CBSE_SYLLABUS: SyllabusSubject[] = [
    {
        code: "MATH",
        name: "Mathematics",
        description: "Algebra, geometry, trigonometry, mensuration, statistics and probability",
        color: "#2D81F7",
        chapters: CBSE_CHAPTERS["Mathematics Standard"],
    },
    {
        code: "SCI",
        name: "Science",
        description: "Physics, chemistry and biology",
        color: "#08BD80",
        chapters: [...CBSE_CHAPTERS.Chemistry, ...CBSE_CHAPTERS.Biology, ...CBSE_CHAPTERS.Physics],
    },
    {
        code: "SST",
        name: "Social Science",
        description: "History, geography, political science and economics",
        color: "#F59E0B",
        chapters: [
            ...CBSE_CHAPTERS.History,
            ...CBSE_CHAPTERS.Geography,
            ...CBSE_CHAPTERS.Civics,
            ...CBSE_CHAPTERS.Economics,
        ].filter((chapter) => !chapter.startsWith("Map Pointing")),
    },
    {
        code: "ENG",
        name: "English",
        description: "First Flight, Footprints Without Feet, grammar and writing",
        color: "#8B5CF6",
        chapters: CBSE_CHAPTERS.English,
    },
    {
        code: "IT",
        name: "Information Technology",
        description: "Writer, Calc, Base and workplace safety",
        color: "#0EA5E9",
        chapters: CBSE_CHAPTERS["Information Technology"],
    },
    {
        code: "AI",
        name: "Artificial Intelligence",
        description: "AI project cycle, NLP, computer vision and employability skills",
        color: "#EC4899",
        chapters: CBSE_CHAPTERS["Artificial Intelligence"],
    },
];

export const SUBJECT_COLORS: Record<string, string> = Object.fromEntries(
    CBSE_SYLLABUS.map((subject) => [subject.name, subject.color])
);
