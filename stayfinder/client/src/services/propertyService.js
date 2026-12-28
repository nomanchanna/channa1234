import api from './api';

export async function getProperties(filters = {}) {
  const response = await api.get('/properties', { params: filters });
  return response.data;
}

export async function getPropertyById(id) {
  const response = await api.get(`/properties/${id}`);
  return response.data;
}

export async function getMyProperties() {
  const response = await api.get('/properties/my-properties');
  return response.data;
}

export async function createProperty(propertyData) {
  const response = await api.post('/properties', propertyData);
  return response.data;
}

export async function updateProperty(id, propertyData) {
  const response = await api.put(`/properties/${id}`, propertyData);
  return response.data;
}

export async function deleteProperty(id) {
  const response = await api.delete(`/properties/${id}`);
  return response.data;
}
