import axios from 'axios';

const nestApi = axios.create({
  baseURL: 'http://localhost:3000/api',
});

nestApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 🚀 Phase 10: Response Interceptor to unwrap backend data
nestApi.interceptors.response.use(
  (response) => {
    // If backend sent the wrapped object { success, data, message }
    // We return response.data.data so the component gets the clean array/object
    if (response.data && response.data.success) {
      return { ...response, data: response.data.data };
    }
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default nestApi;