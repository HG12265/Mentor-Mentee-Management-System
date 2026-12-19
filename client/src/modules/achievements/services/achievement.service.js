import api from '../../../services/api.service';
import { API_ROUTES } from '../../../constants';

export const getAchievements = async (params = {}) => {
  return api.get(API_ROUTES.ACHIEVEMENTS, { params });
};

export const submitAchievement = async (formData) => {
  return api.post(API_ROUTES.ACHIEVEMENTS, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

export const verifyAchievement = async (id, status) => {
  return api.put(`${API_ROUTES.ACHIEVEMENTS}/${id}/verify`, { status });
};

export const bulkDownloadCertificates = async (params = {}) => {
  const response = await api.get(`${API_ROUTES.ACHIEVEMENTS}/bulk-download`, {
    params,
    responseType: 'blob'
  });

  const blob = new Blob([response], { type: 'application/zip' });
  const url = URL.createObjectURL(blob);
  const label = [params.category || 'Certificates', params.course, params.batchYear, params.semester ? `Sem${params.semester}` : null]
    .filter(Boolean)
    .join('_')
    .replace(/[^a-zA-Z0-9_\-]/g, '_');

  const a = document.createElement('a');
  a.href = url;
  a.download = `${label}.zip`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
