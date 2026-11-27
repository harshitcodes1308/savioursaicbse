import type { PrecisionQuestion } from "@/data/precision-config";
import { ALL_QUESTIONS, SUBJECTS } from "@/data/all-subjects";

/**
 * Maps raw Competency-bank chapter names onto the CBSE Class 10 chapter list
 * in `SUBJECTS`, one subject at a time.
 *
 * The older `normalizeChapterName` helper matches keywords across every
 * subject, which sends Maths "Quadratic Equations" to Chemistry and Geography
 * "Water Resources" to Physics. Matching here only ever looks at the chapters
 * of the subject the question belongs to.
 */

/** The Science banks were written for ICSE. Only chapters that are on the
 *  CBSE Class 10 syllabus are listed; everything else is left out. */
const SCIENCE_CHAPTERS: Record<string, string> = {
    "light - refraction and lenses": "Light - Reflection and Refraction",
    "electricity and magnetism": "Electricity",
    "electromagnetism": "Magnetic Effects of Electric Current",
    "household circuits": "Magnetic Effects of Electric Current",
    "study of acids, bases and salts": "Acids, Bases and Salts",
    "metallurgy": "Metals and Non-metals",
    "alloys": "Metals and Non-metals",
    "organic chemistry - hydrocarbons": "Carbon and its Compounds",
    "organic chemistry - alcohols and carboxylic acids": "Carbon and its Compounds",
    "transpiration and photosynthesis": "Life Processes",
    "photosynthesis": "Life Processes",
    "absorption by roots and osmosis": "Life Processes",
    "the endocrine system": "Control and Coordination",
    "reproductive system": "How do Organisms Reproduce?",
    "genetics - mendel's laws and inheritance": "Heredity and Evolution",
    "human evolution": "Heredity and Evolution",
};

function key(value: string): string {
    return value.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]/g, "");
}

/** "History-2 - Nationalism in India", "PS-1 - Power-sharing", "Agriculture (Geography)" → bare chapter */
function stripLabels(raw: string): string {
    return raw
        .replace(/^(history|geography|polsci|ps|ec|economics)-?\d+\s*[-–]\s*/i, "")
        .replace(/\s*\([^)]*\)\s*$/, "")
        .trim();
}

const chapterCache = new Map<string, string | null>();

/** The CBSE chapter id a bank question belongs to, or null if it is off-syllabus. */
export function bankChapter(subject: string, rawChapter: string): string | null {
    const cacheKey = `${subject}\u0000${rawChapter}`;
    const cached = chapterCache.get(cacheKey);
    if (cached !== undefined) return cached;

    let result: string | null = null;
    if (subject === "Science") {
        result = SCIENCE_CHAPTERS[rawChapter.trim().toLowerCase()] ?? null;
    } else {
        const chapters = SUBJECTS.find((s) => s.id === subject)?.chapters ?? [];
        const raw = key(stripLabels(rawChapter));
        const exact = chapters.find((c) => key(c.id) === key(rawChapter)) ?? chapters.find((c) => key(c.id) === raw);
        if (exact) {
            result = exact.id;
        } else if (raw) {
            // "Grammar - Transformation Exercises" → "Grammar - Transformation"
            const prefixed = chapters
                .filter((c) => raw.startsWith(key(c.id)))
                .sort((a, b) => b.id.length - a.id.length)[0];
            result = prefixed?.id ?? null;
        }
    }

    chapterCache.set(cacheKey, result);
    return result;
}

/** Bank questions for one CBSE chapter of a subject. */
export function bankQuestions(subject: string, chapterId: string): PrecisionQuestion[] {
    return (ALL_QUESTIONS[subject] || []).filter((q) => bankChapter(subject, q.chapter) === chapterId);
}
