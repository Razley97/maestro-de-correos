import request from '../request';
import TheftNotificationPayload from '@/common/interfaces/payloads/TheftNotificationPayload';

const createNotification = async (notification: TheftNotificationPayload) => {
  return await request({
    url: '/vehicles/theft-notification',
    method: 'POST',
    data: notification,
    private: false,
  });
};

const TheftNotificationService = {
  createNotification,
};

export default TheftNotificationService;
