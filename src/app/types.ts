export type MockFile = {
  id: string;
  name: string;
  type: "word" | "excel";
  content: string;
  folder: string;
};

export type MatchResult = {
  id: string;
  file: MockFile;
  matchIndex: number;
  originalSnippet: string;
  confirmed: boolean;
  reason?: string;
};
