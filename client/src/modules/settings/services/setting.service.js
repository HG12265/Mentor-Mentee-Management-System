import api from '../../../services/api.service';
import { API_ROUTES } from '../../../constants';

export const getSettings = async () => {
  return api.get(API_ROUTES.SETTINGS);
};

export const updateSettings = async (settings) => {
  return api.put(API_ROUTES.SETTINGS, { settings });
};

export const getAuditLogs = async (params = {}) => {
  return api.get(`${API_ROUTES.SETTINGS}/audit-logs`, { params });
};
