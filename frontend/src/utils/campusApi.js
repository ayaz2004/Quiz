import api from './api';

export const getCampuses = () => api.get('/api/campus');
export const getCampusPlaces = (campus) => api.get(`/api/campus/${campus}/places`);

// Keep the response body shape used by the existing admin campus editor.
export const getCampusMap = async (campus) => {
  const response = await api.get(`/api/campus/${campus}/map`);
  return response.data;
};
