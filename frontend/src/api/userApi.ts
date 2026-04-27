import { http } from './http';
import type { AuthUser } from '../types';

export type UserListItem = AuthUser & {
  createdAt: string;
  updatedAt: string;
  activity: {
    ownedProjects: number;
    uploads: number;
  };
};

export type UserDetail = AuthUser & {
  createdAt: string;
  updatedAt: string;
  activity: {
    ownedProjects: number;
    uploads: number;
    recentProjects: Array<{
      id: string;
      name: string;
      createdAt: string;
    }>;
    recentUploads: Array<{
      id: string;
      dataType: string;
      fileName: string;
      importedRows: number;
      warningCount: number;
      createdAt: string;
    }>;
  };
};

export async function getUsers() {
  const { data } = await http.get<UserListItem[]>('/users');
  return data;
}

export async function getUser(id: string) {
  const { data } = await http.get<UserDetail>(`/users/${id}`);
  return data;
}

export async function deleteUser(id: string) {
  const { data } = await http.delete<{ deleted: boolean }>(`/users/${id}`);
  return data;
}
