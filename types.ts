export interface AppState {
  step: number;
  userImage: string | null;
  hairImage: string | null;
  resultImage: string | null;
  isGenerating: boolean;
  error: string | null;
  apiKeySelected: boolean;
}

export interface ImageFile {
  preview: string;
  file: File | null;
}
