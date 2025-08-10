import { create } from 'zustand';

interface PdfExportStore {
  isPdfExportMode: boolean;
  setPdfExportMode: (mode: boolean) => void;
}

export const usePdfExportStore = create<PdfExportStore>((set) => ({
  isPdfExportMode: false,
  setPdfExportMode: (mode: boolean) => set({ isPdfExportMode: mode }),
}));
