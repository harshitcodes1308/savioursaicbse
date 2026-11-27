import { createTRPCRouter, publicProcedure, protectedProcedure } from "@/server/trpc";

export const authRouter = createTRPCRouter({


    /**
     * Get current session - the user is read fresh from the DB by
     * createTRPCContext on every request (session cookie holds only the id).
     */
    getSession: publicProcedure.query(({ ctx }) => {
        return { user: ctx.user };
    }),

    /**
     * Get current user profile
     */
    getProfile: protectedProcedure.query(async ({ ctx }) => {
        const user = await ctx.prisma.user.findUnique({
            where: { id: ctx.user.id },
            include: {
                studentProfile: true,
                teacherProfile: true,
            },
        });

        return user;
    }),
});
