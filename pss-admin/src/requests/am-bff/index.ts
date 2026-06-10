import request from '../index';
import axios from 'axios';

const AM_BFF_URL = `${process.env.REACT_APP_SERVER_ENVIRONMENT}/api/v1/am-bff`;

//admin de accesos

export const getUserPermissions = async (tkn: any = null) => {
  const token = tkn ? tkn : localStorage.getItem('pss-t');
  try {
    const response = await axios.get(`${AM_BFF_URL}/auth/permissions`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log('response :>> ', response);
    return response;
  } catch (e) {
    if (axios.isAxiosError(e)) {
      console.log('getUserPermissions e :>> ', e.response);
      throw e.response;
    } else {
      console.log('getUserPermissions e :>> ', e);
      throw e;
    }
  }
};

export const getUserInfo = async () => {
  return await request({
    url: `${AM_BFF_URL}/auth/who`,
    method: 'GET',
  });
};

export const getRefreshToken = async (data) => {
  return await request({
    url: `${AM_BFF_URL}/auth/refresh-token`,
    method: 'POST',
    data,
  });
};
