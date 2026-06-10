import { useEffect, useState, useCallback } from 'react';
import {
  getAllMailRecipients,
  getNotificationTypes,
  getRecipientTypes,
} from '../../../requests/mail-recipients';
import { MailRecipient, NotificationType, RecipientType } from '../types';

interface UseMailRecipientsParams {
  query: any;
  filters: any;
  reloadFlag: boolean;
}

const useMailRecipients = ({ query, filters, reloadFlag }: UseMailRecipientsParams) => {
  const [recipients, setRecipients] = useState<MailRecipient[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [notificationTypes, setNotificationTypes] = useState<NotificationType[]>([]);
  const [recipientTypes, setRecipientTypes] = useState<RecipientType[]>([]);

  const fetchRecipients = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getAllMailRecipients(query, filters);
      setRecipients(data?.recipients || []);
      setTotal(data?.count || 0);
    } catch (error) {
      console.error('Error fetching mail recipients:', error);
    } finally {
      setLoading(false);
    }
  }, [query, filters]);

  useEffect(() => {
    fetchRecipients();
  }, [fetchRecipients, reloadFlag]);

  useEffect(() => {
    const fetchCatalogs = async () => {
      try {
        const [notifRes, recipientRes] = await Promise.all([
          getNotificationTypes(),
          getRecipientTypes(),
        ]);
        setNotificationTypes(notifRes?.data || []);
        setRecipientTypes(recipientRes?.data || []);
      } catch (error) {
        console.error('Error fetching catalogs:', error);
      }
    };
    fetchCatalogs();
  }, []);

  return {
    recipients,
    total,
    loading,
    notificationTypes,
    recipientTypes,
    refetch: fetchRecipients,
  };
};

export default useMailRecipients;
