
export type Theme = 'light' | 'dark';

export interface ProcessedImageResult {
  originalSrc: string;
  processedSrc: string;
  fileName: string;
  status: 'success' | 'failed';
}

declare global {
  interface Window {
    JSZip: any;
  }
}
