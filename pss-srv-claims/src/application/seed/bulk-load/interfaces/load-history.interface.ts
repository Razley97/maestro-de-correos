export interface LoadHistory {
  deviceId: string;
  osId: string;
  isReceivedExceptionally: FoundVehicle;
  insuranceCompanyClaimId: string;
  shortId: string;
  claimStatus: ClaimStatus;
  customerName: string;
  customerIdentityNumber: string;
  observation1: Observation;
  observation2: string;
  damageDetails: string;
  observation3: Observation;
  racReservationNumber: RacReservationNumber;
  hasGps: string;
  gpsCompany: string;
  reportedTheft: string;
  claimWarranty: string;
  lossType: LossType;
  lossDescription: LossDescription;
  lossLocation: string;
  fullName: string;
  claimDate: string;
  createdAt: string;
  mailSendingDate1: string;
  mailSendingDate2: MailSendingDate2;
  hasAPoliceReport: FoundVehicle;
  hasACourtDate: FoundVehicle;
  propertyInvolved: FoundVehicle;
  isConsideredGuilty: FoundVehicle;
  thirdPartyInformationAvailable: FoundVehicle;
  regionName: string;
  foundVehicle: FoundVehicle;
  receptorKeysName: string;
  dateKeysReceived: string;
  foundVehicleReportSentBy: string;
  coverage: string;
  lossDeclaredDate: string;
}

export enum ClaimStatus {
  Acogido = 'ACOGIDO',
}

export enum FoundVehicle {
  Empty = '',
  No = 'NO',
  Si = 'SI',
}

export enum LossDescription {
  Empty = '',
  Robo = 'Robo',
  RoboRecuperado = 'Robo recuperado',
}

export enum LossType {
  Empty = '',
  NoEsPRdidaTotal = 'No es p�rdida total',
  PRdidaTotal = 'P�rdida total',
}

export enum MailSendingDate2 {
  Empty = '',
  The07072020 = '07/07/2020',
  The15062020 = '15/06/2020',
}

export enum Observation {
  Empty = '',
  FaltaParte = 'FALTA PARTE',
  OkBrissi = 'OK BRISSI',
}

export enum RacReservationNumber {
  NoAplica = 'NO APLICA',
}
