export type BoardGroup = {
  label: string;
  words: string[];
};

export type BoardDraft = {
  id: string;
  createdAt: string;
  updatedAt: string;
  sourceWords: string[];
  labels: string[];
  groups: BoardGroup[];
  notes?: string;
};

export type BoardValidation = {
  isValid: boolean;
  errors: string[];
};

export type SpeedBoardRound = {
  id: string;
  title: string | null;
  sourceWords: string[];
  groups: Array<{
    label: string;
    words: string[];
    hiddenColor: "yellow" | "green" | "blue" | "purple";
  }>;
};

export type SpeedTodayPayload = {
  playDate: string;
  rounds: SpeedBoardRound[];
};
