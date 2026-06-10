import request from '../index';

const CLAIMS_URL = `${process.env.REACT_APP_SERVER_ENVIRONMENT}/api/v1/pss-bff-protected`;

export const getAllTheft = async (query: any, filters: any) => {
  const isUndefined = filters.startDate === undefined || filters.endDate === undefined ? true : false;
  return await request({
    url: `${CLAIMS_URL}/thefts?page=${query?.currentPage || 1}&limit=${query?.pageSize || 7}&orderBy=${query?.orderBy || 'DESC'}&orderByProperty=${
      query?.orderByProperty || 'createdAt'
    }&contractSupervisorName=${filters?.contractSupervisorName || ''}&keyword=${
      filters?.search || ''
    }&${isUndefined ? '' : `startDate=${filters?.startDate}&`}${isUndefined ? '' : `endDate=${filters?.endDate}`}`,
    method: 'GET',
  });
};

export const getSupervisor = async (query: any, filters: any) => {
  const isUndefined = filters.startDate === undefined || filters.endDate === undefined ? true : false;
  return await request({
    url: `${CLAIMS_URL}/thefts/get-supervisors?page=${query?.currentPage || 1}&limit=${query?.pageSize || 7}&orderBy=${
      query?.orderBy || 'DESC'
    }&orderByProperty=${query?.orderByProperty || 'createdAt'}&keyword=${
      filters?.search || ''
    }&contractSupervisorName=${filters?.contractSupervisorName || ''}`,
    method: 'GET',
  });
};

export const findTheftById = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/thefts/${id}`,
    method: 'GET',
  });
};

export const findTheftListByDeviceId = async (deviceId: any) => {
  return await request({
    url: `${CLAIMS_URL}/thefts/list/${deviceId}`,
    method: 'GET',
  });
};

export const assignTheftToClaim = async (data) => {
  return await request({
    url: `${CLAIMS_URL}/thefts/assign`,
    method: 'PUT',
    data,
  });
};

export const activeDeactiveTheftToClaim = async (data) => {
  return await request({
    url: `${CLAIMS_URL}/thefts/activate-deactivate`,
    method: 'PUT',
    data,
  });
};
