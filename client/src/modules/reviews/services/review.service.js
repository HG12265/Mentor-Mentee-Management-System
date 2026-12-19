import api from '../../../services/api.service';

export const getReviews = async (params = {}) => {
  return api.get('/api/v1/reviews', { params });
};

export const createReview = async (payload) => {
  return api.post('/api/v1/reviews', payload);
};

export const deleteReview = async (id) => {
  return api.delete(`/api/v1/reviews/${id}`);
};

export const getReviewDetail = async (id) => {
  return api.get(`/api/v1/reviews/${id}`);
};

export const submitReviewEntries = async (id, payload) => {
  return api.post(`/api/v1/reviews/${id}/submit`, payload);
};

export const decideReviewSubmission = async (reviewId, submissionId, payload) => {
  return api.put(`/api/v1/reviews/${reviewId}/submissions/${submissionId}/decide`, payload);
};

export const downloadReviewPdf = async (reviewId, params = {}, label = '') => {
  const response = await api.get(`/api/v1/reviews/${reviewId}/pdf`, {
    params,
    responseType: 'blob'
  });

  const blob = new Blob([response], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const safe = label ? label.replace(/[^a-zA-Z0-9]+/g, '_') : `Review_${reviewId}`;
  const a = document.createElement('a');
  a.href = url;
  a.download = `Review_Report_${safe}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
