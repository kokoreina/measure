import { createContext } from 'react';
import type { Project } from '../api/projectApi';

export type ProjectContextValue = {
  projects: Project[];
  selectedProjectId: string | null;
  selectedProject: Project | null;
  isLoadingProjects: boolean;
  projectError: string | null;
  selectProject: (projectId: string) => void;
  createDemoProject: () => Promise<void>;
  refreshProjects: () => Promise<void>;
};

export const ProjectContext = createContext<ProjectContextValue | undefined>(
  undefined,
);
