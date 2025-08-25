// frontend/src/types/ComponentInterfaces.ts

import { Dispatch, SetStateAction } from "react";

// ===== LAYOUT COMPONENTS =====
export interface MainWindowProps {
  currentView?: string;
  setCurrentView?: (view: string) => void;
  children?: React.ReactNode;
}

// ===== CORE COMPONENTS =====
export interface WelcomeScreenProps {
  setCurrentView: (view: string) => void;
}

export interface ProjectManagerProps {
  setCurrentView: (view: string) => void;
}

export interface RecentProjectsProps {
  setCurrentView: (view: string) => void;
}

// ===== ANALYSIS COMPONENTS =====
export interface AnalysisViewProps {
  analysisType: string;
}

// ===== DATA TYPES =====
export interface SpectrumPeak {
  mz: number;
  intensity: number;
  annotation?: string;
}

export interface SpectrumData {
  peaks: SpectrumPeak[];
  metadata?: {
    title?: string;
    scanTime?: number;
    precursorMz?: number;
  };
}

export interface ChromatogramData {
  retentionTimes: number[];
  intensities: number[];
  metadata?: {
    title?: string;
    ionMode?: string;
  };
}

// ===== VIEWER COMPONENTS =====
export interface SpectrumProps {
  data?: SpectrumPeak[];  // Make optional since we now support peakId
  peakId?: string;        // ADD this
  title?: string;
  width?: number | string;
  height?: number | string;
}

export interface ChromatogramProps {
  projectId?: string;     // Make optional
  sampleId?: string;      // Make optional  
  peakId?: string;        // ADD this
  data?: ChromatogramData;
  width?: number | string;
  height?: number | string;
}

export interface ImagingViewerProps {
  imageData?: any; // Define proper imaging data structure
  width?: number | string;
  height?: number | string;
}

// ===== PROCESSING COMPONENTS =====
export interface AlignmentOptionsProps {
  onOptionsChange?: (options: AlignmentParameters) => void;
}

export interface PeakDetectionProps {
  onParametersChange?: (params: PeakDetectionParameters) => void;
}

export interface NormalizationProps {
  onOptionsChange?: (options: NormalizationOptions) => void;
}

// ===== PARAMETER TYPES =====
export interface AlignmentParameters {
  rtTolerance: number;
  ms1Tolerance: number;
  ms2Tolerance: number;
  enableAlignment: boolean;
}

export interface PeakDetectionParameters {
  minimumPeakHeight: number;
  signalToNoiseThreshold: number;
  smoothingLevel: number;
  minimumPeakWidth: number;
  enableSmoothing: boolean;
}

export interface NormalizationOptions {
  method: 'none' | 'internal-standard' | 'total-ion-current' | 'median';
  internalStandardMz?: number;
}

// ===== SEARCH COMPONENTS =====
export interface SearchPanelProps {
  onSearchSubmit?: (query: SearchQuery) => void;
}

export interface IdentificationResultsProps {
  results?: IdentificationResult[];
}

export interface SearchQuery {
  mz: number;
  tolerance: number;
  database: string;
}

export interface IdentificationResult {
  id: string;
  name: string;
  formula: string;
  mz: number;
  score: number;
  database: string;
}

// ===== SETTINGS COMPONENTS =====
export interface PreferencesProps {
  onPreferencesChange?: (prefs: UserPreferences) => void;
}

export interface UserPreferences {
  defaultTolerance: number;
  saveDirectory: string;
  theme: 'light' | 'dark';
  enableAutoSave: boolean;
}