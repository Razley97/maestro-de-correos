import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { encryptAndEncodeObject } from '../utils/pss-public-crypt';
import { getRefreshToken } from './am-bff';

const TOKEN_NAME = 'gama.token';
const REFRESH_TOKEN_NAME = 'gama.refresh.token';

//login
let queryString = new URLSearchParams(window.location.search);

const token = queryString.get('pss-t') ?? '';
const Rtoken = queryString.get('pss-r-t') ?? '';

const parseJwt = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Invalid token', e);
    return null;
  }
};

if (token) {
  // localStorage.setItem(TOKEN_NAME, token);
  // localStorage.setItem(REFRESH_TOKEN_NAME, refreshToken);
  window.location.href = window.location.origin;
}

export const client = axios.create();

let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function onRrefreshed(token: string) {
  refreshSubscribers.map((callback: any) => callback(token));
  refreshSubscribers = [];
}

function addRefreshSubscriber(callback: (token: string) => void) {
  refreshSubscribers.push(callback);
}

client.interceptors.response.use(
  function (response) {
    // Do something with response data
    return response;
  },
  async function (error) {
    const {
      config,
      response: { data },
    } = error;

    // if (data.code === 402) {
    //   // Código que indica que el token ha expirado
    //   if (!isRefreshing) {
    //     isRefreshing = true;
    //     const token = localStorage.getItem('pss-t');
    //     const payload = parseJwt(token);
    //     const username = payload.username?.toLocaleLowerCase()?.replace('gamaad_', '');

    //     try {
    //       const refreshResponse = await getRefreshToken({ username, token });
    //       const newToken = refreshResponse?.data?.AuthenticationResult?.AccessToken;

    //       if (newToken) {
    //         localStorage.setItem('pss-t', newToken);
    //         isRefreshing = false;
    //         onRrefreshed(newToken);
    //         config.headers['Authorization'] = `Bearer ${newToken}`;

    //         // Volver a ejecutar la solicitud original con el nuevo token
    //         return client(config);
    //       } else {
    //         // Si no se pudo renovar el token, redirigir al login
    //         localStorage.removeItem('pss-t');
    //         // window.location.replace(process.env.REACT_APP_MAIN_LOGIN_URL ?? '');
    //       }
    //     } catch (refreshError) {
    //       console.error('Error refreshing token:', refreshError);
    //       isRefreshing = false;
    //       localStorage.removeItem('pss-t');
    //       // window.location.replace(process.env.REACT_APP_MAIN_LOGIN_URL ?? '');
    //       return Promise.reject(refreshError);
    //     }
    //   } else {
    //     // Esperar a que el token sea renovado
    //     return new Promise((resolve) => {
    //       addRefreshSubscriber((newToken: string) => {
    //         config.headers['Authorization'] = `Bearer ${newToken}`;
    //         resolve(client(config));
    //       });
    //     });
    //   }
    // }

    // Si no es un error 402, rechazar la promesa con el error original
    return Promise.reject(error);
  }
);
interface RequestOptions extends AxiosRequestConfig {
  public?: boolean;
}

client.interceptors.request.use(async (config) => {
  const token = localStorage.getItem('pss-t');
  console.log('token', token);

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  config.headers['x-api-key'] = encryptAndEncodeObject(process.env.REACT_APP_X_API_KEY);

  return config;
});

const request = (options: RequestOptions): Promise<AxiosResponse> => {
  if (!options.public) {
    client.defaults.headers.Authorization = `Bearer ${localStorage.getItem('pss-t')}`;
  }

  const onSuccess = (response: AxiosResponse) => response;

  const onError = (error: any) => Promise.reject(error.response || error.message);

  return client(options).then(onSuccess).catch(onError);
};

export default request;
