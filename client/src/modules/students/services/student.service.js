import api from '../../../services/api.service';
import { API_ROUTES } from '../../../constants';

export const getStudents = async (params = {}) => {
  return api.get(API_ROUTES.STUDENTS, { params });
};

export const getStudentById = async (id) => {
  return api.get(`${API_ROUTES.STUDENTS}/${id}`);
};

export const createStudent = async (studentData) => {
  return api.post(API_ROUTES.STUDENTS, studentData);
};

export const bulkImportStudents = async (students, extra = {}) => {
  return api.post(`${API_ROUTES.STUDENTS}/bulk-import`, { students, ...extra });
};

export const updateLearnerStatus = async (id, data) => {
  return api.put(`${API_ROUTES.STUDENTS}/${id}/learner-status`, data);
};

export const updatePersonalDetails = async (id, data) => {
  return api.put(`${API_ROUTES.STUDENTS}/${id}/personal`, data);
};

export const deleteStudent = async (id) => {
  return api.delete(`${API_ROUTES.STUDENTS}/${id}`);
};

export const uploadAvatar = async (file, studentId = null) => {
  const formData = new FormData();
  formData.append('file', file);
  const params = studentId ? { studentId } : {};
  return api.post(`${API_ROUTES.STUDENTS}/upload-avatar`, formData, {
    params,
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const bulkUploadPhotos = async (files) => {
  const formData = new FormData();
  for (let i = 0; i < files.length; i++) {
    formData.append('photos', files[i]);
  }
  return api.post(`${API_ROUTES.STUDENTS}/bulk-upload-photos`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export const getStudentChangeLogs = async (id, params = {}) => {
  return api.get(`${API_ROUTES.STUDENTS}/${id}/change-logs`, { params });
};

export const getAllStudentChangeLogs = async (params = {}) => {
  return api.get(`${API_ROUTES.STUDENTS}/change-logs/all`, { params });
};
