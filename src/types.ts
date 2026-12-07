export interface InputFile {
  id: string;
  file: File;
}

export interface ProcessedFile {
  id: string;
  name: string;
  blob: Blob;
  /** Size of the source file(s) in bytes, used for before/after comparison. */
  originalSize: number;
  originalName?: string;
  width?: number;
  height?: number;
  /** Optional extra information shown on the result card. */
  note?: string;
}
