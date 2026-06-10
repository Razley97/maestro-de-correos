import { phoneNumberCountryType } from '../types/Input-phone';

type Email = {
  email: string;
};

export default interface TheftNotificationInterface {
  fullName: string;
  phoneNumber: string;
  emails: Email[];
  hasGps: boolean;
  observations?: string;
  deviceId: string;
  recaptcha: string;
  contractSupervisorEmail: string;
  customerEmail: string;
  verifyEmail?: string;
  email?: string;
  phoneNumberCountry?: phoneNumberCountryType;
  // eslint-disable-next-line semi
}
