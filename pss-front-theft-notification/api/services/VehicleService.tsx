import request from '../request';

const getVehicle = async (plate: string) => {
  return await request({
    method: 'GET',
    url: `/vehicles/${plate}`,
    private: false,
  });
};

const verifyTheftNotificationByPlate = async (plate: string) => {
  return await request({
    method: 'GET',
    url: `/vehicles/theft-notification/verify-associated-claim?patent=${plate}`,
    private: false,
  });
};

const VehicleService = {
  getVehicle,
  verifyTheftNotificationByPlate,
};

export default VehicleService;
