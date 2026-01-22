export enum DocCategory {
  RRHH = 'RRHH',
  REQUERIMIENTOS = 'Requerimientos',
  CITACIONES = 'Citaciones',
  SANCIONES = 'Sanciones',
  COMUNICACIONES = 'Comunicaciones',
  OTROS = 'Otros',
  UNKNOWN = 'Desconocido'
}

export type PriorityLevel = 'Alta' | 'Media' | 'Baja';

export interface AnalysisResult {
  category: DocCategory;
  documentNumber: string;
  confidence: number;
  summary: string;
  suggestedFileName: string;
  
  // New Extended Fields
  relevantDate?: string;
  deadline?: string;             // Fecha límite o plazo
  monetaryValue?: string;        // Cuantía económica si existe
  priority: PriorityLevel;       // Prioridad detectada por el tono
  actionRequired: boolean;       // Si requiere acción del usuario
  involvedParties: string[];
  keyPoints: string[];
  legalReferences: string[];     // Leyes o artículos citados
}

export interface ProcessedDocument {
  id: string;
  originalFile: File;
  originalName: string;
  status: 'idle' | 'processing' | 'success' | 'error';
  result?: AnalysisResult;
  previewUrl?: string;
  errorMsg?: string;
}

declare global {
  interface Window {
    pdfjsLib: any;
  }
}