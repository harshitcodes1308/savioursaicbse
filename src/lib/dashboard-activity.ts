// Shared allowlist: only feature identifiers are sent, never URLs or page content.
export const DASHBOARD_FEATURES: Record<string, string> = {
  ebooks: "Sidekick Ebooks", planner: "Smart Planner", "study-flow": "Study Flow",
  "video-lectures": "Video Lectures", tests: "Customise Test", focus: "Focus Mode",
  "cheat-sheets": "Cheat Sheets", chronoscroll: "ChronoScroll", "date-battle": "Date Battle",
  "numerical-mastery": "Numerical Mastery", "precision-practice": "Competency Test",
  "flip-the-question": "Flip the Question", "guess-papers": "Guess Papers", strategy: "Exam Strategy",
  "last-night-before": "Last Night Before", notes: "Smart Notes", subjects: "Subjects",
  todo: "Monthly Mission", profile: "Profile", activity: "Study Activity",
};
export const ONLINE_WINDOW_MS = 2 * 60 * 1000;
export const PRESENCE_ACTION = "DASHBOARD_PRESENCE";
export const FEATURE_OPEN_ACTION = "DASHBOARD_FEATURE_OPEN";
