interface FoundLastTheft {
  id: string;
  createdAt: string;
  shortId: string;
  fullName: string;
  phoneNumber: string;
  emails: string[];
  observations: string;
  hasGps: boolean;
  deviceId: string;
  customerIdentityNumber: string;
  customerName: string;
  contractSupervisor: string;
  claim?: any;
}

export default interface VehicleInterface {
  deviceId: string;
  brand?: string;
  model?: string;
  year?: string;
  customerIdentityNumber?: string;
  customerName?: string;
  customerEmail: string;
  contractSupervisor?: string;
  contractSupervisorEmail?: string;
  statusCode?: number;
  foundLastTheft?: FoundLastTheft;
  // eslint-disable-next-line semi
}
