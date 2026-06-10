export default interface TheftNotificationPayload {
  fullName: string;
  phoneNumber: string;
  emails: string[];
  hasGps: boolean;
  observations?: string;
  deviceId: string;
  recaptcha: string | null | undefined;
  contractSupervisorEmail?: string;
  customerEmail?: string;
  // eslint-disable-next-line semi
}
