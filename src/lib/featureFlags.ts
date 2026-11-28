export const FEATURE_FLAGS = {
  // Currently live
  studyFlow:         true,
  videoLectures:     false,
  smartPlanner:      true,
  competencyTest:    true,
  customiseTest:     true,
  flipTheQuestion:   false,
  focusMode:         true,
  todoList:          false,
  youtubeDiscovery:  true,   // YouTube-powered Watch step in study flow
  ebooks:            true,   // Sidekick E-books (₹49 each or ₹299 bundle)
  cheatSheets:       true,   // Free downloadable cheat sheet PDFs

  // Hidden - activate later by flipping to true
  numericalMastery:  true,
  chronoScroll:      true,
  guessPapers:       false,
  dateBattleArena:   true,
  strategyAI:        false,
  lastNightBefore:   false,
  notesFlashcards:   false,
} as const;

export type FeatureFlag = keyof typeof FEATURE_FLAGS;

export const isFeatureEnabled = (flag: FeatureFlag): boolean => FEATURE_FLAGS[flag];
