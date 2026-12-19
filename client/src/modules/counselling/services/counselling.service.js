import api from '../../../services/api.service';
import { API_ROUTES } from '../../../constants';

export const getCounsellingSessions = async (params = {}) => {
  return api.get(API_ROUTES.COUNSELLING, { params });
};

export const createCounsellingSession = async (sessionData) => {
  return api.post(API_ROUTES.COUNSELLING, sessionData);
};
