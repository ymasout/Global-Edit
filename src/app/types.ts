export type MockFile = {
  id: string;
  name: string;
  type: "word" | "excel";
  content: string;
};

export type MatchResult = {
  id: string;
  file: MockFile;
  matchIndex: number;
  originalSnippet: string;
  needsConfirmation: boolean;
  reason?: string;
  confirmed: boolean;
};
