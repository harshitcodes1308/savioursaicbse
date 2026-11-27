import { SUBJECTS } from "@/data/all-subjects";
import { bankQuestions } from "@/lib/question-bank";
import type { MCQ, CustomTestCatalogSubject } from "@/lib/custom-test-types";
import type { PrecisionQuestion } from "@/data/precision-config";

export type { MCQ } from "@/lib/custom-test-types";

function shuffle<T>(values: T[]): T[] {
    const result = [...values];
    for (let index = result.length - 1; index > 0; index -= 1) {
        const swapWith = Math.floor(Math.random() * (index + 1));
        [result[index], result[swapWith]] = [result[swapWith], result[index]];
    }
    return result;
}

function toMCQ(subject: string, chapter: string, q: PrecisionQuestion & { explanation?: string }): MCQ {
    return {
        id: `${subject}-${q.id}`.replace(/[^a-zA-Z0-9-]/g, "-"),
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation || `From the ${q.year ? `${q.year} ` : ""}Competency question bank. Correct answer: ${q.options[q.correctAnswer]}.`,
        chapter,
        difficulty: q.marks >= 3 ? "hard" : "medium",
    };
}

function usable(q: { options?: string[]; correctAnswer?: number }): boolean {
    return Array.isArray(q.options) && q.options.length >= 2 &&
        typeof q.correctAnswer === "number" && q.correctAnswer >= 0 && q.correctAnswer < q.options.length;
}

/** Subjects and chapters that have Competency-bank questions, with counts. */
export function getCustomTestCatalog(): CustomTestCatalogSubject[] {
    return SUBJECTS.map((subject) => {
        const chapters = subject.chapters
            .map((chapter) => ({
                id: chapter.id,
                name: chapter.name,
                group: chapter.subSubject,
                questionCount: bankQuestions(subject.id, chapter.id).filter(usable).length,
            }))
            .filter((chapter) => chapter.questionCount > 0);
        return {
            id: subject.id,
            name: subject.name,
            chapters,
            questionCount: chapters.reduce((total, chapter) => total + chapter.questionCount, 0),
        };
    }).filter((subject) => subject.questionCount > 0);
}

/** Picks unique Competency-bank questions, spread evenly across the chosen chapters. */
export async function generateMCQs(params: { subject: string; chapters: string[]; count: number }): Promise<MCQ[]> {
    const buckets = [...new Set(params.chapters)].map((chapter) =>
        shuffle(bankQuestions(params.subject, chapter).filter(usable).map((q) => toMCQ(params.subject, chapter, q)))
    );

    const seen = new Set<string>();
    const result: MCQ[] = [];
    while (result.length < params.count) {
        let found = false;
        for (const bucket of buckets) {
            let question = bucket.shift();
            while (question && seen.has(question.question)) question = bucket.shift();
            if (!question) continue;
            seen.add(question.question);
            result.push(question);
            found = true;
            if (result.length === params.count) break;
        }
        if (!found) break;
    }

    if (result.length === 0) throw new Error("No Competency questions are available for this selection.");
    return shuffle(result);
}

/** Scores a finished test and splits chapters into strong and weak. */
export function evaluateTest(questions: MCQ[], answers: Record<string, number>) {
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;
    const chapterPerformance: Record<string, { correct: number; total: number }> = {};

    questions.forEach((question) => {
        const userAnswer = answers[question.id];
        chapterPerformance[question.chapter] ||= { correct: 0, total: 0 };
        chapterPerformance[question.chapter].total += 1;
        if (userAnswer === undefined || userAnswer === null) unattempted += 1;
        else if (userAnswer === question.correctAnswer) {
            correct += 1;
            chapterPerformance[question.chapter].correct += 1;
        } else incorrect += 1;
    });

    const attempted = correct + incorrect;
    const accuracy = attempted > 0 ? (correct / attempted) * 100 : 0;
    return {
        correct,
        incorrect,
        unattempted,
        attempted,
        accuracy,
        strongChapters: Object.entries(chapterPerformance).filter(([, v]) => v.correct / v.total >= 0.7).map(([chapter]) => chapter),
        weakChapters: Object.entries(chapterPerformance).filter(([, v]) => v.correct / v.total < 0.5).map(([chapter]) => chapter),
        chapterPerformance,
    };
}
