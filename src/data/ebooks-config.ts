export interface EbookPdf { label: string; pdfPath: string; }

export interface EbookSubject {
  id: string;
  name: string;
  icon: string;
  color: string;
  pdfs: EbookPdf[];
  description: string;
}

const sidekick = (id: string): EbookPdf[] => [{ label: "Sidekick E-book", pdfPath: `/ebooks/${id}.pdf` }];

// CBSE Class 10 Sidekick library. Each id maps to:
//   private storage: sidekick/full/<id>.pdf and sidekick/preview/<id>.pdf
//   cover image:     sidekick/covers/<id>.webp (built from page 1)
export const EBOOK_SUBJECTS: EbookSubject[] = [
  { id: "mathematics", name: "Mathematics", icon: "book", color: "#2D81F7", pdfs: sidekick("mathematics"), description: "Every chapter with clear steps, worked examples, case studies and board-style practice." },
  { id: "science", name: "Science", icon: "book", color: "#2D81F7", pdfs: sidekick("science"), description: "Chemistry, biology and physics with diagrams, numericals, case studies and the 14 lab experiments." },
  { id: "social-science", name: "Social Science", icon: "book", color: "#2D81F7", pdfs: sidekick("social-science"), description: "History, geography, political science and economics with timelines, map work and an answer-writing guide." },
  { id: "english", name: "English Language & Literature", icon: "book", color: "#2D81F7", pdfs: sidekick("english"), description: "Reading, writing, grammar, First Flight and Footprints Without Feet with model answers." },
  { id: "information-technology", name: "Information Technology", icon: "book", color: "#2D81F7", pdfs: sidekick("information-technology"), description: "Networking, HTML, CSS and cyber ethics in plain words, with every syllabus tag and a full practical guide." },
];

export function getEbookBySlug(slug: string): EbookSubject | undefined {
  return EBOOK_SUBJECTS.find((subject) => subject.id === slug);
}
