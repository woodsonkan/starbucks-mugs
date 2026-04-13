import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const login = (data: { username: string; password: string }) => api.post('/auth/login', data);
export const register = (data: { username: string; email: string; password: string }) => api.post('/auth/register', data);
export const getProfile = () => api.get('/auth/profile');
export const getAllUsers = () => api.get('/auth/users');
export const updateUserRole = (userId: string, role: string) => api.put(`/auth/users/${userId}/role`, { role });
export const changePassword = (data: { userId?: string; currentPassword?: string; newPassword: string }) => api.put('/auth/password', data);

// Geography
export const getContinents = () => api.get('/geo/continents');
export const createContinent = (data: any) => api.post('/geo/continents', data);
export const updateContinent = (id: string, data: any) => api.put(`/geo/continents/${id}`, data);
export const deleteContinent = (id: string) => api.delete(`/geo/continents/${id}`);
export const getCountries = (continentId?: string) => api.get('/geo/countries', { params: { continentId } });
export const createCountry = (data: any) => api.post('/geo/countries', data);
export const updateCountry = (id: string, data: any) => api.put(`/geo/countries/${id}`, data);
export const deleteCountry = (id: string) => api.delete(`/geo/countries/${id}`);
export const getProvinces = (countryId?: string) => api.get('/geo/provinces', { params: { countryId } });
export const createProvince = (data: any) => api.post('/geo/provinces', data);
export const updateProvince = (id: string, data: any) => api.put(`/geo/provinces/${id}`, data);
export const deleteProvince = (id: string) => api.delete(`/geo/provinces/${id}`);
export const getCities = (params?: any) => api.get('/geo/cities', { params });
export const createCity = (data: any) => api.post('/geo/cities', data);
export const updateCity = (id: string, data: any) => api.put(`/geo/cities/${id}`, data);
export const deleteCity = (id: string) => api.delete(`/geo/cities/${id}`);

// Series
export const getSeries = () => api.get('/series');
export const getSeriesById = (id: string) => api.get(`/series/${id}`);
export const createSeries = (data: any) => api.post('/series', data);
export const updateSeries = (id: string, data: any) => api.put(`/series/${id}`, data);
export const deleteSeries = (id: string) => api.delete(`/series/${id}`);

// Mugs
export const getMugs = (params?: any) => api.get('/mugs', { params });
export const getMugById = (id: string) => api.get(`/mugs/${id}`);
export const getMugsByCountry = (countryId: string, params?: any) => api.get(`/mugs/by-country/${countryId}`, { params });
export const getMugsByProvince = (provinceId: string, params?: any) => api.get(`/mugs/by-province/${provinceId}`, { params });
export const getMugsBySeries = (seriesId: string, params?: any) => api.get(`/mugs/by-series/${seriesId}`, { params });
export const getMugsStats = () => api.get('/mugs/stats');
export const createMug = (data: any) => api.post('/mugs', data);
export const bulkCreateMugs = (mugs: any[]) => api.post('/mugs/bulk', mugs);
export const updateMug = (id: string, data: any) => api.put(`/mugs/${id}`, data);
export const deleteMug = (id: string) => api.delete(`/mugs/${id}`);
export const searchMugs = (q: string) => api.get('/mugs/search', { params: { q } });

// Collection
export const getMyCollections = (params?: any) => api.get('/collection', { params });
export const addCollection = (data: any) => api.post('/collection', data);
export const updateCollection = (id: string, data: any) => api.put(`/collection/${id}`, data);
export const deleteCollection = (id: string) => api.delete(`/collection/${id}`);
export const getCollectionStats = () => api.get('/collection/stats');

// Transactions
export const getTransactions = (params?: any) => api.get('/transactions', { params });
export const addTransaction = (data: any) => api.post('/transactions', data);
export const updateTransaction = (id: string, data: any) => api.put(`/transactions/${id}`, data);
export const deleteTransaction = (id: string) => api.delete(`/transactions/${id}`);
export const getTransactionStats = () => api.get('/transactions/stats');

// Channels
export const getChannels = () => api.get('/channels');
export const createChannel = (data: any) => api.post('/channels', data);
export const updateChannel = (id: string, data: any) => api.put(`/channels/${id}`, data);
export const deleteChannel = (id: string) => api.delete(`/channels/${id}`);

// Upload
export const uploadFile = (formData: FormData) => api.post('/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});

// Import
export const importMugs = (mugs: any[], mode?: string) => api.post('/import/mugs', { mugs, mode });
export const previewImport = (mugs: any[], limit?: number) => api.post('/import/preview', { mugs, limit });
export const importGeo = (data: { countries?: any[], cities?: any[] }) => api.post('/import/geo', data);

// Analytics
export const getDashboardStats = (params?: any) => api.get('/analytics/dashboard', { params });
export const getGlobalStats = () => api.get('/analytics/global');

export default api;
