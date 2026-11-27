import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, paidProcedure as protectedProcedure } from "../trpc";
import { generateMCQs, evaluateTest, getCustomTestCatalog } from "@/lib/test-generator";

/** Loads an attempt only if it belongs to the signed-in student. */
async function ownAttempt(ctx: { prisma: typeof import("@/lib/prisma").prisma; user: { id: string } }, attemptId: string) {
    const attempt = await ctx.prisma.testAttempt.findUnique({ where: { id: attemptId }, include: { result: true } });
    if (!attempt || attempt.studentId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Test not found" });
    }
    return attempt;
}

export const testRouter = createTRPCRouter({
    /** Subjects and chapters that have Competency-bank questions. */
    getCatalog: protectedProcedure.query(() => getCustomTestCatalog()),

    /**
     * Create a test from the Competency question banks (no AI call).
     */
    createTest: protectedProcedure
        .input(z.object({
            subject: z.string().min(1).max(80),
            chapters: z.array(z.string().min(1).max(160)).min(1).max(40),
            totalQuestions: z.number().int().min(1).max(50),
            duration: z.number().int().min(1).max(180),
        }))
        .mutation(async ({ ctx, input }) => {
            let questions;
            try {
                questions = await generateMCQs({
                    subject: input.subject,
                    chapters: input.chapters,
                    count: input.totalQuestions,
                });
            } catch (error) {
                throw new TRPCError({ code: "BAD_REQUEST", message: error instanceof Error ? error.message : "Could not build this test" });
            }

            const attempt = await ctx.prisma.testAttempt.create({
                data: {
                    studentId: ctx.user.id,
                    subject: input.subject,
                    chapters: input.chapters,
                    totalQuestions: questions.length,
                    duration: input.duration,
                    questions: questions as any,
                    answers: {},
                    status: "IN_PROGRESS",
                },
            });

            return { attemptId: attempt.id, questions };
        }),

    /**
     * Get test attempt details
     */
    getAttempt: protectedProcedure
        .input(z.object({ attemptId: z.string() }))
        .query(async ({ ctx, input }) => {
            return ownAttempt(ctx, input.attemptId);
        }),

    /**
     * Save answer for a question
     */
    saveAnswer: protectedProcedure
        .input(z.object({
            attemptId: z.string(),
            questionId: z.string(),
            answer: z.number(),
        }))
        .mutation(async ({ ctx, input }) => {
            const attempt = await ownAttempt(ctx, input.attemptId);
            if (attempt.status !== "IN_PROGRESS") return { success: false };

            const answers = (attempt.answers as Record<string, number>) || {};
            answers[input.questionId] = input.answer;

            await ctx.prisma.testAttempt.update({
                where: { id: input.attemptId },
                data: { answers },
            });

            return { success: true };
        }),

    /**
     * Mark question for review
     */
    markForReview: protectedProcedure
        .input(z.object({
            attemptId: z.string(),
            questionId: z.string(),
            marked: z.boolean(),
        }))
        .mutation(async ({ ctx, input }) => {
            const attempt = await ownAttempt(ctx, input.attemptId);

            let marked = (attempt.markedReview as string[]) || [];

            if (input.marked) {
                if (!marked.includes(input.questionId)) {
                    marked.push(input.questionId);
                }
            } else {
                marked = marked.filter(id => id !== input.questionId);
            }

            await ctx.prisma.testAttempt.update({
                where: { id: input.attemptId },
                data: { markedReview: marked },
            });

            return { success: true };
        }),

    /**
     * Submit test and calculate results
     */
    submitTest: protectedProcedure
        .input(z.object({ attemptId: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const attempt = await ownAttempt(ctx, input.attemptId);
            if (attempt.result) return attempt.result;

            const questions = attempt.questions as any[];
            const answers = (attempt.answers as Record<string, number>) || {};

            const evaluation = evaluateTest(questions, answers);

            // Calculate time taken
            const timeTaken = Math.floor(
                (new Date().getTime() - attempt.startedAt.getTime()) / 60000
            );

            // Determine time management feedback
            let timeManagement = "Good";
            const percentTimeUsed = (timeTaken / attempt.duration) * 100;
            if (percentTimeUsed < 70) timeManagement = "Excellent";
            else if (percentTimeUsed > 95) timeManagement = "Needs Improvement";

            // Create result
            const result = await ctx.prisma.testResult.create({
                data: {
                    attemptId: attempt.id,
                    totalQuestions: attempt.totalQuestions,
                    attempted: evaluation.attempted,
                    correct: evaluation.correct,
                    incorrect: evaluation.incorrect,
                    unattempted: evaluation.unattempted,
                    accuracy: evaluation.accuracy,
                    timeTaken,
                    strongChapters: evaluation.strongChapters,
                    weakChapters: evaluation.weakChapters,
                    mistakePatterns: [],
                    timeManagement,
                },
            });

            // Update attempt status
            await ctx.prisma.testAttempt.update({
                where: { id: input.attemptId },
                data: {
                    status: "SUBMITTED",
                    submittedAt: new Date(),
                },
            });

            return result;
        }),

    /**
     * Get test history
     */
    getHistory: protectedProcedure
        .query(async ({ ctx }) => {
            return await ctx.prisma.testAttempt.findMany({
                where: { studentId: ctx.user.id },
                include: { result: true },
                orderBy: { createdAt: "desc" },
                take: 20,
            });
        }),
});
