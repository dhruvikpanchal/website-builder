import api from '../config/axios';

// [1] Make Revision
export const makeRevision = async (projectId: string, message: string) => {
  const res = await api.post(`/api/project/revision/${projectId}`, { message });
  return res.data;
};

// [2] Rollback to a specific version
export const rollbackToVersion = async (projectId: string, versionId: string) => {
  const res = await api.post(`/api/project/rollback/${projectId}/${versionId}`);
  return res.data;
};

// [3] Delete the version
export const deleteProject = async (projectId: string) => {
  const res = await api.delete(`/api/project/${projectId}`);
  return res.data;
};

// [4] Get project code for preview
export const getProjectPreview = async (projectId: string) => {
  const res = await api.get(`/api/project/preview/${projectId}`);
  return res.data;
};

// [5] Get Published Projects
export const getPublishedProject = async () => {
  const res = await api.get('/api/project/published');
  return res.data;
};

// [6] Get Project By Id
export const getProjectById = async (projectId: string) => {
  const res = await api.get(`/api/project/published/${projectId}`);
  return res.data;
};

// [7] Save Project
export const saveProjectCode = async (projectId: string, code: string) => {
  const res = await api.post(`/api/project/save/${projectId}`, { code });
  return res.data;
};

// [8] Stop active generation
export const stopGeneration = async (projectId: string) => {
  const res = await api.post(`/api/project/stop/${projectId}`);
  return res.data;
};
