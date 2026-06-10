import request from '../index';

const CLAIMS_URL = `${process.env.REACT_APP_SERVER_ENVIRONMENT}/api/v1/pss-bff-protected`;
const PUBLIC_CLAIMS_URL = `${process.env.REACT_APP_SERVER_ENVIRONMENT}/api/v1/pss-bff-public`;

/////////////////////// PROTECTED ENDPOINTS (BFF-PROTECTED) ///////////////////////
export const getAllClaims = async (query: any, filters: any) => {
  const isUndefined = filters.startDate === undefined || filters.endDate === undefined ? true : false;
  return await request({
    url: `${CLAIMS_URL}/claims?page=${query?.currentPage || 1}&${filters?.claimType ? `claimType=${filters?.claimType}&` : ''}${
      filters?.claimWarranty ? `claimWarranty=${filters?.claimWarranty.replace(/\+/g, '%2B')}&` : ''
    }${filters?.claimStatus ? `claimStatus=${filters?.claimStatus}&` : ''}${
      filters?.contractSupervisor ? `contractSupervisor=${filters?.contractSupervisor}&` : ''
    }limit=${query?.pageSize || 7}&orderBy=${query?.orderBy || 'DESC'}&${
      filters?.analystId ? `analystId=${filters?.analystId}&` : ''
    }orderByProperty=${query?.orderByProperty || 'createdAt'}&keyword=${
      filters?.search || ''
    }&${isUndefined ? '' : `fromDate=${filters?.startDate}&`}${isUndefined ? '' : `untilDate=${filters?.endDate}`}`,
    method: 'GET',
  });
};

export const exportClaims = async (query: any, filters: any) => {
  console.log(query, filters, ' inside request');
  const isUndefined = filters.startDate === undefined || filters.endDate === undefined ? true : false;
  return await request({
    url: `${CLAIMS_URL}/claims/exports?page=${query?.currentPage || 1}&limit=${query?.pageSize || 7}&orderBy=${query?.orderBy || 'DESC'}&${
      filters?.claimStatus ? `claimStatus=${filters?.claimStatus}` : ''
    }${filters?.analystId ? `analystId=${filters?.analystId}&` : ''}&orderByProperty=${query?.orderByProperty || 'createdAt'}&keyword=${
      filters?.search || ''
    }&${isUndefined ? '' : `fromDate=${filters?.startDate}&`}${isUndefined ? '' : `untilDate=${filters?.endDate}&`}`,
    method: 'GET',
  });
};

export const findAllByClaimId = async (id: any, blogPage: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/blogs/${id}?page=${blogPage || 1}&limit=7`,
    method: 'GET',
  });
};

export const updateDocEntity = async (id: any, data: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/documents-entity/${id}`,
    method: 'PUT',
    data: data,
  });
};

export const findSupervisor = async () => {
  return await request({
    url: `${CLAIMS_URL}/claims/supervisors`,
    method: 'GET',
  });
};

export const resendEmail = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/mailer/declaration/${id}`,
    method: 'GET',
  });
};

export const toggleDocState = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/manage/documents/${id}`,
    method: 'PUT',
  });
};

export const getFileByCode = async (id: any, code: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/documents?claimId=${id}&code=${code}`,
    method: 'GET',
  });
};

export const createBlogEntry = async (data: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/blogs`,
    method: 'POST',
    data: data,
  });
};

export const getClaimById = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/manage/${id}`,
    method: 'GET',
  });
};

export const updateClaimById = async (id: any, data: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/manage/${id}`,
    method: 'PUT',
    data,
  });
};

export const getStatus = async () => {
  return await request({
    url: `${CLAIMS_URL}/claims/statuses`,
    method: 'PUt',
  });
};

export const updateStatusByClaimId = async (id: any, data: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/statuses/${id}`,
    method: 'PUT',
    data: data, //statusName: "acogido example"
  });
};

export const getServiceOrderById = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/service-orders/${id}`,
    method: 'GET',
  });
};

export const getAnexoA = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/manage/sharepoint_async/${id}`,
    method: 'GET',
  });
};
export const sendFirstPreventive = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/mailer/first-preventive/${id}`,
    method: 'GET',
  });
};
export const sendSecondPreventive = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/mailer/second-preventive/${id}`,
    method: 'GET',
  });
};
export const sendThirdPreventive = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/mailer/third-preventive/${id}`,
    method: 'GET',
  });
};

export const createServiceOrderByDeviceId = async (data: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/service-orders`,
    method: 'POST',
    data: data,
  });
};

export const getStatusReport = async (filters) => {
  const isUndefined = filters.startDate === undefined || filters.endDate === undefined ? true : false;

  return await request({
    url: `${CLAIMS_URL}/claims/report?${filters?.claimType ? `claimType=${filters?.claimType}&` : ''}${
      filters?.claimWarranty ? `claimWarranty=${filters?.claimWarranty.replace(/\+/g, '%2B')}&` : ''
    }${filters?.claimStatus ? `claimStatus=${filters?.claimStatus}&` : ''}${
      filters?.contractSupervisor ? `contractSupervisor=${filters?.contractSupervisor}&` : ''
    }${filters?.analystId ? `analystId=${filters?.analystId}&` : ''}${filters?.search ? `keyword=${filters?.search}&` : ''}${isUndefined ? '' : `fromDate=${filters?.startDate}&`}${isUndefined ? '' : `untilDate=${filters?.endDate}`}`,
    method: 'GET',
  });
};

export const getServiceOrdersGuarante = async () => {
  return await request({
    url: `${CLAIMS_URL}/claims/service-orders/guarantee`,
    method: 'GET',
  });
};

export const getLossTypes = async () => {
  return await request({
    url: `${CLAIMS_URL}/total-loss/types`,
    method: 'GET',
  });
};

export const getDescriptions = async (type) => {
  return await request({
    url: `${CLAIMS_URL}/total-loss/descriptions/${type}`,
    method: 'GET',
  });
};

export const getCoverageByDescription = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/total-loss/coverage/${id}`,
    method: 'GET',
  });
};

export const getGpsStatus = async () => {
  return await request({
    url: `${CLAIMS_URL}/total-loss/gps-statusses`,
    method: 'GET',
  });
};

export const getLossLocations = async () => {
  return await request({
    url: `${CLAIMS_URL}/total-loss/locations`,
    method: 'GET',
  });
};

export const getManagementCategories = async () => {
  return await request({
    url: `${CLAIMS_URL}/claims/categories`,
    method: 'GET',
  });
};

export const GetAnalyst = async () => {
  return await request({
    url: `${CLAIMS_URL}/claims/analysts`,
    method: 'GET',
  });
};

export const assingAnalyst = async (data) => {
  return await request({
    url: `${CLAIMS_URL}/claims/analysts`,
    method: 'PUT',
    data: data,
  });
};

/////////////////// UNPROTECTED ENPOINTS (BFF-PUBLIC) ///////////////////////

export const createClaim = async (data: any) => {
  //body example: data de los 7 pasos del form
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/claims`,
    method: 'POST',
  });
};

export const getUrlFileBase64FromPSS2 = async (claimId: string, documentId: string) => {
  return await request({
    url: `${CLAIMS_URL}/claims/documents/view?claimId=${claimId}&documentId=${documentId}`,
    method: 'GET',
  });
};

export const createAdminClaim = async (data: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/manage`,
    method: 'POST',
    data: data,
  });
};

export const createThirdPartyInvolved = async () => {
  //boxy example same for create thirdPartyVehicleInformation
  //   {
  //     "propertyInvolved": true,
  //     "peopleInjured": false,
  //     "thirdPartyInformationAvailable": true,
  //     "thirdPartyInvolvedInformation": [
  //         {
  //             "damageType": "PERSON_OR_PROPERTY", //cambia segun el tipo de arriba vehiculo/persona
  //             "thirdPartyVehicleInformation": null,
  //             "thirdPartyPersonOrPropertyInformation": {
  //                 "damageDescription": "The store's front window was broken.",
  //                 "damageDetail": "The window was shattered into small pieces.",
  //                 "contactName": "Jane Doe",
  //                 "phoneContact": "+56 9 9999 9990",
  //                 "additionalNotes": "The store owner was not present at the time of the incident."
  //             }
  //         }
  //     ]
  // }

  return await request({
    url: `${PUBLIC_CLAIMS_URL}/third-party-involved`,
    method: 'POST',
  });
};

export const findAllClaimTypes = async () => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/claims/types`,
    method: 'GET',
  });
};

export const validateRut = async (rut: string, patente: string) => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/declarants/customers`,
    method: 'POST',
    data: {
      deviceId: patente,
      customerIdentityNumber: rut,
    },
    headers: {
      'Content-Type': 'application/json',
    },
  });
};

export const validateclient = async (rut: string) => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/declarants/public`,
    method: 'POST',
    data: {
      customerIdentityNumber: rut,
    },
    headers: {
      'Content-Type': 'application/json',
    },
  });
};

export const findAllClaimCauses = async (id: any) => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/claims/causes/${id}`,
    method: 'GET',
  });
};

export const findAllSignages = async () => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/signages`,
    method: 'GET',
  });
};

export const findAllRegions = async () => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/locations/regions`,
    method: 'GET',
  });
};

export const findComuneByRegionId = async (id: any) => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/locations/communes/${id}`,
    method: 'GET',
  });
};

export const findAllLicenseClasses = async () => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/drivers/license-classes`,
    method: 'GET',
  });
};

export const findAllLicenseTypes = async () => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/drivers/license-types`,
    method: 'GET',
  });
};

export const readVehicle = async (deviceId: any) => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/vehicles/${deviceId}`,
    method: 'GET',
  });
};

export const searchFileNames = async (keyword: any) => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/documents/temporal/search?keyword=${keyword}`,
    method: 'GET',
  });
};
export const getUrlFile = async (id: any) => {
  return await request({
    url: `${CLAIMS_URL}/claims/documents/${id}`,
    method: 'GET',
  });
};

export const uploadFile = async (id: any, data: any) => {
  console.log(id, 'request', data, 'DATA');

  return await request({
    url: `${CLAIMS_URL}/claims/documents/${id}`,
    method: 'POST',
    data: { files: data },
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const UpdateFile = async () => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/documents/temporal`,
    method: 'PUT',
  });
};

export const getVehicleInfo = async (id: any) => {
  return await request({
    url: `${PUBLIC_CLAIMS_URL}/vehicles/${id}`,
    method: 'GET',
  });
};

export const getAnalystList = async () => {
  return await request({
    url: `${CLAIMS_URL}/claims/analysts`,
    method: 'GET',
  });
};

export const getClaimSeverities = async () => {
  return await request({
    url: `${CLAIMS_URL}/claims/manage/categories`,
    method: 'GET',
  });
};

export const getCustomerByDeviceId = async (deviceId) => {
  return await request({
    url: `${CLAIMS_URL}/claims/manage/vehicle/${deviceId}`,
    method: 'GET',
  });
};

export const unlinkOsRequest = async (claimId: string) => {
  return await request({
    url: `${CLAIMS_URL}/claims/manage/unlinkos/${claimId}`,
    method: 'POST',
  });
};
