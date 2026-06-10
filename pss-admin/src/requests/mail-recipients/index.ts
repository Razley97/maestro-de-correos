import request from '../index';
import { MailRecipientFormValues } from '../../domain/MailRecipients/types';

const BASE_URL = `${process.env.REACT_APP_SERVER_ENVIRONMENT}/api/v1/pss-bff-protected/mail-master`;

export const getAllMailRecipients = async (query: any, filters: any) => {
  return await request({
    url: `${BASE_URL}/recipients?page=${query?.currentPage || 1}&limit=${query?.pageSize || 10}&orderBy=${query?.orderBy || 'DESC'}&orderByProperty=${query?.orderByProperty || 'createdAt'}${filters?.search ? `&keyword=${filters.search}` : ''}${filters?.notificationTypeId ? `&notificationTypeId=${filters.notificationTypeId}` : ''}`,
    method: 'GET',
  });
};

export const getMailRecipientById = async (id: string) => {
  return await request({
    url: `${BASE_URL}/recipients/${id}`,
    method: 'GET',
  });
};

export const createMailRecipient = async (data: MailRecipientFormValues) => {
  return await request({
    url: `${BASE_URL}/recipients`,
    method: 'POST',
    data,
  });
};

export const updateMailRecipient = async (id: string, data: Partial<MailRecipientFormValues>) => {
  return await request({
    url: `${BASE_URL}/recipients/${id}`,
    method: 'PUT',
    data,
  });
};

export const deleteMailRecipient = async (id: string) => {
  return await request({
    url: `${BASE_URL}/recipients/${id}`,
    method: 'DELETE',
  });
};

export const getRecipientTypes = async () => {
  return await request({
    url: `${BASE_URL}/recipient-types`,
    method: 'GET',
  });
};

export const getNotificationTypes = async () => {
  return await request({
    url: `${BASE_URL}/notification-types`,
    method: 'GET',
  });
};
