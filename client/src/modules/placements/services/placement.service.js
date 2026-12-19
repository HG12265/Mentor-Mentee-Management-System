import api from '../../../services/api.service';
import { API_ROUTES } from '../../../constants';

export const getPlacements = async (params = {}) => {
  return api.get(API_ROUTES.PLACEMENTS, { params });
};

export const createPlacement = async (formData) => {
  return api.post(API_ROUTES.PLACEMENTS, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};
