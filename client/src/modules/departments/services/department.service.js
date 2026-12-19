import api from '../../../services/api.service';

export const getDepartments = async () => {
  return api.get('/api/v1/departments');
};

export const createDepartment = async (data) => {
  return api.post('/api/v1/departments', data);
};

export const updateDepartment = async (id, data) => {
  return api.put(`/api/v1/departments/${id}`, data);
};

export const deleteDepartment = async (id) => {
  return api.delete(`/api/v1/departments/${id}`);
};

export const addCourseToDepartment = async (deptId, data) => {
  return api.post(`/api/v1/departments/${deptId}/courses`, data);
};

export const deleteCourseFromDepartment = async (deptId, courseId) => {
  return api.delete(`/api/v1/departments/${deptId}/courses/${courseId}`);
};
