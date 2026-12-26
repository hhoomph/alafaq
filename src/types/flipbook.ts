export interface FlipbookPage {
  pageNumber: number;
  imageUrl: string;
  thumbnailUrl?: string;
}

export interface FlipbookIssue {
  id: string;
  date: string;
  issueNumber: number;
  title: string;
  pdfUrl: string;
  coverImage: string;
  isPremium: boolean;
  pages: FlipbookPage[];
  totalPages: number;
  createdAt: Date;
}

export type AppLanguage = "fa" | "ar";
