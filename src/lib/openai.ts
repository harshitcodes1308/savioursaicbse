import OpenAI from "openai";

// Shared OpenAI client for the AI-assisted tools that remain
// (Smart Planner, Flip the Question, Smart Notes, Exam Strategy Builder).
export const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "dummy",
});
