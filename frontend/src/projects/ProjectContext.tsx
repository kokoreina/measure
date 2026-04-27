import { useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { createProject, getProjects, type Project } from '../api/projectApi';
import { getApiErrorMessage } from '../api/http';
import { useAuth } from '../auth/useAuth';
import { ProjectContext, type ProjectContextValue } from './projectContextValue';

const selectedProjectKey = 'p8-selected-project-id';
const defaultProject = {
  name: 'Dự án kiểm thử mặc định',
  description: 'Bảng điều khiển đánh giá chất lượng kiểm thử',
};

export function ProjectProvider({ children }: PropsWithChildren) {
  const { isAuthenticated } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    () => window.localStorage.getItem(selectedProjectKey),
  );
  const [isLoadingProjects, setIsLoadingProjects] = useState(false);
  const [projectError, setProjectError] = useState<string | null>(null);

  const selectProject = useCallback((projectId: string) => {
    window.localStorage.setItem(selectedProjectKey, projectId);
    setSelectedProjectId(projectId);
  }, []);

  const createDemoProject = useCallback(async () => {
    setIsLoadingProjects(true);
    setProjectError(null);
    try {
      const project = await createProject(defaultProject);
      setProjects((current) => [project, ...current]);
      selectProject(project.id);
    } catch (error) {
      setProjectError(getApiErrorMessage(error));
    } finally {
      setIsLoadingProjects(false);
    }
  }, [selectProject]);

  const refreshProjects = useCallback(async () => {
    if (!isAuthenticated) {
      setProjects([]);
      setSelectedProjectId(null);
      return;
    }

    setIsLoadingProjects(true);
    setProjectError(null);
    try {
      const nextProjects = await getProjects();
      if (!nextProjects.length) {
        const project = await createProject(defaultProject);
        setProjects([project]);
        selectProject(project.id);
        return;
      }

      setProjects(nextProjects);
      const storedProjectId = window.localStorage.getItem(selectedProjectKey);
      const selectedExists = nextProjects.some(
        (project) => project.id === storedProjectId,
      );
      if (!storedProjectId || !selectedExists) {
        selectProject(nextProjects[0].id);
      }
    } catch (error) {
      setProjectError(getApiErrorMessage(error));
    } finally {
      setIsLoadingProjects(false);
    }
  }, [isAuthenticated, selectProject]);

  useEffect(() => {
    void refreshProjects();
  }, [refreshProjects]);

  const selectedProject =
    projects.find((project) => project.id === selectedProjectId) ?? null;

  const value = useMemo<ProjectContextValue>(
    () => ({
      projects,
      selectedProjectId,
      selectedProject,
      isLoadingProjects,
      projectError,
      selectProject,
      createDemoProject,
      refreshProjects,
    }),
    [
      createDemoProject,
      isLoadingProjects,
      projectError,
      projects,
      refreshProjects,
      selectProject,
      selectedProject,
      selectedProjectId,
    ],
  );

  return (
    <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
  );
}
