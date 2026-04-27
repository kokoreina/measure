import { useContext } from 'react';
import { ProjectContext } from './projectContextValue';

export function useProjects() {
  const value = useContext(ProjectContext);
  if (!value) {
    throw new Error('useProjects phải được dùng bên trong ProjectProvider');
  }

  return value;
}
