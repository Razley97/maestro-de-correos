import { PayloadAction, Slice, createSlice } from '@reduxjs/toolkit';
import { ClaimSlice, CreateClaim, ThirdPartyInvolved } from './interfaces/claimSlice.interface';

const initialState: ClaimSlice = {
  claim: {
    analystId: null,
    claimTypeId: null,
    vehicle: {
      deviceId: null,
      year: null,
      model: null,
      brand: null,
    },
    policeReport: {
      hasACourtDate: false,
      judicialCourt: {
        citationDate: null,
      },
    },
    serviceOrder: {
      osId: null,
      osGroup: null,
      claimWarranty: null,
      customerRut: null,
      customerName: null,
      policyNumber: null,
      prime: null,
      deductible: null,
      contractSupervisor: null,
      contractSupervisorEmail: null,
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
      reportedTheft: null,
      hasGps: null,
      gpsCompany: null,
      gpsStatus: null,
      lossManage: null,
      hasKeys: null,
      dateKeysReceived: null,
      receptorKeysName: null,
      foundVehicle: null,
      foundVehicleDate: null,
      foundVehicleReport: null,
      foundVehicleReportSentBy: null,
    },
    generalManagement: {
      createLegalCase: null,
      claimCategory: null,
      isReceivedExceptionally: null,
      receivedExceptionallyNote: null,
      racReservationNumber: null,
      authorizedDriver: null,
      rescuedVehicle: null,
      rescuedVehicleDate: null,
      rescuedVehicleLocation: null,
    },
    // terceros involucrados
    thirdPartyInvolved: {
      id: null,
      propertyInvolved: null,
      peopleInjured: null,
      thirdPartyInformationAvailable: null,
      thirdPartyInvolvedInformation: [],
    },
  },
};

export const createClaimSlice = createSlice({
  name: 'createClaim',
  initialState,
  reducers: {
    updateClaim: (state, { payload }: PayloadAction<CreateClaim>) => {
      state.claim.analystId = payload.analystId;
      state.claim.claimTypeId = payload.claimTypeId;
      state.claim.vehicle = payload.vehicle;
      state.claim.policeReport = payload.policeReport;
      state.claim.serviceOrder = payload.serviceOrder;
      state.claim.totalLossAnalysis = payload.totalLossAnalysis;
      state.claim.generalManagement = payload.generalManagement;
      state.claim.thirdPartyInvolved = payload.thirdPartyInvolved;
    },
    cleanCreateClaimState: (state) => {
      state = initialState;
    },
    saveClaim: (state) => {},
  },
});

// Action creators are generated for each case reducer function
export const { updateClaim, saveClaim } = createClaimSlice.actions;

export default createClaimSlice.reducer;
