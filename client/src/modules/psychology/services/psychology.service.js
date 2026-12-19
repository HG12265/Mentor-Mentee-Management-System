import api from '../../../services/api.service';

export const getPsychologyStaff = async () => {
  return api.get('/api/v1/psychology/staff');
};

export const createPsychologyStaff = async (data) => {
  return api.post('/api/v1/psychology/staff', data);
};

export const updatePsychologyStaff = async (id, data) => {
  return api.put(`/api/v1/psychology/staff/${id}`, data);
};

export const deletePsychologyStaff = async (id) => {
  return api.delete(`/api/v1/psychology/staff/${id}`);
};

export const getBookedSlots = async (staffId, date) => {
  return api.get('/api/v1/psychology/availability', { params: { staffId, date } });
};

export const getPsychologyBookings = async (params = {}) => {
  return api.get('/api/v1/psychology/bookings', { params });
};

export const createPsychologyBooking = async (data) => {
  return api.post('/api/v1/psychology/bookings', data);
};

export const updatePsychologyBookingStatus = async (id, status, remarks = undefined) => {
  return api.put(`/api/v1/psychology/bookings/${id}/status`, {
    status,
    ...(remarks !== undefined ? { remarks } : {})
  });
};

export const updatePsychologyBookingRemarks = async (id, remarks, markCompleted = false) => {
  return api.put(`/api/v1/psychology/bookings/${id}/remarks`, { remarks, markCompleted });
};

export const PSYCHOLOGY_TIME_SLOTS = [
  '09:00 AM - 10:00 AM',
  '10:00 AM - 11:00 AM',
  '11:00 AM - 12:00 PM',
  '12:00 PM - 01:00 PM',
  '02:00 PM - 03:00 PM',
  '03:00 PM - 04:00 PM',
  '04:00 PM - 05:00 PM'
];
