import { encryptAndEncodeObject } from '@/common/utils/encrypt';
import axios from 'axios';

/**
 * Create an Axios Client with defaults
 */
const client = axios.create({
  baseURL: '/api',
});

// Manejo de códigos de error del backend.
client.interceptors.response.use(
  response => {
    return response;
  },
  e => {
    return Promise.reject(e.response || e.message);
  },
);

client.interceptors.request.use((config) => {
  config.headers['x-api-key'] = encryptAndEncodeObject(process.env.NEXT_PUBLIC_X_API_KEY);
  return config;
});

/**
 * Request Wrapper with default success/error actions
 */

interface Options {
  method: string;
  url: string;
  data?: any;
  private?: boolean;
  headers?: object;
  params?: object;
}

const request = async (options: Options) => {
  let token = '';
  //En casos de petición privada, con private true
  const state = localStorage.getItem('state')
    ? JSON.parse(localStorage.getItem('state') ?? '{}')
    : null;
  if (options.private && state) {
    token = state.token;
    // client.defaults.headers.common.Authorization = `Bearer ${token}`;
    options.headers = {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  const onSuccess = (response: any) => {
    return response;
  };
  const onError = (error: any) => {
    return Promise.reject(error.response || error.message || error);
  };
  return client(options).then(onSuccess).catch(onError);
};
export default request;
