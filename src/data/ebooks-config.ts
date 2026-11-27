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
//   cover image:     public/ebook-covers/<id>.webp
export const EBOOK_SUBJECTS: EbookSubject[] = [
  { id: "mathematics", name: "Mathematics", icon: "book", color: "#2D81F7", pdfs: sidekick("mathematics"), description: "Formulas, worked examples and NCERT-style practice sets." },
  { id: "science", name: "Science", icon: "book", color: "#2D81F7", pdfs: sidekick("science"), description: "Physics, chemistry and biology concepts, diagrams and numericals." },
  { id: "history", name: "History", icon: "book", color: "#2D81F7", pdfs: sidekick("history"), description: "Events, dates, map work and source-based revision." },
  { id: "geography", name: "Geography", icon: "book", color: "#2D81F7", pdfs: sidekick("geography"), description: "Resources, agriculture, industries and map practice." },
  { id: "political-science", name: "Political Science", icon: "book", color: "#2D81F7", pdfs: sidekick("political-science"), description: "Power sharing, federalism, parties and democracy." },
  { id: "economics", name: "Economics", icon: "book", color: "#2D81F7", pdfs: sidekick("economics"), description: "Development, sectors, money, credit and globalisation." },
  { id: "english", name: "English", icon: "book", color: "#2D81F7", pdfs: sidekick("english"), description: "First Flight, Footprints, grammar and writing skills." },
  { id: "hindi", name: "Hindi", icon: "book", color: "#2D81F7", pdfs: sidekick("hindi"), description: "Kshitij, Kritika, vyakaran and lekhan." },
  { id: "information-technology", name: "Information Technology", icon: "book", color: "#2D81F7", pdfs: sidekick("information-technology"), description: "Digital documentation, spreadsheets, databases and web apps." },
  { id: "artificial-intelligence", name: "Artificial Intelligence", icon: "book", color: "#2D81F7", pdfs: sidekick("artificial-intelligence"), description: "AI project cycle, data, modelling and evaluation." },
];

export function getEbookBySlug(slug: string): EbookSubject | undefined {
  return EBOOK_SUBJECTS.find((subject) => subject.id === slug);
}
