import api from '../../../services/api.service';

export const getMeetings = async (params = {}) => {
  return api.get('/api/v1/meetings', { params });
};

export const createMeeting = async (meetingData) => {
  return api.post('/api/v1/meetings', meetingData);
};

export const deleteMeeting = async (id) => {
  return api.delete(`/api/v1/meetings/${id}`);
};

export const markMeetingRead = async (id) => {
  return api.put(`/api/v1/meetings/${id}/read`);
};
