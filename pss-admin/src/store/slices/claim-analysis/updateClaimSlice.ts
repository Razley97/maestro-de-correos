import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { ThirdPartyInvolved, UpdateClaim, UpdateClaimSlice } from './interfaces/updateClaimSlice.interface';

const initialState: UpdateClaimSlice = {
  claim: {
    claimDate: null,
    claimTime: null,
    claimCauseId: null,
    hasAPoliceReport: false,
    description: null,
    vehicleDamageComponents: null,
    additionalNotes: null,
    signages: [],
    address: {
      streetAndNumber: null,
      city: null,
      communeId: null,
    },
    declarant: {
      identifierType: null,
      customerName: null,
      customerIdentityNumber: null,
      declarantIdentityNumber: null,
      declarantFullName: null,
      phoneNumber: null,
      emails: [],
    },
    driver: {
      identifierType: null,
      identityNumber: null,
      fullName: null,
      phoneNumber: null,
      emails: [],
      isConsideredGuilty: null,
      licenseTypeId: null,
      licenseClassId: null,
      hasValidLicense: true,
      licenseValidityStartDate: null,
      licenseValidityEndDate: null,
    },
    vehicle: {
      deviceId: null,
      year: null,
      model: null,
      brand: null,
    },
    policeReport: {
      policeStationReference: null,
      declarationDate: null,
      policeReportNumber: null,
      hasACourtDate: false,
      reportDate: null,
      alcoholTestConducted: false,
      InjuriesOcurred: false,
      judicialCourt: {
        name: null,
        citationDate: null,
      },
    },
    thirdPartyInvolved: {
      id: null,
      propertyInvolved: false,
      peopleInjured: false,
      thirdPartyInformationAvailable: false,
      thirdPartyInvolvedInformation: [],
    },
    serviceOrder: {
      osId: null,
      osGroup: null,
      claimWarranty: null,
      customerRut: null,
      customerName: null,
      contractSupervisor: null,
      contractSupervisorEmail: null,
      policyNumber: null,
      prime: null,
      deductible: null,
      insuranceCompanyClaimId: null,
      workshopEntryDate: null,
      workshopDepartureDate: null,
      daysInWorkshop: null,
      claimCost: null,
      damageDetails: null,
    },
    totalLossAnalysis: {
      lossType: null,
      lossDescription: null,
      coverage: null,
      lossDeclaredDate: null,
      lossLocation: null,
      reportedTheft: false,
      hasGps: false,
      gpsCompany: null,
      gpsStatus: null,
      lossManage: null,
      hasKeys: null,
      dateKeysReceived: null,
      receptorKeysName: null,
      foundVehicle: false,
      foundVehicleDate: null,
      foundVehicleReport: false,
      foundVehicleReportSentBy: null,
    },
    generalManagement: {
      createLegalCase: false,
      claimCategory: null,
      isReceivedExceptionally: false,
      receivedExceptionallyNote: null,
      racReservationNumber: null,
      authorizedDriver: false,
      rescuedVehicle: false,
      rescuedVehicleDate: null,
      rescuedVehicleLocation: null,
    },
  },
  thirdPartyInvolved: {
    id: null,
    propertyInvolved: false,
    peopleInjured: false,
    thirdPartyInformationAvailable: false,
    thirdPartyInvolvedInformation: [],
  },
  loading: false,
};

export const createClaimSlice = createSlice({
  name: 'updateClaim',
  initialState,
  reducers: {
    saveUpdatedClaim: (state, { payload }: PayloadAction<UpdateClaim>) => {
      if (payload) {
        state.claim.claimDate = payload.claimDate;
        state.claim.claimTime = payload.claimTime;
        state.claim.claimCauseId = payload.claimCauseId;
        state.claim.hasAPoliceReport = payload.hasAPoliceReport;
        state.claim.description = payload.description;
        state.claim.vehicleDamageComponents = payload.vehicleDamageComponents;
        state.claim.additionalNotes = payload.additionalNotes;
        state.claim.signages = payload.signages;
        state.claim.address = payload.address;
        state.claim.declarant = payload.declarant;
        state.claim.driver = payload.driver;
        state.claim.vehicle = payload.vehicle;
        state.claim.policeReport = payload.policeReport;
        state.claim.thirdPartyInvolved = payload.thirdPartyInvolved;
        state.claim.serviceOrder = payload.serviceOrder;
        state.claim.totalLossAnalysis = payload.totalLossAnalysis;
        state.claim.generalManagement = payload.generalManagement;
      }
    },
    updateThirdPartyInvolved: (state, { payload }: PayloadAction<ThirdPartyInvolved>) => {
      if (payload) {
        state.thirdPartyInvolved = payload;
      }
    },
    cleanUpdateClaimState: (state) => {
      state = initialState;
    },
  },
});

// Action creators are generated for each case reducer function
export const { saveUpdatedClaim, updateThirdPartyInvolved, cleanUpdateClaimState } = createClaimSlice.actions;

export default createClaimSlice.reducer;
