// frontend/src/context/AnalysisContext.tsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import apiClient from "../api/client";

// ------------------ Types ------------------
export type AnalysisType =
  | "welcome"
  | "new-project"
  | "load-project"
  | "analysis"
  | "dims"
  | "lcms"
  | "gcms"
  | "imms"
  | "lcimms"
  | "imaging";

export interface Project {
  id: string;
  name: string;
  path: string;
  created_at: string;
  type: AnalysisType;
}

export interface JobStatus {
  id: string;
  label: string;
  progress: number; // 0-100
  status: "pending" | "running" | "completed" | "error";
}

// ------------------ Context Value ------------------
interface AnalysisContextValue {
  currentView: AnalysisType;
  setCurrentView: (view: AnalysisType) => void;

  projects: Project[];
  loadRecentProjects: () => Promise<void>;

  jobs: JobStatus[];
  addJob: (job: JobStatus) => void;
  updateJob: (id: string, progress: number, status?: JobStatus["status"]) => void;
}

// ------------------ Context Setup ------------------
const AnalysisContext = createContext<AnalysisContextValue | undefined>(
  undefined
);

export const useAnalysis = (): AnalysisContextValue => {
  const context = useContext(AnalysisContext);
  if (!context) {
    throw new Error("useAnalysis must be used within an AnalysisProvider");
  }
  return context;
};

// ------------------ Provider ------------------
export const AnalysisProvider = ({ children }: { children: ReactNode }) => {
  const [currentView, setCurrentView] = useState<AnalysisType>("welcome");
  const [projects, setProjects] = useState<Project[]>([]);
  const [jobs, setJobs] = useState<JobStatus[]>([]);

  // Load recent projects from backend
  const loadRecentProjects = async () => {
    try {
      const data = await apiClient.get<Project[]>("/projects/recent");
      setProjects(data);
    } catch (err) {
      console.error("Failed to load projects", err);
    }
  };

  // Add a new job to tracking list
  const addJob = (job: JobStatus) => {
    setJobs((prev) => [...prev, job]);
  };

  // Update job progress or status
  const updateJob = (
    id: string,
    progress: number,
    status: JobStatus["status"] = "running"
  ) => {
    setJobs((prev) =>
      prev.map((job) =>
        job.id === id ? { ...job, progress, status } : job
      )
    );
  };

  // Load projects once on mount
  useEffect(() => {
    loadRecentProjects();
  }, []);

  const value: AnalysisContextValue = {
    currentView,
    setCurrentView,
    projects,
    loadRecentProjects,
    jobs,
    addJob,
    updateJob,
  };

  return (
    <AnalysisContext.Provider value={value}>
      {children}
    </AnalysisContext.Provider>
  );
};
