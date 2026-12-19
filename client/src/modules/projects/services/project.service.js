import api from '../../../services/api.service';

export const getProjects = async (params = {}) => {
  return api.get('/api/v1/projects', { params });
};

export const createProject = async (data) => {
  return api.post('/api/v1/projects', data);
};

export const verifyProject = async (id, status, mentorRemarks = '') => {
  return api.put(`/api/v1/projects/${id}/verify`, { status, mentorRemarks });
};

export const deleteProject = async (id) => {
  return api.delete(`/api/v1/projects/${id}`);
};
