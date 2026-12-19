import api from '../../../services/api.service';
import { API_ROUTES } from '../../../constants';

export const getMentors = async (params = {}) => {
  return api.get(API_ROUTES.MENTORS, { params });
};

export const getMentorById = async (id) => {
  return api.get(`${API_ROUTES.MENTORS}/${id}`);
};

export const createMentor = async (mentorData) => {
  return api.post(API_ROUTES.MENTORS, mentorData);
};

export const assignMentees = async (assignmentData) => {
  return api.post(`${API_ROUTES.MENTORS}/assign`, assignmentData);
};

export const updateMentor = async (id, mentorData) => {
  return api.put(`${API_ROUTES.MENTORS}/${id}`, mentorData);
};

export const assignMentorRole = async (id, deptRole) => {
  return api.put(`${API_ROUTES.MENTORS}/${id}/role`, { deptRole });
};

export const deleteMentor = async (id) => {
  return api.delete(`${API_ROUTES.MENTORS}/${id}`);
};

export const getAutoAssignContext = async (params = {}) => {
  return api.get(`${API_ROUTES.MENTORS}/auto-assign/context`, { params });
};

export const previewAutoAssign = async (payload) => {
  return api.post(`${API_ROUTES.MENTORS}/auto-assign/preview`, payload);
};

export const executeAutoAssign = async (payload) => {
  return api.post(`${API_ROUTES.MENTORS}/auto-assign/execute`, payload);
};
