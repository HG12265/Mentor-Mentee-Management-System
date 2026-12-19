import api from '../../../services/api.service';
import { API_ROUTES } from '../../../constants';

export const getDepartmentSummary = async () => {
  return api.get(`${API_ROUTES.REPORTS}/summary`);
};

export const getCumulativeReport = async (params = {}) => {
  return api.get(`${API_ROUTES.REPORTS}/cumulative`, { params });
};

export const downloadCumulativePdf = async (params = {}) => {
  const response = await api.get(`${API_ROUTES.REPORTS}/cumulative-pdf`, {
    params,
    responseType: 'blob'
  });

  const blob = new Blob([response], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const parts = ['Cumulative_Report', params.batchYear || 'All_Batches', params.course || null].filter(Boolean);
  const filename = `${parts.join('_').replace(/\s+/g, '_')}.pdf`;

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const downloadMenteePdf = async (studentId, studentLabel = '') => {
  const response = await api.get(`${API_ROUTES.REPORTS}/mentee-pdf/${studentId}`, {
    responseType: 'blob'
  });

  const blob = new Blob([response], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const filename = studentLabel
    ? `Mentor_Record_${studentLabel.replace(/\s+/g, '_')}.pdf`
    : `Mentor_Record_${studentId}.pdf`;

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Academic Marks API
export const getAcademicMarks = async (studentId) => {
  return api.get(`${API_ROUTES.REPORTS}/academic/${studentId}`);
};

export const getSubjectMarks = async (studentId) => {
  return api.get(`${API_ROUTES.REPORTS}/academic/${studentId}/subjects`);
};

export const saveAcademicMarks = async (studentId, data) => {
  return api.post(`${API_ROUTES.REPORTS}/academic/${studentId}`, data);
};

export const uploadGalleyMarks = async (semesterNo, rows) => {
  return api.post(`${API_ROUTES.REPORTS}/galley-upload`, { semesterNo, rows });
};

// Attendance API
export const getAttendance = async (studentId) => {
  return api.get(`${API_ROUTES.REPORTS}/attendance/${studentId}`);
};

export const saveAttendance = async (studentId, data) => {
  return api.post(`${API_ROUTES.REPORTS}/attendance/${studentId}`, data);
};

// Observations API
export const getObservations = async (studentId) => {
  return api.get(`${API_ROUTES.REPORTS}/observations/${studentId}`);
};

export const saveObservation = async (studentId, data) => {
  return api.post(`${API_ROUTES.REPORTS}/observations/${studentId}`, data);
};

export const deleteObservation = async (id) => {
  return api.delete(`${API_ROUTES.REPORTS}/observations/item/${id}`);
};
